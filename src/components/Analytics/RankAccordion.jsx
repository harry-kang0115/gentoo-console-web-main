import { useState, useRef, useEffect } from 'react';
import style from '../../style/insights.module.css';

const RankAccordion = () => {
    const [currentAccordionStep, setCurrentAccordionStep] = useState('summary');    // summary | detail    
    const [selectedAItem, setSelectedAItem] = useState(0); // Default selected item in A table
    const [selectedBItem, setSelectedBItem] = useState(null);
    const [selectedCItem, setSelectedCItem] = useState(0);  // Default selected dialogue in C table
    const dialogueListRef = useRef(null);
    const scrollPositionRef = useRef(0);
    const [isTableBLoading, setIsTableBLoading] = useState(true);
    const [isTableCLoading, setIsTableCLoading] = useState(false);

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
            inquiry: '유저들은 A 상품 구매를 고민하면서 ~~ 이런걸 많이 물어봐요.', 
            actionShort: '상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요?', 
            actionLong: '상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요? 상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요? 상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요? 설명에 ~~ 부분을 추가/강조하면 어떨까요? 상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요? ',
        },
        { 
            id: 1, 
            inquiry: 'xx 기간에 비해 최근 ~~ 관련 관심도가 높아졌어요.', 
            actionShort: '상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요?', 
            actionLong: '상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? 상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? 상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? 상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? 상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요? ',
        },
        { 
            id: 2, 
            inquiry: '이 상품에 대한 재입고 문의가 많아요.', 
            actionShort: '재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요?', 
            actionLong: '재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? 재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요? ',
        },
    ];

    const cTableData = [
        { id: 0, date: '2025-08-19', conversation: [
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
        { id: 1, date: '2025-08-19', conversation: [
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
        { id: 2, date: '2025-08-19', conversation: [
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
        { id: 4, date: '2025-08-19', conversation: [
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
        { id: 5, date: '2025-08-19', conversation: [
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
        { id: 6, date: '2025-08-19', conversation: [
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
        { id: 7, date: '2025-08-19', conversation: [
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
        { id: 8, date: '2025-08-19', conversation: [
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
        setSelectedBItem(itemId);
        setSelectedCItem(0);
        setIsTableCLoading(true);
        setCurrentAccordionStep('detail');
        if (dialogueListRef.current) {
            dialogueListRef.current.scrollTop = 0;
        }
    };

    const handleAItemClick = (itemIndex) => {
        setSelectedAItem(itemIndex);
        setIsTableBLoading(true);
        // If we're in detail mode and A table selection changes, go back to summary
        if (currentAccordionStep === 'detail') {
            setCurrentAccordionStep('summary');
            setSelectedBItem(null);
            setSelectedCItem(0);
            if (dialogueListRef.current) {
                dialogueListRef.current.scrollTop = 0;
            }
        }
    };

    const handleCItemClick = (itemId) => {
        // Store current scroll position before state change
        if (dialogueListRef.current) {
            scrollPositionRef.current = dialogueListRef.current.scrollTop;
        }
        setSelectedCItem(itemId);
    };

    // Restore scroll position after re-render
    useEffect(() => {
        if (dialogueListRef.current && scrollPositionRef.current > 0) {
            dialogueListRef.current.scrollTop = scrollPositionRef.current;
        }
    }, [selectedCItem]);

    // pretend to load data
    useEffect(() => {
        if (isTableBLoading) {
            setTimeout(() => {
                setIsTableBLoading(false);
            }, 2000);
        }
    }, [isTableBLoading]);

    useEffect(() => {
        if (isTableCLoading) {
            setTimeout(() => {
                setIsTableCLoading(false);
            }, 2000);
        }
    }, [isTableCLoading]);

    // Table A Component
    const TableA = ({ isSummary }) => (
        <div 
            className={`${style.RankAccordion__Table__A} ${
                isSummary ? style['RankAccordion__Table__A--summary'] : style['RankAccordion__Table__A--detail']
            }`}
        >
            <div className={`${style.RankAccordion__StepIndicator} ${style['RankAccordion__StepIndicator--right']}`}>
                <p className='h9 fc-white t-center-w100'>상품 순위</p>
            </div>
            <div className={style.RankAccordion__TableHeader__horizontal}>
                {
                    !isSummary ? (
                        <p className='h7 fc-gray-800' style={{ flex: 1, textAlign: 'center' }}>순위</p>
                    ) : (
                        <>
                            <p className='h7 fc-gray-600' style={{ flex: 1, textAlign: 'center' }}>순위</p>
                            <p className='h7 fc-gray-600' style={{ flex: 5, textAlign: 'center' }}>상품명</p>
                            <p className='h7 fc-gray-600' style={{ flex: 2, textAlign: 'center' }}>유저 수</p>
                            <p className='h7 fc-gray-600' style={{ flex: 2, textAlign: 'center' }}>문의 수</p>
                        </>
                    )
                }
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {aTableData.map((item, index) => (
                    <div 
                        key={item.id}
                        className={selectedAItem === index ? style.RankAccordion__TableRow__A__selected : style.RankAccordion__TableRow__A__unselected}
                        onClick={() => handleAItemClick(index)}
                    >
                        {!isSummary ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%',}}>
                                <p className='h8 fc-gray-800'>{item.id + 1}위</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '4px' }}>
                                <div style={{ flex: 1, textAlign: 'left' }}>
                                    <p className='h6'>{item.id + 1}위</p>
                                </div>
                                <div style={{ flex: 5, textAlign: 'left' }}>
                                    <p className= {selectedAItem === index ? 'h6' : 'h7'}>{item.productName}</p>
                                </div>
                                <div style={{ flex: 2, textAlign: 'center' }}>
                                    <p className='h7'>{item.userCount}명</p>
                                </div>
                                <div style={{ flex: 2, textAlign: 'center' }}>
                                    <p className='h7'>{item.dialogueCount}건</p>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );

    // Table B Component
    const TableB = ({ isSummary }) => (
        <div 
            className={`${style.RankAccordion__Table__B} ${
                isSummary ? style['RankAccordion__Table__B--summary'] : style['RankAccordion__Table__B--detail']
            }`}
        >
            <div className={`${style.RankAccordion__StepIndicator} ${style['RankAccordion__StepIndicator--both']}`}>
                <p className='h9 fc-white t-center-w100'>상품 문의 AI 분석</p>
            </div>
            {
                isTableBLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', padding: '32px' }}>
                        <img src='/img/units/loading-ani-L.gif' alt='loading' style={{ width: '300px',}} />
                    </div>
                ) : (
                    <>
                        <div className={style.RankAccordion__TableHeader}>
                            {
                                !isSummary ? (
                                    <p 
                                        className='h6 fc-prim-800'
                                        style={{
                                            display: '-webkit-box',
                                            WebkitLineClamp: 1,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis' 
                                        }}
                                    >
                                        {aTableData[selectedAItem]?.productName}
                                    </p>
                                ) : (
                                    <>
                                    <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                                        <p className='h6 fc-prim-800'>
                                            {aTableData[selectedAItem]?.productName}
                                        </p>
                                        <p className='h7 fc-gray-800'>에 대해</p>
                                    </div>
                                    <p className='h7 fc-gray-800'>고객들은 이런 걸 궁금해해요</p>
                                    </>
                                )
                            }
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {bTableData.map((item) => (
                            <div 
                                key={item.id}
                                className={selectedBItem === item.id ? style.RankAccordion__TableRow__B__selected : style.RankAccordion__TableRow__B__unselected}
                                onClick={() => handleBItemClick(item.id)}
                            >
                                {
                                    !isSummary ? (
                                    <p 
                                        className= {selectedBItem === item.id ? 'h7 fc-gray-800' : 'h7 fc-gray-500'}
                                        style={{
                                            display: '-webkit-box',
                                            WebkitLineClamp: 1,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis' 
                                        }}
                                    >
                                        {item.inquiry}
                                    </p>
                                    ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                                        <p className='h6 fc-gray-800'>
                                            {item.inquiry}
                                        </p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', justifyContent: 'space-between' }}>
                                            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }}>
                                                {/* <div className={style.RankAccordion__Badge}>
                                                    <p className='h13 fc-prim-800'>AI 제안</p>
                                                </div> */}
                                                <p className='h10 fc-gray-600'>{item.actionShort}</p>
                                            </div>
                                            <p 
                                                className='h10 fc-gray-600'
                                                style={{
                                                    textDecoration: 'underline',
                                                    width: 'fit-content',
                                                    flexShrink: '0',
                                                    textAlign: 'right',
                                                }}
                                            >대화 보기</p>
                                        </div>
                                    </div>
                                    )
                                }
                            </div>
                        ))}
                        </div>
                    </>
                )
            }
        </div>
    );

    // Table C Component
    const TableC = ({ isSummary }) => (
        <div 
            className={`${style.RankAccordion__Table__C} ${
                isSummary ? style['RankAccordion__Table__C--summary'] : style['RankAccordion__Table__C--detail']
            }`}
        >
            <div className={`${style.RankAccordion__StepIndicator} ${style['RankAccordion__StepIndicator--left']}`}>
                <p className='h9 fc-white t-center-w100'>심층 분석 및 대화 목록</p>
            </div>
            {
                isTableCLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', padding: '32px' }}>
                        <img src='/img/units/loading-ani-L.gif' alt='loading' style={{ width: '300px',}} />
                    </div>
                ) : (
                    <>
                    <div className={style.RankAccordion__TableHeader}>
                        <p className='h6 fc-gray-800'>
                            젠투의 AI 에이전트가 고객들의 문의를 분석하고 제안해요
                        </p>
                    </div>
                    <div className='spacing-12' />
                    <div style={{ padding: '0 8px' }}>
                        <p className='h7 fc-gray-600'>
                            {bTableData.find(item => item.id === selectedBItem)?.actionLong}
                        </p>
                    </div>
                    <div className={style.RankAccordion__Divider}/>
                    <div className={style.RankAccordion__TableHeader}>
                        <p className='h6 fc-prim-800'>
                            {bTableData.find(item => item.id === selectedBItem)?.inquiry}
                        </p>
                        <p className='h7 fc-gray-800'>
                            관련하여 총 {cTableData.length}건의 문의가 있었어요
                        </p>
                    </div>
                    <div className='spacing-12' />
                    <div className={style.RankAccordion__Dialogue__Wrap}>
                        <div className={style.RankAccordion__Dialogue__ListWrap} ref={dialogueListRef}>
                            <div className={style.RankAccordion__Dialogue__List}>
                                {cTableData.map((item) => (
                                    <div 
                                        key={item.id}
                                        className={selectedCItem === item.id ? style.RankAccordion__TableRow__C__selected : style.RankAccordion__TableRow__C__unselected}
                                        onClick={() => handleCItemClick(item.id)}
                                    >
                                        <p className={selectedCItem === item.id ? 'h12 fc-gray-800' : 'h12 fc-gray-500'}>
                                            {item.date}
                                        </p>
                                        <div className='spacing-4' />
                                        <p 
                                            className={selectedCItem === item.id ? 'h10 fc-gray-600' : 'h10 fc-gray-500'} 
                                            style={{
                                                display: '-webkit-box',
                                                WebkitLineClamp: 1,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis' 
                                            }}
                                        >
                                            {item.conversation[0].content}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className={style.RankAccordion__Dialogue__Board}>
                            {
                                cTableData.find(item => item.id === selectedCItem)?.conversation.map((conversation, index) => (
                                    <div 
                                        key={index} 
                                        className={conversation.role === 'user' ? style.RankAccordion__Dialogue__BubbleWrap__user : style.RankAccordion__Dialogue__BubbleWrap__assistant}
                                    >
                                        <div 
                                            className={`${conversation.role === 'user' ? style.RankAccordion__Dialogue__Bubble__user : style.RankAccordion__Dialogue__Bubble__assistant}`}
                                        >
                                            <p className='h10'>{conversation.content}</p>
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                    </>
                )
            }
        </div>
    );
    
    return (
        <div className={style.RankAccordion__Wrap}>
            <div className={style.RankAccordion__TablesWrap}>
                <TableA isSummary={currentAccordionStep === 'summary'} />
                <TableB isSummary={currentAccordionStep === 'summary'} />
                <TableC isSummary={currentAccordionStep === 'summary'} />
            </div>
        </div>
    )
}

export default RankAccordion;