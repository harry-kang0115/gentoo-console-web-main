import { useCallback, useEffect, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import ReactMarkdown from 'react-markdown';
import anlStyle from '../../style/analytics.module.scss';
import '../../../node_modules/pikaday/css/pikaday.css';
import { downloadDialogueData } from '../../apis/api/analytics/api';
import { debounce, getFormattedDate, getFormattedDateTime } from '../../apis/api/utils';
import DateRangePicker from '../Units/DateRangePicker';
import { DropdownCheckbox } from '../Units/Dropdown';
import TextFilter from './TextFilter';
import { useTranslation } from 'react-i18next';
import {
  useDialogueSummariesInfiniteQuery,
  useDialogueDetailsQuery,
} from '../../apis/services/queries/analyticsQueries';

const ONE_WEEK_AGO_DATE = getFormattedDate(Date.now() - 7 * 24 * 60 * 60 * 1000);
const LATEST_DIALOGUE_INDEX = 0;

const Analytics = () => {
  const { t } = useTranslation();
  const shopId = sessionStorage.getItem('sid');
  const FILTER_OPTIONS = [
    { title: t('analytics.all'), value: 'all' },
    { title: t('analytics.recommendedProductClick'), value: 'onlyClickedItem' },
    { title: t('analytics.recommendedProductClickTip'), value: 'onlyPdpItem' },
  ];

  const [startDate, setStartDate] = useState(ONE_WEEK_AGO_DATE);
  const [endDate, setEndDate] = useState(getFormattedDate());
  const [inputValue, setInputValue] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedFilterOptions, setSelectedFilterOptions] = useState([FILTER_OPTIONS[0]]);
  const [filterValues, setFilterValues] = useState([true, true, true]);
  const [selectedDialogueIndex, setSelectedDialogueIndex] = useState(LATEST_DIALOGUE_INDEX);

  const isOnlyClickedItem = selectedFilterOptions[0]?.value === 'onlyClickedItem';
  const isOnlyPdp = selectedFilterOptions[0]?.value === 'onlyPdpItem';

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
  });

  const dialogueList = dialogueSummaries?.dialogues;
  const totalCount = dialogueSummaries?.totalCount;
  const selectedUserId = dialogueList?.[selectedDialogueIndex]?.userId;

  const { data: dialogueDetails, isError: isDialogueDetailsError } = useDialogueDetailsQuery({
    selectedUserId,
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
      <section className={anlStyle.Analytics__ControlPanel}>
        <div>
          <p className='h6 fc-gray-600'>{t('analytics.dateSetting')}</p>
          <div className='spacing-8' />
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            setStartDate={setStartDate}
            setEndDate={setEndDate}
            hasMaxRange={true}
          />
        </div>
        <div className={anlStyle.Analytics__Conversion}>
          <p className='h6 fc-gray-600'>{t('analytics.chatFilter')}</p>
          <div className='spacing-8' />
          <DropdownCheckbox
            options={FILTER_OPTIONS}
            optionValues={filterValues}
            setOptionValues={setFilterValues}
            selectedChannels={selectedFilterOptions}
            setSelectedChannels={setSelectedFilterOptions}
          />
        </div>
        <div style={{ width: '30%' }}>
          <p className='h6 fc-gray-600'>{t('analytics.searchInput')}</p>
          <div className='spacing-8' />
          <div style={{ position: 'relative', alignItems: 'center' }}>
            <TextFilter value={inputValue} onChange={handleInputChange} style={{ width: '100%' }} />
            <img
              src='/img/units/magnifying-glass.png'
              width={18}
              height={18}
              style={{ position: 'absolute', right: '48px', top: '12px' }}
              alt='magnifying-glass'
            />
          </div>
        </div>
        <div className={anlStyle.Analytics__ControlPanel__DownloadCta} onClick={handleDownload}>
          <p className='h10 fc-gray-700 w-fit-content'>{t('analytics.downloadData')}</p>
          <div className='spacing-4' />
          <img src='/img/units/icon-download.png' width={20} height={20} alt='icon-download' />
        </div>
      </section>
      <div className='spacing-32' />
      <div className={anlStyle.Analytics__Dialogues__Container}>
        <section className={anlStyle.Analytics__Dialogues}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <p className='h6 fc-gray-600'>{t('analytics.chatList')}</p>
            <p className='fc-gray-600'>{t('analytics.totalCount', { count: totalCount })}</p>
          </div>
          <div className='spacing-16' />
          <InfiniteScroll
            dataLength={dialogueList?.length ?? 0}
            next={fetchNextPage}
            hasMore={hasNextPage ?? false}
            loader={
              isDialogueSummariesLoading && (
                <div style={{ textAlign: 'center', color: 'fc-gray-100', marginTop: '10px' }}>
                  Loading...
                </div>
              )
            }
            scrollableTarget='dialogueList'
          >
            <div className={anlStyle.Analytics__Dialogues__List} id='dialogueList'>
              {dialogueList?.length === 0 && <p className='fc-gray-600'>{t('analytics.noChat')}</p>}
              {dialogueList?.map((dialogue, index) => {
                const firstContent = dialogue.firstDialogueContent;
                return (
                  <div
                    key={dialogue.userId}
                    className={anlStyle.Analytics__Dialogues__List__Item}
                    style={
                      index === selectedDialogueIndex
                        ? { background: '#e8edf8', border: '2px solid #154cca' }
                        : {}
                    }
                    onClick={() => handleDialogueClick(index)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                        <img
                          src='/img/units/analysis-dialogue.png'
                          width={18}
                          height={18}
                          alt='analysis-dialogue'
                        />
                        <p style={{ fontWeight: 'light', fontSize: '14px' }}>#{index + 1}</p>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-end',
                          gap: '8px',
                          fontWeight: 'bold',
                          fontSize: '16px',
                        }}
                      >
                        <p>
                          {firstContent === ''
                            ? '-'
                            : firstContent.length > 15
                              ? `${firstContent.slice(0, 15)}...`
                              : firstContent}
                        </p>
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: '8px',
                        color: 'fc-gray-600',
                        fontSize: '14px',
                      }}
                    >
                      <p>
                        {t('analytics.lastChat')} {getFormattedDateTime(dialogue.lastDialogueTime)}
                      </p>
                      <p>
                        {t('analytics.chatUserId')}
                        {dialogue.userId.length > 15
                          ? `${dialogue.userId.slice(0, 15)}...`
                          : dialogue.userId}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </InfiniteScroll>
        </section>
        <section className={anlStyle.Analytics__DialogueContent}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <p className='h6 fc-gray-600'>{t('analytics.chatContent')}</p>
            <p className='fc-gray-600'>
              {t('analytics.dialogueCount', { count: dialogueDetailsCount ?? '-' })}
            </p>
          </div>
          <div className='spacing-16' />
          <div className={anlStyle.Analytics__DialogueContent__List}>
            {dialogueDetailsList?.map((dialogue) => {
              return (
                <div
                  key={dialogue.dialogueId}
                  className={anlStyle.Analytics__DialogueContent__List__Item}
                >
                  <div className={anlStyle.Analytics__DialogueContent__List__Item__User}>
                    {dialogue.reqContent ? (
                      <div
                        className={anlStyle.Analytics__DialogueContent__List__Item__User__Content}
                      >
                        <ReactMarkdown>{dialogue.reqContent}</ReactMarkdown>
                      </div>
                    ) : (
                      <p
                        className='fc-gray-600'
                        style={{ margin: '5px', fontStyle: 'italic', fontSize: '14px' }}
                      >
                        {t('analytics.pdpEnter')}
                      </p>
                    )}
                    <p className={anlStyle.Analytics__DialogueContent__List__Item__User__Time}>
                      {getFormattedDateTime(dialogue.createdTimeUtc)}
                    </p>
                  </div>
                  <div className={anlStyle.Analytics__DialogueContent__List__Item__Assistant}>
                    <div
                      className={
                        anlStyle.Analytics__DialogueContent__List__Item__Assistant__Content
                      }
                      style={{
                        borderLeft: dialogue.hasClick ? '3px solid #154cca' : 'none',
                      }}
                    >
                      {dialogue.resContent ? (
                        <ReactMarkdown>{dialogue.resContent}</ReactMarkdown>
                      ) : (
                        <p style={{ margin: '5px', fontStyle: 'italic', fontSize: '14px' }}>
                          {t('analytics.noResponse')}
                        </p>
                      )}
                    </div>
                    <div
                      className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Time}
                    >
                      <p>{getFormattedDateTime(dialogue.createdTimeUtc)}</p>
                      <p style={{ fontWeight: 700 }}>
                        {dialogue.hasClick ? t('analytics.productClicked') : null}
                      </p>
                    </div>
                  </div>
                  {dialogue.items.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        gap: '12px',
                      }}
                    >
                      {dialogue.items.map((item) => (
                        <div
                          key={item.itemId}
                          style={{
                            background: '#fff',
                            border: item.clicked === 1 ? '2px solid #154cca' : 'none',
                            borderRadius: '8px',
                            padding: '12px',
                            minWidth: '120px',
                            maxWidth: '150px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'left',
                            gap: '12px',
                          }}
                        >
                          <img
                            src={item.itemImageUrl}
                            alt={item.itemName}
                            width={120}
                            height={120}
                            style={{
                              borderRadius: '8px',
                              objectFit: 'cover',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                            }}
                          />
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <p
                              style={{
                                fontWeight: 500,
                                fontSize: '12px',
                                margin: '0 0 8px 0',
                                color: '#222',
                                textAlign: 'left',
                              }}
                            >
                              {item.itemName}
                            </p>
                            <p
                              style={{
                                fontSize: '12px',
                                textAlign: 'left',
                              }}
                            >
                              {item?.clickedAtUtc &&
                                `${t('analytics.clicked')} ${getFormattedDateTime(item?.clickedAtUtc)}`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Analytics;
