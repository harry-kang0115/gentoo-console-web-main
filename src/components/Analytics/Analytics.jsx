import { useCallback, useEffect, useState } from 'react';
import anlStyle from '../../style/analytics.module.scss';
import '../../../node_modules/pikaday/css/pikaday.css';
import { downloadDialogueData } from '../../apis/api/analytics/api';
import { debounce, getFormattedDate } from '../../apis/api/utils';
import { useTranslation } from 'react-i18next';
import {
  useDialogueSummariesInfiniteQuery,
  useDialogueDetailsQuery,
} from '../../apis/services/queries/analyticsQueries';
import DialogueSummaryList from './DialogueSummaryList';
import DialogueDetailList from './DialogueDetailList';
import AnalyticsHeader from './AnalyticsHeader';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import CsInquiryInfo from './CsInquiryInfo';

const ONE_DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const dayBeforeCurrentDate = new Date(Date.now() - ONE_DAY_IN_MILLISECONDS);
const LATEST_DIALOGUE_INDEX = 0;

const Analytics = () => {
  const { t } = useTranslation();
  const { trackPageView, trackEvent } = usePostHogTracking();
  const shopId = sessionStorage.getItem('sid');
  const FILTER_OPTIONS = [
    { title: t('analytics.all'), value: 'all' },
    { title: t('analytics.recommendedProductClick'), value: 'onlyClickedItem' },
    { title: t('analytics.recommendedProductClickTip'), value: 'onlyPdpItem' },
    { title: t('analytics.csInquiry'), value: 'onlyCsInquiry' },
  ];

  const [startDate, setStartDate] = useState(getFormattedDate(new Date(dayBeforeCurrentDate.getTime() - ONE_DAY_IN_MILLISECONDS * 7)));
  const [endDate, setEndDate] = useState(getFormattedDate(dayBeforeCurrentDate));
  const [inputValue, setInputValue] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedFilterOptions, setSelectedFilterOptions] = useState([FILTER_OPTIONS[0]]);
  const [filterValues, setFilterValues] = useState([true, true, true, true]);
  const [selectedDialogueIndex, setSelectedDialogueIndex] = useState(LATEST_DIALOGUE_INDEX);

  const isOnlyClickedItem = selectedFilterOptions[0]?.value === 'onlyClickedItem';
  const isOnlyPdp = selectedFilterOptions[0]?.value === 'onlyPdpItem';
  const isOnlyCsInquiry = selectedFilterOptions[0]?.value === 'onlyCsInquiry';
  const {
    data: dialogueSummaries,
    fetchNextPage,
    hasNextPage,
    isLoading: isDialogueSummariesLoading,
    isError: isDialogueSummariesError,
  } = useDialogueSummariesInfiniteQuery({
    shopId,
    startDate,
    endDate,
    searchKeyword,
    isOnlyClickedItem,
    isOnlyPdp,
    isOnlyCsInquiry,
    trackEvent,
  });

  const dialogueList = dialogueSummaries?.dialogues;
  const totalCount = dialogueSummaries?.totalCount;
  const selectedDialogueId = dialogueList?.[selectedDialogueIndex]?.dialogueId;

  const {
    data: dialogueDetails,
    isLoading: isDialogueDetailsLoading,
    isSuccess: isDialogueDetailsSuccess,
    isError: isDialogueDetailsError,
  } = useDialogueDetailsQuery({
    selectedDialogueId,
    shopId,
  });
  const dialogueDetailsList = dialogueDetails?.details;
  const dialogueDetailsCount = dialogueDetails?.totalCount;

  const debouncedSetSearchKeyword = useCallback(
    debounce((val) => {
      setSearchKeyword(val);
      setSelectedDialogueIndex(LATEST_DIALOGUE_INDEX);
    }, 300),
    [],
  );

  useEffect(() => {
    trackPageView?.('analytics');
  }, [trackPageView]);

  useEffect(() => {
    if (dialogueSummaries && !isDialogueSummariesLoading) {
      trackEvent('analytics_session_summary', {
        total_sessions_found: totalCount,
        sessions_loaded: dialogueList?.length || 0,
        search_keyword: searchKeyword || '',
        start_date: startDate,
        end_date: endDate,
        filter_type: isOnlyClickedItem ? 'clicked_item' : isOnlyPdp ? 'pdp_item' : 'all',
        has_search_results: totalCount > 0,
      });
    }
  }, [dialogueSummaries, isDialogueSummariesLoading, totalCount, searchKeyword, startDate, endDate, isOnlyClickedItem, isOnlyPdp]);

  useEffect(() => {
    debouncedSetSearchKeyword(inputValue);
  }, [inputValue, debouncedSetSearchKeyword]);

  useEffect(() => {
    setSelectedDialogueIndex(LATEST_DIALOGUE_INDEX);
  }, [filterValues]);

  const handleInputChange = (e) => {
    const keyword = e.target.value.trim();
    if (keyword.length >= 15) {
      setInputValue(keyword.slice(0, 15));
      return;
    }
    setInputValue(keyword);
  };

  const handleDialogueClick = (index) => {
    const dialogue = dialogueList?.[index];
    
    trackEvent('analytics_dialogue_detail_viewed', {
      dialogue_id: dialogue?.dialogueId,
      dialogue_index: index,
      total_available_sessions: totalCount,
      search_context: {
        search_keyword: searchKeyword || '',
        start_date: startDate,
        end_date: endDate,
        filter_type: isOnlyClickedItem ? 'clicked_item' : isOnlyPdp ? 'pdp_item' : 'all',
      }
    });
    
    if (!index) {
      setSelectedDialogueIndex(LATEST_DIALOGUE_INDEX);
      return;
    }
    setSelectedDialogueIndex(index);
  };

  if (isDialogueSummariesError || isDialogueDetailsError) {
    return (
      <div style={{ textAlign: 'center', color: 'fc-gray-100', marginTop: '100px' }}>
        {t('general.errorMessage.error')}
      </div>
    );
  }
  const handleDownload = async () => {
    trackEvent('analytics_data_download', {
      search_keyword: searchKeyword || '',
      start_date: startDate,
      end_date: endDate,
      filter_type: isOnlyClickedItem ? 'clicked_item' : isOnlyPdp ? 'pdp_item' : 'all',
      total_sessions_count: totalCount,
    });
    
    downloadDialogueData({
      shopId,
      startDate,
      endDate,
      isOnlyClickedItem,
      isOnlyPdp,
      searchKeyword,
    });
  };

  return (
    <div className={anlStyle.Analytics__Container}>
      <AnalyticsHeader
        startDate={startDate}
        endDate={endDate}
        setStartDate={setStartDate}
        setEndDate={setEndDate}
        FILTER_OPTIONS={FILTER_OPTIONS}
        filterValues={filterValues}
        setFilterValues={setFilterValues}
        selectedFilterOptions={selectedFilterOptions}
        setSelectedFilterOptions={setSelectedFilterOptions}
        inputValue={inputValue}
        handleInputChange={handleInputChange}
        handleDownload={handleDownload}
        t={t}
      />
      <div className='spacing-32' />
      <div className={anlStyle.Analytics__Dialogues__Container}>
        <DialogueSummaryList
          dialogueList={dialogueList}
          totalCount={totalCount}
          selectedDialogueIndex={selectedDialogueIndex}
          handleDialogueClick={handleDialogueClick}
          t={t}
          isLoading={isDialogueSummariesLoading}
          fetchNextPage={fetchNextPage}
          hasNextPage={hasNextPage}
        />
        <div style={{flex: '0 0 60%'}}>
          <CsInquiryInfo
            csInquiry={dialogueDetails?.csInquiryResponse}
            isLoading={isDialogueDetailsLoading}
            isSuccess={isDialogueDetailsSuccess}
            t={t}
          />
          <div className='spacing-16' />
          <DialogueDetailList
            dialogueDetailsList={dialogueDetailsList}
            dialogueDetailsCount={dialogueDetailsCount}
            isLoading={isDialogueDetailsLoading}
            isSuccess={isDialogueDetailsSuccess}
            t={t}
          />
        </div>
      </div>
    </div>
  );
};

export default Analytics;
