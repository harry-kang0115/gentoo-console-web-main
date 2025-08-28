import { useState, useRef, useEffect } from 'react';
import style from '../../style/insights.module.css';
import { CustomTooltip } from '../Units/CustomTooltip';
import { MarkDownConverter } from '../Units/MarkdownConverter';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const RankAccordion = () => {
    const [selectedRankTableItemId, setSelectedRankTableItemId] = useState(0);  // 첫번째 아이템 default selected
    const [expandedSummaryTableItemId, setExpandedSummaryTableItemId] = useState(null); 
    const [selectedDialogueItemId, setSelectedDialogueItemId] = useState(0); 
    const summaryTableRef = useRef(null);
    const [dialogueScrollPosition, setDialogueScrollPosition] = useState(0);
    const [isSummaryTableLoading, setIsSummaryTableLoading] = useState(true);
    const [isDetailSectionLoading, setIsDetailSectionLoading] = useState(false);
    const [isDetailExpanding, setIsDetailExpanding] = useState(false);
    const MAX_DISPLAYED_DIALOGUES = 3;
    const [currentSummaryTableMicrocopyId, setCurrentSummaryTableMicrocopyId] = useState(0);
    const [currentDetailSectionMicrocopyId, setCurrentDetailSectionMicrocopyId] = useState(0);

    const summaryTableMicrocopyList = [
        '고객 문의 내역 가져오는 중...',
        '젠투 AI가 문의 분석 중...',
        '문의 분석 결과 요약 중...'
    ]
    const detailSectionMicrocopyList = [
        '젠투 AI가 개선 방안 생각 중...',
        '연관 문의 내역 정리 중...',
        'AI 분석 결과 작성 중...'
    ]

    const LoadingText = ({ microcopyList, currentId }) => {
        return (
            <p 
                className="h7 fc-gray-600"> 
                {microcopyList[currentId]}
            </p>
        );
    };      

    // DUMMY: Mock data for tables
    const rankTableColumns = [
        {
            name: '순위',
            key: 'rank',
            flex: 1,
        },
        {
            name: '상품명',
            key: 'productName',
            flex: 5,
        },
        {
            name: '문의 수',
            key: 'dialogueCount',
            flex: 2,
        },
    ]

    const rankTableData = [
        { id: 0, rank: 1, productName: '퍼기 스텐304 이유식 채망', userCount: '1,234', dialogueCount: '1,500' },
        { id: 1, rank: 2, productName: '퍼기 이중밀폐 이유식 보관용기', userCount: '987', dialogueCount: '1,200' },
        { id: 2, rank: 3, productName: '퍼기 이유식 멀티찜기 (소,대,특대)', userCount: '1,567', dialogueCount: '1,800' },
        { id: 3, rank: 4, productName: '퍼기 이중밀폐 이유식큐브 종합 세트 6구+4구+12구 (8P)', userCount: '432', dialogueCount: '1,000' },
        { id: 4, rank: 5, productName: '퍼기 이중밀폐 이유식큐브 종합 선물상자', userCount: '300', dialogueCount: '800' },
    ];

    const summaryTableData = [
        { 
            id: 0, 
            inquiry: '유저들은 A 상품 구매를 고민하면서 **~~ 이런걸** 많이 물어봐요.', 
            actionShort: '상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요?', 
            actionLong: '상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요? 상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요? 상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요? 설명에 ~~ 부분을 추가/강조하면 어떨까요? 상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요? ',
        },
        { 
            id: 1, 
            inquiry: 'xx 기간에 비해 최근 **~~ 관련** 관심도가 높아졌어요.', 
            actionShort: '상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요?', 
            actionLong: '상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? 상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? 상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? 상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? 상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? ',
        },
        { 
            id: 2, 
            inquiry: '이 상품에 대한 **재입고 문의**가 많아요.', 
            actionShort: '재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요?', 
            actionLong: '재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? ',
        },
        { 
            id: 3, 
            inquiry: '이 상품에 대한 **재입고 문의**가 많아요.', 
            actionShort: '재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요?', 
            actionLong: '재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? ',
        },
    ];

    const dialogueData = [
        { id: 0, date: '2025-08-19', chatUserId: '1234asdf', dialogue: [
            {
                role: 'user',
                content: '~~~ 에 ~@!!# 이런 거 들어가나?',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'assistant',
                content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'user',
                content: '후속 질문 후속질문 후속질문 남기기 후속질문후속 질문 후속질문 입니다?',
                time: '2025-08-19 10:00:00'
            },] 
        },
        { id: 1, date: '2025-08-19', chatUserId: '789sdgkk', dialogue: [
            {
                role: 'user',
                content: '벌써 시간이 거의 여섯 시야 시간 너무 빨리간다 더미 채우기 귀찮다 스타일 정리 귀찮다 ',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'assistant',
                content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요. 네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'user',
                content: '후속 질문 후속질문 후속질문 남기기 후속질문후속?',
                time: '2025-08-19 10:00:00'
            }] 
        },
        { id: 2, date: '2025-08-19', chatUserId: 'iiej83263', dialogue: [
                {
                role: 'user',
                content: '긴 질문 긴질문 길게질문하는 경우 뚱뚱한 질문 질문하기 질문하는 유저 질문 입니다 ',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'assistant',
                content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
                time: '2025-08-19 10:00:00'
            }] 
        },
        { id: 3, date: '2025-08-19', chatUserId: '2n3k2k3k', dialogue: [
                {
                role: 'user',
                content: '긴 질문 긴질문 길게질문하는 경우 뚱뚱한 질문 질문하기 질문하는 유저 질문 입니다 ',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'assistant',
                content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
                time: '2025-08-19 10:00:00'
            }] 
        },
        { id: 4, date: '2025-08-19', chatUserId: '09mkk344', dialogue: [
                {
                role: 'user',
                content: '긴 질문 긴질문 길게질문하는 경우 뚱뚱한 질문 질문하기 질문하는 유저 질문 입니다 ',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'assistant',
                content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
                time: '2025-08-19 10:00:00'
            }] 
        },
        { id: 5, date: '2025-08-19', chatUserId: '1kkk23k3', dialogue: [
                {
                role: 'user',
                content: '긴 질문 긴질문 길게질문하는 경우 뚱뚱한 질문 질문하기 질문하는 유저 질문 입니다 ',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'assistant',
                content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'user',
                content: '후속 질문 후속질문 후속질문 남기기 후속질문후속 질문 후속질문 입니다? 후속 질문 후속질문 후속질문 남기기',
                time: '2025-08-19 10:00:00'
            }] 
        },
        { id: 6, date: '2025-08-19', chatUserId: 'mnjnmi3i3', dialogue: [
            {
            role: 'user',
            content: '긴 질문 긴질문 길게질문하는 경우 뚱뚱한 질문 질문하기 질문하는 유저 질문 입니다 ',
            time: '2025-08-19 10:00:00'
        }, {
            role: 'assistant',
            content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
            time: '2025-08-19 10:00:00'
        }] 
        },
        { id: 7, date: '2025-08-19', chatUserId: '2kj3lk25', dialogue: [
            {
            role: 'user',
            content: '긴 질문 긴질문 길게질문하는 경우 뚱뚱한 질문 질문하기 질문하는 유저 질문 입니다 ',
            time: '2025-08-19 10:00:00'
        }, {
            role: 'assistant',
            content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
            time: '2025-08-19 10:00:00'
        }] 
        },
        { id: 8, date: '2025-08-19', chatUserId: '32323232', dialogue: [
            {
            role: 'user',
            content: '긴 질문 긴질문 길게질문하는 경우 뚱뚱한 질문 질문하기 질문하는 유저 질문 입니다 ',
            time: '2025-08-19 10:00:00'
        }, {
            role: 'assistant',
            content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
            time: '2025-08-19 10:00:00'
        }] 
        },
    ];

    const processSummaryTableItemClick = (itemId) => {
        if (expandedSummaryTableItemId === itemId) {
            // Collapse if clicking the same item
            setExpandedSummaryTableItemId(null);
            setIsDetailExpanding(false);
        } else {
            setExpandedSummaryTableItemId(itemId);
            setSelectedDialogueItemId(0);
            setIsDetailSectionLoading(true);
            setIsDetailExpanding(true); // Trigger expand animation only when first opening
        }
    };

    const processRankTableItemClick = (itemId) => {
        if (selectedRankTableItemId === itemId) {
            return;
        }
        setSelectedRankTableItemId(itemId);
        setIsSummaryTableLoading(true);
        setExpandedSummaryTableItemId(null);
        setIsDetailExpanding(false);
        setSelectedDialogueItemId(0);
        if (summaryTableRef.current) {
            summaryTableRef.current.scrollTop = 0;
        }
        setDialogueScrollPosition(0);
    };

    const getDisplayedDialogues = () => {
        return dialogueData.slice(0, MAX_DISPLAYED_DIALOGUES);
    };

    const clickCarouselPrev = () => {
        if (selectedDialogueItemId > 0) {
            // Save current scroll position
            if (summaryTableRef.current) {
                setDialogueScrollPosition(summaryTableRef.current.scrollTop);
            }
            setSelectedDialogueItemId(selectedDialogueItemId - 1);
        }
    };

    const clickCarouselNext = () => {
        const maxIndex = Math.min(MAX_DISPLAYED_DIALOGUES - 1, dialogueData.length - 1);
        if (selectedDialogueItemId < maxIndex) {
            // Save current scroll position
            if (summaryTableRef.current) {
                setDialogueScrollPosition(summaryTableRef.current.scrollTop);
            }
            setSelectedDialogueItemId(selectedDialogueItemId + 1);
        }
    };

    // DUMMY: pretend to load data
    useEffect(() => {
        if (isSummaryTableLoading) {
            setTimeout(() => {
                setIsSummaryTableLoading(false);
            }, 6000);
        }
    }, [isSummaryTableLoading]);

    // DUMMY: pretend to load data
    useEffect(() => {
        if (isDetailSectionLoading) {
            setTimeout(() => {
                setIsDetailSectionLoading(false);
            }, 6000);
        }
    }, [isDetailSectionLoading]);

    useEffect(() => {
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
    }, [isDetailSectionLoading, currentDetailSectionMicrocopyId]);

    // Stop expand animation after it completes
    useEffect(() => {
        if (isDetailExpanding) {
            const timer = setTimeout(() => {
                setIsDetailExpanding(false);
            }, 300); // animation duration
            return () => clearTimeout(timer);
        }
    }, [isDetailExpanding]);

    // Restore Summary Table scroll position after carousel navigation
    useEffect(() => {
        if (summaryTableRef.current && dialogueScrollPosition > 0) {
            requestAnimationFrame(() => {
                if (summaryTableRef.current) {
                    summaryTableRef.current.scrollTop = dialogueScrollPosition;
                }
            });
        }
    }, [selectedDialogueItemId, dialogueScrollPosition]);

    const RankTable = () => (
        <div className={style.RankAccordion__Table__Rank}>
            <div className={style.RankAccordion__Table__TitleWrapper}>
                <p className='h6 fc-gray-600'>상품 순위</p>
                <CustomTooltip tipText={'상품 순위'}/>
            </div>
            <div className='spacing-16' />
            <div className={style.RankAccordion__Table__HeaderRow}>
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
            <div className={style.RankAccordion__RankTable__Wrapper}>
                {rankTableData.map((item, index) => (
                    <div 
                        key={item.id}
                        className={selectedRankTableItemId === index ? 
                            style.RankAccordion__RankTable__Item__selected : 
                            style.RankAccordion__RankTable__Item__default
                        }
                        onClick={() => processRankTableItemClick(item.id)}
                    >
                        <div className={style.RankAccordion__RankTable__Item__ContentWrapper}>
                            <div style={{ flex: rankTableColumns[0].flex, textAlign: 'left' }}>
                                <p className='h7'>
                                    {item.rank}위
                                </p>
                            </div>
                            <div style={{ flex: rankTableColumns[1].flex, textAlign: 'left' }}>
                                <p className= {selectedRankTableItemId === index ? 'h6' : 'h7'}>
                                    {item.productName}
                                </p>
                            </div>
                            <div style={{ flex: rankTableColumns[2].flex, textAlign: 'center' }}>
                                <p className='h7'>
                                    {item.dialogueCount}건
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const DetailSection = () => (
        <div className={`${style.RankAccordion__DetailSection} ${isDetailExpanding ? style['RankAccordion__DetailSection--expanding'] : ''}`}>
            {isDetailSectionLoading ? (
                <div className={style.RankAccordion__DetailSection__Loading__Wrapper}>
                    <LoadingLottie />
                    <LoadingText 
                        microcopyList={detailSectionMicrocopyList} 
                        currentId={currentDetailSectionMicrocopyId} 
                    />
                </div>
            ) : (
                <>
                <div className={style.RankAccordion__DetailSection__SubsectionWrapper}>
                    <div className={style.RankAccordion__DetailSection__Title}>
                        <div className={style.RankAccordion__Badge__circle}>
                            <img src='/img/units/icon-ai-prim.png' alt='ai' width={16} height={16}/>
                        </div>
                        <p className='h6 fc-gray-800'>젠투 AI 분석의 개선 제안이에요</p>
                    </div>
                    <p className='h7 fc-gray-600'>
                        {summaryTableData.find(item => item.id === expandedSummaryTableItemId)?.actionLong}
                    </p>
                </div>
                <div className='spacing-32' />
                <div className={style.RankAccordion__DetailSection__SubsectionWrapper}>
                    <div className={style.RankAccordion__DetailSection__Title} style={{ gap: '4px'}}>
                        <p className='h6 fc-gray-800'>실제 고객들의 문의 내역을 확인해보세요</p>
                        <CustomTooltip tipText={'관련 문의 내역 중 대표적인 문의 내역 3건을 보여드립니다.'}/>
                    </div>
                    <div className={style.RankAccordion__DialogueCarousel}>
                        {getDisplayedDialogues()[selectedDialogueItemId] && (
                            <div className={style.RankAccordion__Dialogue__Board}>
                                <div className={style.RankAccordion__Dialogue__UserInfo}>
                                    <p className='h10 fc-gray-600'>대화 유저 아이디 {getDisplayedDialogues()[selectedDialogueItemId].chatUserId}</p>
                                    <div className='spacing-6' />
                                </div>
                                {getDisplayedDialogues()[selectedDialogueItemId].dialogue.map((dialogue, index) => (
                                    <div 
                                        key={index} 
                                        className={dialogue.role === 'user' ? style.RankAccordion__Dialogue__BubbleWrap__user : style.RankAccordion__Dialogue__BubbleWrap__assistant}
                                    >
                                        <div 
                                            className={`${dialogue.role === 'user' ? style.RankAccordion__Dialogue__Bubble__user : style.RankAccordion__Dialogue__Bubble__assistant}`}
                                        >
                                            <p className='h10'>{dialogue.content}</p>
                                        </div>
                                        <div className={dialogue.role === 'user' ? style.RankAccordion__Dialogue__BubbleTime__user : style.RankAccordion__Dialogue__BubbleTime__assistant}>
                                            <p className='h10 fc-gray-600'>{dialogue.time}</p>  
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className={style.RankAccordion__DialogueCarousel__Controls}>
                            <button 
                                type="button"
                                className={style.RankAccordion__DialogueCarousel__ControlButton}
                                onClick={clickCarouselPrev}
                                disabled={selectedDialogueItemId === 0}
                                aria-label="이전 대화"
                            >
                                <img src='/img/units/accodian_arrow_right.png' alt='arrow-left' width={20} height={20} style={{ transform: 'rotate(180deg)'}}/>
                            </button>
                            <span className='h10 fc-gray-800'>{selectedDialogueItemId + 1} / {Math.min(MAX_DISPLAYED_DIALOGUES, dialogueData.length)}</span>
                            <button 
                                type="button"
                                className={style.RankAccordion__DialogueCarousel__ControlButton}
                                onClick={clickCarouselNext}
                                disabled={selectedDialogueItemId >= Math.min(MAX_DISPLAYED_DIALOGUES - 1, dialogueData.length - 1)}
                                aria-label="다음 대화"
                            >
                                <img src='/img/units/accodian_arrow_right.png' alt='arrow-right' width={20} height={20}/>
                            </button>
                        </div>
                    </div>
                </div>
                </>
            )}
        </div>
    );

    const SummaryTable = () => (
        <div 
            className={style.RankAccordion__Table__Summary} 
            ref={summaryTableRef}
        >
            {isSummaryTableLoading ? (
                <div className={style.RankAccordion__SummaryTable__Loading__Wrapper}>
                    <LoadingLottie />
                    <LoadingText 
                        microcopyList={summaryTableMicrocopyList} 
                        currentId={currentSummaryTableMicrocopyId} 
                    />
                </div>
            ) : (
                <>
                    <div className={style.RankAccordion__Table__TitleWrapper}>
                        <p className='h6 fc-gray-600'>상품 문의 AI 요약</p>
                        <CustomTooltip tipText={'상품 문의 AI 요약'}/>
                    </div>
                    <div className='spacing-24' />
                    <div className={style.RankAccordion__SummaryTable__Wrapper}>
                        {summaryTableData.map((item) => (
                            <div key={item.id}>
                                <div 
                                    className={expandedSummaryTableItemId === item.id ? 
                                        style.RankAccordion__SummaryTable__Item__selected : 
                                        style.RankAccordion__SummaryTable__Item__default
                                    }
                                    onClick={() => processSummaryTableItemClick(item.id)}
                                >
                                    <div className={style.RankAccordion__SummaryTable__ContentWrapper}>
                                        <p className={(expandedSummaryTableItemId === null || expandedSummaryTableItemId === item.id) ? 'h7 fc-gray-800' : 'h7 fc-gray-500'}>
                                            <MarkDownConverter text={item.inquiry} />
                                        </p>
                                        <div className={style.RankAccordion__Badge__rect}>
                                            <img src='/img/units/icon-ai-prim.png' alt='ai' width={16} height={16}/>
                                            <p className='h9 fc-prim-800'>AI 분석 보기</p>
                                        </div>
                                    </div>
                                </div>
                                {
                                    expandedSummaryTableItemId === item.id && 
                                    <DetailSection />
                                }
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );

    return (
        <div className={style.RankAccordion__Container}>
            <div className={style.RankAccordion__TableWrapper}>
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

export default RankAccordion;