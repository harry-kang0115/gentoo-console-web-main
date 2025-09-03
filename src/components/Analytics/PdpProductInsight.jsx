import { useState, useEffect } from 'react';
import style from '../../style/insights.module.css';
import { CustomTooltip } from '../Units/CustomTooltip';
import { MarkDownConverter } from '../Units/MarkdownConverter';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { getFormattedDateTime } from '../../apis/api/utils';
import { useTranslation } from 'react-i18next';
import { usePdpInsightRankingQuery, usePdpInsightSummaryQuery } from './queries/insightQueries';

const PdpProductInsight = (props) => {
    const { startDate, endDate } = props;

    const { t } = useTranslation();
    const [selectedRankTableItemId, setSelectedRankTableItemId] = useState(0);  // 첫번째 아이템 default selected
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [expandedSummaryTableItemId, setExpandedSummaryTableItemId] = useState(null); 
    const [expandedSummaryTableInquiryList, setExpandedSummaryTableInquiryList] = useState([]);
    const [isDetailExpanding, setIsDetailExpanding] = useState(false);
    const [currentSummaryTableMicrocopyId, setCurrentSummaryTableMicrocopyId] = useState(0);
    const [currentDetailSectionMicrocopyId, setCurrentDetailSectionMicrocopyId] = useState(0);

    const { 
        data: productRankingList, 
        isLoading: isProductRankingListLoading, 
        isError: isProductRankingListError, 
        error: productRankingListError 
    } = usePdpInsightRankingQuery(startDate, endDate);
    const { 
        data: productSummaryActionInquiryList, 
        isLoading: isProductSummaryActionInquiryListLoading, 
        isError: isProductSummaryActionInquiryListError, 
        error: productSummaryActionInquiryListError 
    } = usePdpInsightSummaryQuery(startDate, endDate, selectedProductId);

    const summaryTableMicrocopyList = [
        t('insights.microcopy.summaryTable.loading'),
        t('insights.microcopy.summaryTable.analyzing'),
        t('insights.microcopy.summaryTable.writing'),
    ]
    const detailSectionMicrocopyList = [
        t('insights.microcopy.detailSection.loading'),
        t('insights.microcopy.detailSection.analyzing'),
        t('insights.microcopy.detailSection.writing'),
    ]

    const LoadingText = ({ microcopyList, currentId }) => {
        return (
            <p 
                className="h7 fc-gray-600"> 
                {microcopyList[currentId]}
            </p>
        );
    };      

    const rankTableColumns = [
        {
            name: t('insights.productRankTable.ranking'),
            key: 'rank',
            flex: 1,
        },
        {
            name: t('insights.productRankTable.productName'),
            key: 'productName',
            flex: 5,
        },
        {
            name: t('insights.productRankTable.inquireCount'),
            key: 'inquireCount',
            flex: 2,
        },
    ]

    const processRankTableItemClick = (itemId) => {
        if (selectedRankTableItemId === itemId) {
            return;
        }
        setSelectedRankTableItemId(itemId);
        setSelectedProductId(productRankingList[itemId]?.productId);
        //setIsSummaryTableLoading(true);
        setExpandedSummaryTableItemId(null);
        setIsDetailExpanding(false);
        setExpandedSummaryTableInquiryList([]);
    };

    const processSummaryTableItemClick = (itemId) => {
        if (expandedSummaryTableItemId === itemId) {
            // Collapse if clicking the same item
            setExpandedSummaryTableItemId(null);
            setIsDetailExpanding(false);
        } else {
            setExpandedSummaryTableItemId(itemId);
            setExpandedSummaryTableInquiryList(productSummaryActionInquiryList[itemId]?.inquiry)
            //setIsDetailSectionLoading(true);
            setIsDetailExpanding(true); // Trigger expand animation only when first opening
        }
    };

    useEffect(() => {
        console.log('[DEBUG] productRankingList', productRankingList);
        console.log('[DEBUG] selectedRankTableItemId', selectedRankTableItemId);
        console.log('[DEBUG] selectedProductId', selectedProductId);
        if (productRankingList && selectedRankTableItemId !== null) {
            setSelectedProductId(productRankingList[selectedRankTableItemId]?.productId);
        }
    }, [selectedRankTableItemId, productRankingList]);

    /* useEffect(() => {
        if (isSummaryTableLoading) {
            const timer = setTimeout(() => {
                const nextId = (currentSummaryTableMicrocopyId + 1) % summaryTableMicrocopyList.length;
                setCurrentSummaryTableMicrocopyId(nextId);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [isSummaryTableLoading, currentSummaryTableMicrocopyId]);

    useEffect(() => {
        if (isDetailSectionLoading) {
            const timer = setTimeout(() => {
                const nextId = (currentDetailSectionMicrocopyId + 1) % detailSectionMicrocopyList.length;
                setCurrentDetailSectionMicrocopyId(nextId);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [isDetailSectionLoading, currentDetailSectionMicrocopyId]); */

    // Stop expand animation after it completes
    useEffect(() => {
        if (isDetailExpanding) {
            const timer = setTimeout(() => {
                setIsDetailExpanding(false);
            }, 300); // animation duration
            return () => clearTimeout(timer);
        }
    }, [isDetailExpanding]);

    const RankTable = () => (
        <div className={style.PdpProductInsight__Table__Rank}>
            <div className={style.PdpProductInsight__Table__TitleWrapper}>
                <p className='h6 fc-gray-600'>{t('insights.productRankTable.productRanking')}</p>
                <CustomTooltip tipText={t('insights.productRankTable.tooltip')}/>
            </div>
            <div className='spacing-16' />
            {isProductRankingListLoading ? (
                <div className={style.PdpProductInsight__Loading__Wrapper}>
                    <LoadingLottie />
                    <LoadingText 
                        microcopyList={summaryTableMicrocopyList} 
                        currentId={currentSummaryTableMicrocopyId} 
                    />
                </div>
            ) : (
            <>
            <div className={style.PdpProductInsight__Table__HeaderRow}>
                {rankTableColumns.map((column) => (
                    <p 
                        className='h7 fc-gray-600' 
                        style={{ flexGrow: column.flex, textAlign: 'center' }}
                        key={column.key}
                    >
                        {column.name}
                    </p>
                ))}
            </div>
            <div className={style.PdpProductInsight__RankTable__Wrapper}>
                {productRankingList && productRankingList.length > 0 && productRankingList.map((item, index) => (
                    <div 
                        key={item.ranking}
                        className={selectedRankTableItemId === index ? 
                            style.PdpProductInsight__RankTable__Item__selected : 
                            style.PdpProductInsight__RankTable__Item__default
                        }
                        onClick={() => processRankTableItemClick(index)}
                    >
                        <div className={style.PdpProductInsight__RankTable__Item__ContentWrapper}>
                            <div style={{ flex: rankTableColumns[0].flex, textAlign: 'left' }}>
                                <p className='h7'>
                                    {item.ranking}{t('insights.productRankTable.rankingUnit')}
                                </p>
                            </div>
                            <div style={{ flex: rankTableColumns[1].flex, textAlign: 'left' }}>
                                <p className= {selectedRankTableItemId === index ? 'h6' : 'h7'}>
                                    {item.productName}
                                </p>
                            </div>
                            <div style={{ flex: rankTableColumns[2].flex, textAlign: 'center' }}>
                                <p className='h7'>
                                    {item.inquireCount}{t('insights.productRankTable.inquireCountUnit')}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            </>
            )}
        </div>
    );

    const DetailSection = () => (
        <div className={`${style.PdpProductInsight__DetailSection} ${isDetailExpanding ? style['PdpProductInsight__DetailSection--expanding'] : ''}`}>
            <div className={style.PdpProductInsight__DetailSection__SubsectionWrapper}>
                <div className={style.PdpProductInsight__DetailSection__Title}>
                    <div className={style.PdpProductInsight__Badge__circle}>
                        <img src='/img/units/icon-ai-prim.png' alt='ai' width={16} height={16}/>
                    </div>
                    <p className='h6 fc-gray-800'>{t('insights.pdpProduct.actionNotice')}</p>
                </div>
                <p className='h7 fc-gray-600'>
                    {productSummaryActionInquiryList[expandedSummaryTableItemId]?.action}
                </p>
            </div>
            <div className='spacing-32' />
            <div className={style.PdpProductInsight__DetailSection__SubsectionWrapper}>
                <div className={style.PdpProductInsight__DetailSection__Title} style={{ gap: '4px'}}>
                    <p className='h6 fc-gray-800'>{t('insights.pdpProduct.inquiryNotice')}</p>
                    <CustomTooltip tipText={t('insights.pdpProduct.inquiryTooltip')}/>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {
                        expandedSummaryTableInquiryList && expandedSummaryTableInquiryList.length > 0 && expandedSummaryTableInquiryList.map((inquiry, index) => (
                            <div 
                                key={index}
                                className={style.PdpProductInsight__Dialogue__BubbleWrap__user}    
                            >
                                <div className={style.PdpProductInsight__Dialogue__Bubble__user}>
                                    <p className='h10'>{inquiry?.chatContents[0]?.content || ''}</p>
                                </div>
                                <p className='h10 fc-gray-600' style={{ marginTop   : '6px' }}>
                                    {inquiry?.chatContents[0]?.createdAt ? getFormattedDateTime(inquiry.chatContents[0].createdAt) : ''}
                                </p>
                            </div>
                        ))
                    }
                </div>
            </div>
        </div>
    );

    const SummaryTable = () => (
        <div className={style.PdpProductInsight__Table__Summary}>
            <div className={style.PdpProductInsight__Table__TitleWrapper}>
                <p className='h6 fc-gray-600'>{t('insights.pdpProduct.summary')}</p>
                <CustomTooltip tipText={t('insights.pdpProduct.summaryTooltip')}/>
            </div>
            <div className='spacing-24' />
            {isProductSummaryActionInquiryListLoading ? (
                <div className={style.PdpProductInsight__Loading__Wrapper}>
                    <LoadingLottie />
                    <LoadingText 
                        microcopyList={summaryTableMicrocopyList} 
                        currentId={currentSummaryTableMicrocopyId} 
                    />
                </div>
            ) : (
                <div className={style.PdpProductInsight__SummaryTable__Wrapper}>
                    { productSummaryActionInquiryList && productSummaryActionInquiryList.length > 0 && productSummaryActionInquiryList.map((item, index) => (
                        <div key={index}>
                            <div 
                                className={expandedSummaryTableItemId === index ? 
                                    style.PdpProductInsight__SummaryTable__Item__selected : 
                                    style.PdpProductInsight__SummaryTable__Item__default
                                }
                                onClick={() => processSummaryTableItemClick(index)}
                            >
                                <div className={style.PdpProductInsight__SummaryTable__ContentWrapper}>
                                    <p className={(expandedSummaryTableItemId === null || expandedSummaryTableItemId === index) ? 'h7 fc-gray-800' : 'h7 fc-gray-500'}>
                                        <MarkDownConverter text={item.summary} />
                                    </p>
                                    <div className={style.PdpProductInsight__Badge__rect}>
                                        <img src='/img/units/icon-ai-prim.png' alt='ai' width={16} height={16}/>
                                        <p className='h9 fc-prim-800'>{t('insights.pdpProduct.viewMoreAnalysis')}</p>
                                    </div>
                                </div>
                            </div>
                            {
                                expandedSummaryTableItemId === index && 
                                <DetailSection />
                            }
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className={style.PdpProductInsight__Container}>
            <div className={style.PdpProductInsight__TableWrapper}>
                <RankTable />
                <SummaryTable />
            </div>
        </div>
    )
}

const LoadingLottie = () => (
    <DotLottieReact
        src={'/img/units/loading-ani-ai-chat.lottie'}
        autoplay={true}
        loop={true}
        style={{
            width: 250,
            height: 250,
            marginBottom: -40,
            marginTop: -40,
        }}
    />
);

export default PdpProductInsight;