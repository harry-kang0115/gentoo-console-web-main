import { useState } from 'react';
import style from '../../style/insights.module.css';
import anlStyle from '../../style/analytics.module.scss';
import DateRangePicker from '../Units/DateRangePicker';
import { useTranslation } from 'react-i18next';
import { getFormattedDate } from '../../apis/api/utils';
import { Toggle } from '../Units/Toggle';
import Prep from '../Prep';
import { CustomTooltip } from '../Units/CustomTooltip';
import DialogueSummaryList from './DialogueSummaryList';
import DialogueDetailList from './DialogueDetailList';
import { useDialogueDetailsQuery } from '../../apis/services/queries/analyticsQueries';
import { useDialogueSummariesInfiniteQuery } from '../../apis/services/queries/analyticsQueries';
import RankTable from './RankTable';

const InsightsTest = () => {
    const { t } = useTranslation();
    const shopId = sessionStorage.getItem('sid');
    const [startDate, setStartDate] = useState(
        getFormattedDate(Date.now() - 7 * 24 * 60 * 60 * 1000),
    );
    const [endDate, setEndDate] = useState(getFormattedDate());
    const [selectedRange, setSelectedRange] = useState(0);      // 0: 추천 상품 분석, 1: 대화 토픽 분석
    const [isRightSideTabOpen, setIsRightSideTabOpen] = useState(true);
    const [pdpProductCurrentOpenRankIdx, setPdpProductCurrentOpenRankIdx] = useState(0);   // 0: not open, other: ranks

    const rangeToggleItemList = [
        {
            id: 0,
            name: t('insights.rangeToggleItem.product'),
        },
        {
            id: 1,
            name: t('insights.rangeToggleItem.topic'),
        },
    ]

    // dummy data for now;
    const pdpProductRankTableList = [
        {
            rank: 1,
            productName: 'AAABB 상품',
            userCount: 250,
            dialogueCount: 300,
        },
        {
            rank: 2,
            productName: 'BBBCC 상품',
            userCount: 200,
            dialogueCount: 200,
        },
        {
            rank: 3,
            productName: 'CCCBB 상품',
            userCount: 150,
            dialogueCount: 100,
        },
        {
            rank: 4,
            productName: 'DDDCC 상품',
            userCount: 100,
            dialogueCount: 100,
        },
        {
            rank: 5,
            productName: 'EEEC 상품',
            userCount: 80,
            dialogueCount: 80,
        },
    ]

    // dummy query function for now;
    const getPdpProductRankDetail = (rank) => {
        return {
            rank: rank,
            productName: pdpProductRankTableList[rank - 1].productName,
            userCount: pdpProductRankTableList[rank - 1].userCount,
            dialogueCount: pdpProductRankTableList[rank - 1].dialogueCount,
            agentSummary: [
                {
                    id: 0,
                    summary: 'AAABB 상품은 언제 재입고 될까?',
                    suggestion: '재입고 예정일을 상단 배너로 노출하기'
                },
                {
                    id: 1,
                    summary: '구성요소 중 BCD는 인체에 무해한 재질인가?',
                    suggestion: '상품 상세 페이지에 재질 정보 강조하기'
                },
                {
                    id: 2,
                    summary: '할인 혜택 적용 기간이 언제까지야?',
                    suggestion: '남은 할인 혜택 적용 기간을 보여주기'
                },
                {
                    id: 3,
                    summary: '이것과 비슷한 상품 중 가격대가 더 저렴한 상품이 있나?',
                    suggestion: '비슷한 상품 중 가격대가 더 저렴한 상품 추천하기'
                },
            ]
        }
    }

    const getRightSideTabDialogues = (featureId, itemRank, summaryId) => {
        return [
            {}
        ]
    }

    // helper functions
    const handleDownload = () => {
        console.log('download');
    }

    const handleCloseRightSideTab = () => {
        setIsRightSideTabOpen(false);
    };

    // dummy query data from analytics for now;
    const FILTER_OPTIONS = [
        { title: t('analytics.all'), value: 'all' },
        { title: t('analytics.recommendedProductClick'), value: 'onlyClickedItem' },
        { title: t('analytics.recommendedProductClickTip'), value: 'onlyPdpItem' },
      ];

    const [isOnlyClickedItem, setIsOnlyClickedItem] = useState(false);
    const [isOnlyPdp, setIsOnlyPdp] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [selectedDialogueIndex, setSelectedDialogueIndex] = useState(0);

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

    const handleDialogueClick = (index) => {
        setSelectedDialogueIndex(index);
    };
    // end of dummy query data from analytics for now;

    return (
        <div className={style.Insights__Container}>
            {/* right side tab */}
            {isRightSideTabOpen && (
                <>
                <div className={style.Insights__RightSideTab__DimBg} />
                <div className={style.Insights__RightSideTab}>
                    <div className='spacing-16'/>
                    <div className={style.Insights__RightSideTab__Header}>
                        <p className='h4 fc-gray-800'>[AAABB 상품] 은 언제 재입고 될까?</p>
                        <div 
                            className={style.Insights__RightSideTab__CloseBtn}
                            onClick={handleCloseRightSideTab}
                        >
                            <img src='/img/units/close.png' width={16} height={16} alt='icon-close' />
                        </div>
                    </div>
                    <div className='spacing-24' />
                    {/* placeholder for now */}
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
                        <DialogueDetailList
                            dialogueDetailsList={dialogueDetailsList}
                            dialogueDetailsCount={dialogueDetailsCount}
                            isLoading={isDialogueDetailsLoading}
                            isSuccess={isDialogueDetailsSuccess}
                            t={t}
                        />
                    </div>
                </div>
                </>
            )}
            <div className={style.Insights__ControlPanel}>
                <div className={style.Insights__ControlPanel__Wrapper}>
                    <div className={style.Insights__ControlPanel__Date}>
                        <p className='h6 fc-gray-600'>{t('insights.dateSetting')}</p>
                        <div className='spacing-8' />
                        <DateRangePicker
                            startDate={startDate}
                            endDate={endDate}
                            setStartDate={setStartDate}
                            setEndDate={setEndDate}
                        />
                    </div>
                    <div className='spacing-24' />
                    <div className={style.Insights__ControlPanel__Channel}>
                        <p className='h6 fc-gray-600'>{t('insights.rangeToggle')}</p>
                        <div className='spacing-8' />
                        <Toggle 
                            itemList={rangeToggleItemList}
                            selectedItemId={selectedRange}
                            setSelectedItemId={setSelectedRange}
                        />
                    </div>
                </div>
                <div 
                    className={style.Insights__ControlPanel__DownloadCta} 
                    onClick={handleDownload}
                >
                    <p className='h10 fc-gray-700 w-fit-content'>{t('insights.downloadData')}</p>
                    <div className='spacing-4' />
                    <img src='/img/units/icon-download.png' width={20} height={20} alt='icon-download' />
                </div>
            </div>
            <div className='spacing-24' />
            <div className={style.Insights__ContentsWrap}>
                {
                    selectedRange === 0 ? (
                        <>
                        <div className={style.Insights__Content__Container}>
                            <div className={style.Insights__Content__Header}>
                                <p className='h4 fc-gray-800'>{t('insights.popularProduct.title')}</p>
                                <CustomTooltip tipText={t('insights.popularProduct.tooltip')} />
                            </div>
                        </div>
                        <div className='spacing-24' />
                        <div className={style.Insights__Content__Container}>
                            <div className={style.Insights__Content__Header}>
                                <p className='h4 fc-gray-800'>{t('insights.pdpProduct.title')}</p>
                                <CustomTooltip tipText={t('insights.pdpProduct.tooltip')} />
                            </div>
                            <div className='spacing-24' />
                            <div className={style.Insights__TableHeader}>
                                {
                                    ['상품 순위', '상품명', '문의 유저 수', '문의 대화 수'].map((key, index) => (
                                        <div className={style.Insights__TableHeader__Item} key={index}>
                                            <p className='h10 fc-gray-800'>{key}</p>
                                        </div>
                                    ))
                                }
                            </div>
                            <RankTable 
                                featureId={'pdpProduct'}
                                rankTableList={pdpProductRankTableList}
                                currentOpenRankIdx={pdpProductCurrentOpenRankIdx} // 0, 1~10
                                setCurrentOpenRankIdx={setPdpProductCurrentOpenRankIdx}
                                getOpenRankDetail={getPdpProductRankDetail}
                                getRightSideTabDialogues={getRightSideTabDialogues}
                                isRightSideTabOpen={isRightSideTabOpen}
                                setIsRightSideTabOpen={setIsRightSideTabOpen}
                                t={t}
                            />
                        </div>
                        </>
                    ) : (
                        <Prep 
                            bigText={t('insights.prep.bigText')}
                            smallText={t('insights.prep.smallText')}
                            betaBtn={false}
                        />  
                    )
                }
            </div>
        </div>
    );
};

export default InsightsTest;