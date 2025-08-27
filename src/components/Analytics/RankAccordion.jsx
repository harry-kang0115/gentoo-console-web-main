import { useState, useRef, useEffect } from 'react';
import style from '../../style/insights.module.css';
import { CustomTooltip } from '../Units/CustomTooltip';
import { MarkDownConverter } from '../Units/MarkdownConverter';

const RankAccordion = () => {
    const [selectedAItem, setSelectedAItem] = useState(0); // Default selected item in A table
    const [expandedBItem, setExpandedBItem] = useState(null); // Which B item is expanded
    const [selectedCItem, setSelectedCItem] = useState(0);  // Default selected dialogue in detail section
    const tableBRef = useRef(null);
    const [dialogueScrollPosition, setDialogueScrollPosition] = useState(0);
    const [isTableBLoading, setIsTableBLoading] = useState(true);
    const [isDetailLoading, setIsDetailLoading] = useState(false);
    const [isDetailExpanding, setIsDetailExpanding] = useState(false);

    // Mock data for tables
    const aTableData = [
        { id: 0, productName: '퍼기 스텐304 이유식 채망', userCount: '1,234', dialogueCount: '1,500' },
        { id: 1, productName: '퍼기 이중밀폐 이유식 보관용기', userCount: '987', dialogueCount: '1,200' },
        { id: 2, productName: '퍼기 이유식 멀티찜기 (소,대,특대)', userCount: '1,567', dialogueCount: '1,800' },
        { id: 3, productName: '퍼기 이중밀폐 이유식큐브 종합 세트 6구+4구+12구 (8P)', userCount: '432', dialogueCount: '1,000' },
        { id: 4, productName: '퍼기 이중밀폐 이유식큐브 종합 선물상자', userCount: '300', dialogueCount: '800' },
    ];

    const bTableData = [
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

    const cTableData = [
        { id: 0, date: '2025-08-19', chatUserId: '1234asdf', conversation: [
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
        { id: 1, date: '2025-08-19', chatUserId: '789sdgkk', conversation: [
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
        { id: 2, date: '2025-08-19', chatUserId: 'iiej83263', conversation: [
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
        { id: 3, date: '2025-08-19', conversation: [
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
        { id: 4, date: '2025-08-19', chatUserId: '09mkk344', conversation: [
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
        { id: 5, date: '2025-08-19', chatUserId: '1kkk23k3', conversation: [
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
        { id: 6, date: '2025-08-19', chatUserId: 'mnjnmi3i3', conversation: [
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
        { id: 7, date: '2025-08-19', chatUserId: '2kj3lk25', conversation: [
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
        { id: 8, date: '2025-08-19', chatUserId: '32323232', conversation: [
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

    const handleBItemClick = (itemId) => {
        if (expandedBItem === itemId) {
            // Collapse if clicking the same item
            setExpandedBItem(null);
            setIsDetailExpanding(false);
        } else {
            // Expand the clicked item
            setExpandedBItem(itemId);
            setSelectedCItem(0);
            setIsDetailLoading(true);
            setIsDetailExpanding(true); // Trigger expand animation only when first opening
            // Don't reset scroll position when expanding - let user maintain their position in Table B
        }
    };

    const handleAItemClick = (itemIndex) => {
        setSelectedAItem(itemIndex);
        setIsTableBLoading(true);
        // Collapse any expanded B item when A selection changes
        setExpandedBItem(null);
        setIsDetailExpanding(false);
        setSelectedCItem(0);
        // Reset scroll to top when changing A items (new content context)
        if (tableBRef.current) {
            tableBRef.current.scrollTop = 0;
        }
        setDialogueScrollPosition(0);
    };

    const handleCItemClick = (itemId) => {
        setSelectedCItem(itemId);
    };

    // Get only first 3 conversations
    const getDisplayedConversations = () => {
        return cTableData.slice(0, 3);
    };

    const handleCarouselPrev = () => {
        if (selectedCItem > 0) {
            // Save current scroll position of Table B
            if (tableBRef.current) {
                setDialogueScrollPosition(tableBRef.current.scrollTop);
            }
            setSelectedCItem(selectedCItem - 1);
        }
    };

    const handleCarouselNext = () => {
        const maxIndex = Math.min(2, cTableData.length - 1); // Max 3 items (0,1,2)
        if (selectedCItem < maxIndex) {
            // Save current scroll position of Table B
            if (tableBRef.current) {
                setDialogueScrollPosition(tableBRef.current.scrollTop);
            }
            setSelectedCItem(selectedCItem + 1);
        }
    };

    // pretend to load data
    useEffect(() => {
        if (isTableBLoading) {
            setTimeout(() => {
                setIsTableBLoading(false);
            }, 2000);
        }
    }, [isTableBLoading]);

    useEffect(() => {
        if (isDetailLoading) {
            setTimeout(() => {
                setIsDetailLoading(false);
            }, 2000);
        }
    }, [isDetailLoading]);

    // Stop the expand animation after it completes
    useEffect(() => {
        if (isDetailExpanding) {
            const timer = setTimeout(() => {
                setIsDetailExpanding(false);
            }, 300); // Match animation duration
            return () => clearTimeout(timer);
        }
    }, [isDetailExpanding]);

    // Restore Table B scroll position after carousel navigation
    useEffect(() => {
        if (tableBRef.current && dialogueScrollPosition > 0) {
            // Use requestAnimationFrame to ensure DOM has updated
            requestAnimationFrame(() => {
                if (tableBRef.current) {
                    tableBRef.current.scrollTop = dialogueScrollPosition;
                }
            });
        }
    }, [selectedCItem, dialogueScrollPosition]);

    // before name: Table A
    const RankTable = () => (
        <div className={style.RankAccordion__Table__Rank}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px'}}>
                <p className='h6 fc-gray-600'>상품 순위</p>
                <CustomTooltip tipText={'상품 순위'}/>
            </div>
            <div className='spacing-16' />
            <div className={style.RankAccordion__TableHeader__horizontal}>
                <p className='h7 fc-gray-600' style={{ flex: 1, textAlign: 'center' }}>순위</p>
                <p className='h7 fc-gray-600' style={{ flex: 5, textAlign: 'center' }}>상품명</p>
                <p className='h7 fc-gray-600' style={{ flex: 2, textAlign: 'center' }}>문의 수</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {aTableData.map((item, index) => (
                    <div 
                        key={item.id}
                        className={selectedAItem === index ? style.RankAccordion__TableRow__A__selected : style.RankAccordion__TableRow__A__unselected}
                        onClick={() => handleAItemClick(index)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '4px' }}>
                            <div style={{ flex: 1, textAlign: 'left' }}>
                                <p className='h7'>{item.id + 1}위</p>
                            </div>
                            <div style={{ flex: 5, textAlign: 'left' }}>
                                <p className= {selectedAItem === index ? 'h6' : 'h7'}>{item.productName}</p>
                            </div>
                            <div style={{ flex: 2, textAlign: 'center' }}>
                                <p className='h7'>{item.dialogueCount}건</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    // Detail Section Component (previously Table C content)
    const DetailSection = ({ itemId }) => (
        <div className={`${style.RankAccordion__DetailSection} ${isDetailExpanding ? style['RankAccordion__DetailSection--expanding'] : ''}`}>
            {isDetailLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '200px', padding: '32px' }}>
                    <img src='/img/units/loading-ani-L.gif' alt='loading' style={{ width: '200px' }} />
                </div>
            ) : (
                <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px'}}>
                        <div className={style.RankAccordion__Badge__circle}>
                            <img src='/img/units/icon-ai-prim.png' alt='ai' width={16} height={16}/>
                        </div>
                        <p className='h6 fc-gray-800'>젠투 AI 분석의 개선 제안이에요</p>
                    </div>
                    <div className='spacing-12' />
                    <p className='h7 fc-gray-600'>
                        {bTableData.find(item => item.id === itemId)?.actionLong}
                    </p>
                    <div className='spacing-32' />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px'}}>
                        <p className='h6 fc-gray-800'>실제 고객들의 문의 내역을 확인해보세요</p>
                        <CustomTooltip tipText={'관련 문의 내역 중 대표적인 문의 내역 3건을 보여드립니다.'}/>
                    </div>
                    {/* <div className='spacing-4' />
                    <p className='h10 fc-gray-800'>관련 문의 {cTableData.length}건 중 대표 문의를 보여드릴게요</p> */}
                    <div className='spacing-12' />
                    <div className={style.RankAccordion__ConversationCarousel}>
                        {getDisplayedConversations()[selectedCItem] && (
                            <div className={style.RankAccordion__ConversationView}>
                                {/* <div className={style.RankAccordion__ConversationInfo}>
                                    <p className='h8 fc-gray-800'>{getDisplayedConversations()[selectedCItem].date}</p>
                                </div> */}
                                <div className={style.RankAccordion__Dialogue__Board}>
                                    <div style={{ display: 'flex', alignSelf: 'flex-end', flexDirection: 'column',}}>
                                        <p className='h10 fc-gray-600'>대화 유저 아이디: {getDisplayedConversations()[selectedCItem].chatUserId}</p>
                                        <div className='spacing-6' />
                                    </div>
                                    {getDisplayedConversations()[selectedCItem].conversation.map((conversation, index) => (
                                        <div 
                                            key={index} 
                                            className={conversation.role === 'user' ? style.RankAccordion__Dialogue__BubbleWrap__user : style.RankAccordion__Dialogue__BubbleWrap__assistant}
                                        >
                                            <div 
                                                className={`${conversation.role === 'user' ? style.RankAccordion__Dialogue__Bubble__user : style.RankAccordion__Dialogue__Bubble__assistant}`}
                                            >
                                                <p className='h10'>{conversation.content}</p>
                                            </div>
                                            <div className={conversation.role === 'user' ? style.RankAccordion__Dialogue__BubbleTime__user : style.RankAccordion__Dialogue__BubbleTime__assistant}>
                                                <p className='h10 fc-gray-600'>{conversation.time}</p>  
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        <div className={style.RankAccordion__Carousel__Header}>
                            <div className={style.RankAccordion__Carousel__Controls}>
                                <button 
                                    type="button"
                                    className={style.RankAccordion__Carousel__Button}
                                    onClick={handleCarouselPrev}
                                    disabled={selectedCItem === 0}
                                    aria-label="이전 대화"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                                <span className='h10 fc-gray-600'>{selectedCItem + 1}/{Math.min(3, cTableData.length)}</span>
                                <button 
                                    type="button"
                                    className={style.RankAccordion__Carousel__Button}
                                    onClick={handleCarouselNext}
                                    disabled={selectedCItem >= Math.min(2, cTableData.length - 1)}
                                    aria-label="다음 대화"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                            </div>
                        </div>  
                    </div>
                </>
            )}
        </div>
    );

    // Table B Component
    const TableB = () => (
        <div className={style.RankAccordion__Table__B} ref={tableBRef}>
            {isTableBLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', padding: '32px' }}>
                    <img src='/img/units/loading-ani-L.gif' alt='loading' style={{ width: '300px' }} />
                </div>
            ) : (
                <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px'}}>
                        <p className='h6 fc-gray-600'>상품 문의 AI 요약</p>
                        <CustomTooltip tipText={'상품 문의 AI 요약'}/>
                    </div>
                    <div className='spacing-24' />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {bTableData.map((item) => (
                            <div key={item.id}>
                                <div 
                                    className={expandedBItem === item.id ? style.RankAccordion__TableRow__B__selected : style.RankAccordion__TableRow__B__unselected}
                                    onClick={() => handleBItemClick(item.id)}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '4px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                                            <p className={(!expandedBItem || expandedBItem === item.id) ? 'h7 fc-gray-800' : 'h7 fc-gray-500'}>
                                                <MarkDownConverter text={item.inquiry} />
                                            </p>
                                            {/* <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }}>
                                                <p className={!expandedBItem || expandedBItem === item.id ? 'h10 fc-gray-800' : 'h10 fc-gray-500'}>{item.actionShort}</p>
                                            </div> */}
                                        </div>
                                        <div className={style.RankAccordion__Badge__rect}>
                                            <img src='/img/units/icon-ai-prim.png' alt='ai' width={16} height={16}/>
                                            <p className='h9 fc-prim-800'>AI 분석 보기</p>
                                        </div>
                                    </div>
                                </div>
                                {expandedBItem === item.id && <DetailSection itemId={item.id} />}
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
                <TableB />
            </div>
        </div>
    )
}

export default RankAccordion;