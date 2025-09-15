import { useState, useEffect, useRef } from 'react';
import style from '../../style/insights.module.css';
import { CustomTooltip } from '../Units/CustomTooltip';
import { MarkDownConverter } from '../Units/MarkdownConverter';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { getFormattedDateTime } from '../../apis/api/utils';
import { Trans, useTranslation } from 'react-i18next';
import { usePdpInsightRankingQuery, usePdpInsightSummaryQuery } from './queries/insightQueries';
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { usePostHogTracking } from '../../hooks/usePostHogTracking';

const PdpProductInsight = (props) => {
    const { startDate, endDate } = props;

    const { t } = useTranslation();
    const { trackEvent } = usePostHogTracking();
    const [selectedRankTableItemId, setSelectedRankTableItemId] = useState(0);  // 첫번째 아이템 default selected
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [expandedSummaryTableItemId, setExpandedSummaryTableItemId] = useState(null); 
    const [expandedSummaryTableInquiryList, setExpandedSummaryTableInquiryList] = useState([]);
    const [isDetailExpanding, setIsDetailExpanding] = useState(false);
    const [currentRankTableMicrocopyId, setCurrentRankTableMicrocopyId] = useState(0);
    const [currentSummaryTableMicrocopyId, setCurrentSummaryTableMicrocopyId] = useState(0);
    const [isEndDateNull, setIsEndDateNull] = useState(false);
    
    gsap.registerPlugin(useGSAP);
    const rankItemGroupRef = useRef(null);
    const summaryItemGroupRef = useRef(null);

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
    } = usePdpInsightSummaryQuery(startDate, endDate, selectedProductId, productRankingList && productRankingList[selectedRankTableItemId]?.inquireCount >= 10);

    const rankTableMicrocopyList = [
        t('insights.microcopy.rankTable.loading'),
        t('insights.microcopy.rankTable.writing'),
    ]
    const summaryTableMicrocopyList = [
        t('insights.microcopy.summaryTable.loading'),
        t('insights.microcopy.summaryTable.analyzing'),
        t('insights.microcopy.summaryTable.writing'),
    ]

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

    const LoadingText = ({ microcopyList, currentId, visible = true }) => {
        return (
            <p 
                className="h7 fc-gray-600" style={{ visibility: visible ? 'visible' : 'hidden' }}> 
                {microcopyList[currentId]}
            </p>
        );
    };      

    const processRankTableItemClick = (itemId) => {
        if (selectedRankTableItemId === itemId) {
            return;
        }
        setSelectedRankTableItemId(itemId);
        setSelectedProductId(productRankingList[itemId]?.productId);
        setCurrentSummaryTableMicrocopyId(0);
        setExpandedSummaryTableItemId(null);
        setIsDetailExpanding(false);
        setExpandedSummaryTableInquiryList([]);
        trackEvent?.('insights_pdp_rank_item_clicked', {
            product_id: productRankingList[itemId]?.productId,
            product_name: productRankingList[itemId]?.productName,
            product_rank: productRankingList[itemId]?.ranking,
            inquire_count: productRankingList[itemId]?.inquireCount,
            search_context: {
                start_date: startDate,
                end_date: endDate,
            },
        });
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
            trackEvent?.('insights_pdp_summary_item_clicked', {
                summary_index: itemId,
                summary_content: productSummaryActionInquiryList[itemId]?.summary,
                search_context: {
                    product_id: productRankingList[selectedRankTableItemId]?.productId,
                    product_name: productRankingList[selectedRankTableItemId]?.productName,
                    product_rank: productRankingList[selectedRankTableItemId]?.ranking,
                    start_date: startDate,
                    end_date: endDate,
                },
            });
        }
        setCurrentSummaryTableMicrocopyId(0);
    };

    const isProductRankingListEmptyOrError = () => {
        if (isProductRankingListError) {
            console.warn('productRankingList error', productRankingListError);
        }
        return (!productRankingList || productRankingList.length === 0 || isProductRankingListError);
    }

    const isProductSummaryActionInquiryListEmptyOrError = () => {
        if (isProductSummaryActionInquiryListError) {
            console.warn('productSummaryActionInquiryList error', productSummaryActionInquiryListError);
        }
        return (!productSummaryActionInquiryList || productSummaryActionInquiryList.length === 0 || isProductSummaryActionInquiryListError);
    }

    const getExpandedSummaryActionList = () => {
        if (productSummaryActionInquiryList && productSummaryActionInquiryList.length > 0 && expandedSummaryTableItemId !== null) {
            return productSummaryActionInquiryList[expandedSummaryTableItemId]?.action || [];
        }
        return [];
    }

    const getExpandedSummaryInquiryList = () => {
        if (productSummaryActionInquiryList && productSummaryActionInquiryList.length > 0 && expandedSummaryTableItemId !== null) {
            return productSummaryActionInquiryList[expandedSummaryTableItemId]?.inquiry || [];
        }
        return [];
    }

    // Reset selection when date range changes
    useEffect(() => {
        setSelectedRankTableItemId(0);
        setSelectedProductId(null);
        setExpandedSummaryTableItemId(null);
        setExpandedSummaryTableInquiryList([]);
        setIsDetailExpanding(false);
        setCurrentSummaryTableMicrocopyId(0);
        setCurrentRankTableMicrocopyId(0);
    }, [startDate, endDate]);

    useEffect(() => {
        if (endDate == null) {
            setIsEndDateNull(true);
        } else {
            setIsEndDateNull(false);
        }
    }, [endDate]);

    useEffect(() => {
        if (productRankingList && selectedRankTableItemId !== null) {
            setSelectedProductId(productRankingList[selectedRankTableItemId]?.productId);
        }
    }, [selectedRankTableItemId, productRankingList]);

    useEffect(() => {
        if (isProductRankingListLoading) {
            const timer = setTimeout(() => {
                const nextId = (currentRankTableMicrocopyId + 1) % rankTableMicrocopyList.length;
                setCurrentRankTableMicrocopyId(nextId);
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [isProductRankingListLoading, currentRankTableMicrocopyId]);

    useEffect(() => {
        if (isProductSummaryActionInquiryListLoading) {
            const timer = setTimeout(() => {
                const nextId = (currentSummaryTableMicrocopyId + 1) % summaryTableMicrocopyList.length;
                setCurrentSummaryTableMicrocopyId(nextId);
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [isProductSummaryActionInquiryListLoading, currentSummaryTableMicrocopyId]);

    // Stop expand animation after it completes
    useEffect(() => {
        if (isDetailExpanding) {
            const timer = setTimeout(() => {
                setIsDetailExpanding(false);
            }, 300); // animation duration
            return () => clearTimeout(timer);
        }
    }, [isDetailExpanding]);

    useGSAP(() => {
        if (rankItemGroupRef.current && productRankingList && productRankingList.length > 0) {
            gsap.fromTo(".PdpProductInsight__RankTable__Item", 
                {
                    opacity: 0, 
                    y: 30
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    stagger: 0.1,
                    ease: "power2.out"
                }
            );
        }
    }, { 
        scope: rankItemGroupRef,
        dependencies: [productRankingList]
    })

    useGSAP(() => {
        if (summaryItemGroupRef.current && productSummaryActionInquiryList && productSummaryActionInquiryList.length > 0) {
            gsap.fromTo(".PdpProductInsight__SummaryTable__Item", 
                {
                    opacity: 0, 
                    y: 30
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    stagger: 0.1,
                    ease: "power2.out"
                }
            );
        }
    }, { 
        scope: summaryItemGroupRef,
        dependencies: [productSummaryActionInquiryList, selectedProductId]
    })

    const RankTable = () => (
        <div 
            className={style.PdpProductInsight__Table__Rank}
            ref={rankItemGroupRef}
        >
            <div className={style.PdpProductInsight__Table__TitleWrapper}>
                <p className='h6 fc-gray-600'>{t('insights.productRankTable.productRanking')}</p>
                <CustomTooltip tipText={t('insights.productRankTable.tooltip')}/>
            </div>
            <div className='spacing-16' />
            {isEndDateNull || isProductRankingListLoading ? (
                <div className={style.PdpProductInsight__Loading__Wrapper}>
                    <LoadingLottie />
                    <LoadingText 
                        microcopyList={rankTableMicrocopyList} 
                        currentId={currentRankTableMicrocopyId} 
                        visible={!isEndDateNull}
                    />
                </div>
            ) : (
            <>
            {isProductRankingListEmptyOrError() ? 
                null : 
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
            }
            <div className={style.PdpProductInsight__RankTable__Wrapper}>
            {
                isProductRankingListEmptyOrError() ?
                    <div className={style.PdpProductInsight__NoData__Wrapper}>
                        <p 
                            className='h7 fc-gray-600'
                            style={{ textAlign: 'center' }}
                        >
                            <Trans>
                                {'insights.pdpProduct.rankingEmptyNotice'}
                            </Trans>
                        </p>
                    </div> :
                    productRankingList
                    .sort((a, b) => b.inquireCount - a.inquireCount)
                    .map((item, index) => (
                        <div 
                            key={item.ranking}
                            className={`PdpProductInsight__RankTable__Item ${selectedRankTableItemId === index ? 
                                style.PdpProductInsight__RankTable__Item__selected : 
                                style.PdpProductInsight__RankTable__Item__default
                            }`}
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
                    )
                )
            }
            </div>
            </>
            )}
        </div>
    );

    const SummaryTable = () => (
        <div 
            className={style.PdpProductInsight__Table__Summary}
            ref={summaryItemGroupRef}
        >
            <div className={style.PdpProductInsight__Table__TitleWrapper}>
                <p className='h6 fc-gray-600'>{t('insights.pdpProduct.summary')}</p>
                <CustomTooltip tipText={t('insights.pdpProduct.summaryTooltip')}/>
            </div>
            <div className='spacing-24' />
            {isEndDateNull || isProductSummaryActionInquiryListLoading ? (
                <div className={style.PdpProductInsight__Loading__Wrapper}>
                    <LoadingLottie />
                    <LoadingText 
                        microcopyList={summaryTableMicrocopyList} 
                        currentId={currentSummaryTableMicrocopyId} 
                        visible={!isEndDateNull}
                    />
                </div>
            ) : (
                <div className={style.PdpProductInsight__SummaryTable__Wrapper}>
                { 
                    productRankingList && productRankingList[selectedRankTableItemId]?.inquireCount < 10 ?
                        (<div className={style.PdpProductInsight__NoData__Wrapper}>
                            <p className='h7 fc-gray-600'>
                                {t('insights.pdpProduct.minInquiryCountNotice')}
                            </p>
                        </div>) :
                        isProductSummaryActionInquiryListEmptyOrError() ?
                        <div className={style.PdpProductInsight__NoData__Wrapper}>
                            <p 
                                className='h7 fc-gray-600'
                                style={{ textAlign: 'center' }}
                            >
                                <Trans>
                                    {'insights.pdpProduct.insightEmptyNotice'}
                                </Trans>
                            </p>
                        </div> :
                        productSummaryActionInquiryList
                        .map((item, index) => (
                            <div key={index}>
                                <div 
                                    className={`PdpProductInsight__SummaryTable__Item ${expandedSummaryTableItemId === index ? 
                                        style.PdpProductInsight__SummaryTable__Item__selected : 
                                        style.PdpProductInsight__SummaryTable__Item__default
                                    }`}
                                    onClick={() => processSummaryTableItemClick(index)}
                                >
                                    <div className={style.PdpProductInsight__SummaryTable__ContentWrapper}>
                                        <MarkDownConverter 
                                            text={item.summary} 
                                            className={(expandedSummaryTableItemId === null || expandedSummaryTableItemId === index) ? 'h7 fc-gray-800' : 'h7 fc-gray-500'} 
                                        />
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
                        )
                    )
                }
                </div>
            )}
        </div>
    );

    const DetailSection = () => (
        <div className={`${style.PdpProductInsight__DetailSection} 
            ${isDetailExpanding ? 
            style['PdpProductInsight__DetailSection--expanding'] : 
            ''}`}
        >
            <div className={style.PdpProductInsight__DetailSection__SubsectionWrapper}>
                <div className={style.PdpProductInsight__DetailSection__Title}>
                    <img 
                        src='/img/units/icon-ai-prim.png' 
                        alt='ai' 
                        width={16} 
                        height={16} 
                        style={{ filter: 'brightness(0.2)' }}
                    />
                    {/* <div className={style.PdpProductInsight__Badge__circle}>
                        <img src='/img/units/icon-ai-prim.png' alt='ai' width={16} height={16}/>
                    </div> */}
                    <p className='h6 fc-gray-800'>{t('insights.pdpProduct.actionNotice')}</p>
                </div>
                <div className={style.PdpProductInsight__DetailSection__ActionBg}>
                    {
                        getExpandedSummaryActionList().length === 0 ?
                        <p className='h7 fc-gray-600'>
                            {t('insights.pdpProduct.actionEmptyNotice')}
                        </p> :
                        getExpandedSummaryActionList().map((action, index) => (
                            <MarkDownConverter 
                                text={action} 
                                className='h7 fc-gray-800' 
                                key={index}
                            />
                        ))
                    }
                </div>
            </div>
            <div className='spacing-24' />
            <div className={style.PdpProductInsight__DetailSection__SubsectionWrapper}>
                <div className={style.PdpProductInsight__DetailSection__Title}>
                    <img 
                        src='/img/units/icon-inquiry.png' 
                        alt='inquiry' 
                        width={16} 
                        height={16} 
                    />
                    <p className='h6 fc-gray-800'>{t('insights.pdpProduct.inquiryNotice')}</p>
                    {/* <CustomTooltip tipText={t('insights.pdpProduct.inquiryTooltip')}/> */}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {
                        getExpandedSummaryInquiryList().length > 0 && getExpandedSummaryInquiryList().map((inquiry, index) => (
                            <div 
                                key={index}
                                className={style.PdpProductInsight__Dialogue__BubbleWrap__user}    
                            >
                                <div className={style.PdpProductInsight__Dialogue__Bubble__user}>
                                    <p className='h10'>{inquiry?.chatContents[0]?.content || ''}</p>
                                </div>
                                <p className='h10 fc-gray-600' style={{ marginTop   : '6px' }}>
                                    {inquiry?.chatContents[0]?.createdAt && getFormattedDateTime(inquiry.chatContents[0].createdAt)}
                                </p>
                            </div>
                        ))
                    }
                </div>
            </div>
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
            width: 300,
            height: 300,
            marginBottom: -60,
            marginTop: -80,
        }}
    />
);

export default PdpProductInsight;