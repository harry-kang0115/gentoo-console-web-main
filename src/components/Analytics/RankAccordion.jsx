import { useState, useRef, useEffect } from 'react';
import style from '../../style/insights.module.css';

const RankAccordion = () => {
    const [currentAccordionStep, setCurrentAccordionStep] = useState('summary');    // summary | detail    
    const [selectedAItem, setSelectedAItem] = useState(0); // Default selected item in A table
    const [selectedBItem, setSelectedBItem] = useState(null);
    const [selectedCItem, setSelectedCItem] = useState(0);  // Default selected dialogue in C table
    const dialogueListRef = useRef(null);
    const scrollPositionRef = useRef(0);

    // Mock data for tables
    const aTableData = [
        { id: 0, productName: '퍼기 스텐304 이유식 채망', userCount: '1,234', dialogueCount: '1,500' },
        { id: 1, productName: '퍼기 이중밀폐 이유식 보관용기', userCount: '987', dialogueCount: '1,200' },
        { id: 2, productName: '퍼기 이유식 멀티찜기 (소,대,특대)', userCount: '1,567', dialogueCount: '1,800' },
        { id: 3, productName: '퍼기 이중밀폐 이유식큐브 종합 세트 6구+4구+12구 (8P)', userCount: '432', dialogueCount: '1,000' },
    ];

    const bTableData = [
        { id: 0, inquiry: '유저들은 A 상품 구매를 고민하면서 ~~ 이런걸 많이 물어봐요.', action: '상품 상세 설명에 ~~ 부분을 추가/강조하면 어떨까요?', detail: '대화 보기' },
        { id: 1, inquiry: 'xx 기간에 비해 최근 ~~ 관련 관심도가 높아졌어요.', action: '상품 광고에 ~~ 와 관련된 문구를 사용하면 어떨까요?', detail: '대화 보기' },
        { id: 2, inquiry: '이 상품에 대한 재입고 문의가 많아요.', action: '재입고 문의가 많은 상품은 수요가 높으니, 입고량을 늘려보는 건 어떨까요?', detail: '대화 보기' },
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
            }] 
        },
        { id: 1, date: '2025-08-19', conversation: [
            {
                role: 'user',
                content: '벌써 시간이 거의 여섯 시야 시간 너무 빨리간다 더미 채우기 귀찮다 스타일 정리 귀찮다 ',
                time: '2025-08-19 10:00:00'
            }, {
                role: 'assistant',
                content: '네, ~~~~ 에는 !~~~ 에서 인증받은 !~~~@@~ 가 들어가 있어 어린이도 안심하고 사용할 수 있어요.',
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
            }] 
        },
    ];

    const handleBItemClick = (itemId) => {
        setSelectedBItem(itemId);
        setSelectedCItem(0);
        setCurrentAccordionStep('detail');
    };

    const handleAItemClick = (itemIndex) => {
        setSelectedAItem(itemIndex);
        // If we're in detail mode and A table selection changes, go back to summary
        if (currentAccordionStep === 'detail') {
            setCurrentAccordionStep('summary');
            setSelectedBItem(null);
            setSelectedCItem(0);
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

    // Table A Component
    const TableA = ({ isSimplified }) => (
        <div 
            className={style.RankAccordion__TableA}
            style={{
                '--flex-grow': currentAccordionStep === 'summary' ? '5' : '0.8'
            }}
        >
            <div className={style.RankAccordion__TableHeader}>
                <p className='h9 fc-gray-800'>상품 순위</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {aTableData.map((item, index) => (
                    <div 
                        key={item.id}
                        className={style.RankAccordion__TableRow}
                        style={{
                            background: selectedAItem === index ? '#e0e6f3' : '#ffffff',
                            padding: '12px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            border: selectedAItem === index ? '2px solid #154cca' : '1px solid #ddd'
                        }}
                        onClick={() => handleAItemClick(index)}
                    >
                        {isSimplified ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%',}}>
                                <p className='h8 fc-gray-800'>{item.id + 1}위</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '4px' }}>
                                <div style={{ flex: 1 }}>
                                    <p className='h8 fc-gray-800'>{item.id + 1}위</p>
                                </div>
                                <div style={{ flex: 5 }}>
                                    <p className='h10 fc-gray-800'>{item.productName}</p>
                                </div>
                                <div style={{ flex: 2 }}>
                                    <p className='h10 fc-gray-800'>{item.userCount}명</p>
                                </div>
                                <div style={{ flex: 2 }}>
                                    <p className='h10 fc-gray-800'>{item.dialogueCount}건</p>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );

    // Table B Component
    const TableB = ({ isSimplified }) => (
        <div 
            className={style.RankAccordion__TableB}
            style={{
                '--flex-grow': currentAccordionStep === 'summary' ? '5' : '2',
                border: currentAccordionStep === 'summary' ? '1px solid #efefef' : 'none',
                boxShadow: currentAccordionStep === 'summary' ? '0px 2px 8px 0px rgba(0, 0, 0, 0.1)' : 'none',
            }}
        >
            <div className={style.RankAccordion__TableHeader}>
                <p className='h8 fc-prim-800'>{aTableData[selectedAItem]?.productName}</p>
                <p className='h10 fc-gray-800'>
                    고객들은 이런 걸 궁금해해요
                </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {bTableData.map((item) => (
                <div 
                    key={item.id}
                    className={style.RankAccordion__TableRow}
                    style={{
                        background: selectedBItem === item.id ? '#e0e6f3' : '#fff',
                        padding: '12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        border: selectedBItem === item.id ? '2px solid #154cca' : '1px solid #ddd',
                        display: 'flex',
                        justifyContent: 'space-between'
                    }}
                    onClick={() => handleBItemClick(item.id)}
                >
                    {
                        isSimplified ? (
                        <p className='h10 fc-gray-800'>{item.inquiry}</p>
                        ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                            <p className='h9 fc-gray-800'>{item.inquiry}</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', justifyContent: 'space-between' }}>
                                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '8px' }}>
                                    <div style={{ padding: '2px 6px', borderRadius: '4px', background: '#e0e6f3', width: 'fit-content', flexShrink: '0' }}>
                                        <p className='h13 fc-prim-800'>AI 제안</p>
                                    </div>
                                    <p className='h10 fc-gray-800'>{item.action}</p>
                                </div>
                                <p 
                                    className='h13 fc-gray-600'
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
        </div>
    );

    // Table C Component
    const TableC = () => (
        <div 
            className={style.RankAccordion__TableC}
            style={{
                '--table-opacity': currentAccordionStep === 'detail' ? '1' : '0',
                '--table-transform': currentAccordionStep === 'detail' ? 'translateX(0)' : 'translateX(30px)',
                '--pointer-events': currentAccordionStep === 'detail' ? 'auto' : 'none',
                '--flex-grow': currentAccordionStep === 'detail' ? '7.2' : '0',
                minWidth: '0',
                border: currentAccordionStep === 'detail' ? '1px solid #efefef' : 'none',
                boxShadow: currentAccordionStep === 'detail' ? '0px 2px 8px 0px rgba(0, 0, 0, 0.1)' : 'none',
            }}
        >
            <div className={style.RankAccordion__TableHeader}>
                <p className='h8 fc-prim-800'>{bTableData.find(item => item.id === selectedBItem)?.inquiry}</p>
                <p className='h10 fc-gray-800'>
                    총 {cTableData.length}건의 문의가 있었어요
                </p>
            </div>
            <div className={style.RankAccordion__Dialogue__Wrap}>
                <div className={style.RankAccordion__Dialogue__ListWrap} ref={dialogueListRef}>
                    <div className={style.RankAccordion__Dialogue__List}>
                        {cTableData.map((item) => (
                            <div 
                                key={item.id}
                                className={style.RankAccordion__TableRow}
                                onClick={() => handleCItemClick(item.id)}
                                style={{
                                    background: selectedCItem === item.id ? '#e0e6f3' : '#fff',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: selectedCItem === item.id ? '2px solid #154cca' : '1px solid #e1e1e1',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    cursor: 'pointer'
                                }}
                            >
                                <p className='h14 fc-gray-800'>{item.date}</p>
                                <div className='spacing-4' />
                                <p 
                                    className='h13 fc-gray-800' 
                                    style={{
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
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
                                className={`${conversation.role === 'user' ? style.RankAccordion__Dialogue__Bubble__user : style.RankAccordion__Dialogue__Bubble__assistant}`}
                            >
                                <p className='h13'>{conversation.content}</p>
                            </div>
                        ))
                    }
                </div>
            </div>
        </div>
    );
    
    return (
        <div className={style.RankAccordion__Wrap}>
            <div style={{ 
                display: 'flex', 
                gap: '8px', 
                width: '100%',
                alignItems: 'flex-start',
                minHeight: '400px' // Ensure container doesn't collapse during transitions
            }}>
                <TableA isSimplified={currentAccordionStep === 'detail'} />
                <TableB isSimplified={currentAccordionStep === 'detail'} />
                <TableC />
            </div>
            
            {/* Debug info */}
            <div style={{ 
                marginTop: '20px', 
                padding: '10px', 
                background: '#f0f0f0', 
                borderRadius: '4px',
                fontSize: '12px',
                color: '#666'
            }}>
                Current State: {currentAccordionStep} | Selected A: {selectedAItem} | Selected B: {selectedBItem}
            </div>
        </div>
    )
}

export default RankAccordion;