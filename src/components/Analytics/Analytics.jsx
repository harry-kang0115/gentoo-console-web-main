import { useCallback, useEffect, useState } from 'react';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import InfiniteScroll from 'react-infinite-scroll-component';
import ReactMarkdown from 'react-markdown';
import anlStyle from '../../style/analytics.module.scss';
import '../../../node_modules/pikaday/css/pikaday.css';
import { getFormattedDate, getFormattedDateTime } from '../../apis/api/utils';
import DateRangePicker from '../Units/DateRangePicker';
import TextFilter from './TextFilter';
import { fetchDialogueDetails, fetchDialogueSummaries } from '../../apis/api/analytics/api';
import { DropdownCheckbox } from '../Units/Dropdown';

const QUERY_LIMIT = 10;

const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
};

const Analytics = () => {
    const shopId = sessionStorage.getItem('sid');
    const oneWeekAgoDate = getFormattedDate(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [startDate, setStartDate] = useState(oneWeekAgoDate);
    const [endDate, setEndDate] = useState(getFormattedDate());
    const [inputValue, setInputValue] = useState('');
    const [searchKeyword, setSearchKeyword] = useState('');
    const conversionOptions = [
        { title: '전체', value: 'all' },
        { title: '추천 상품을 클릭한 대화', value: 'onlyClickedItem' },
        { title: '상세 페이지 진입 후 대화', value: 'onlyPdpItem' }
    ];
    const [selectedConversionOptions, setSelectedConversionOptions] = useState([conversionOptions[0]]);
    const [conversionValues, setConversionValues] = useState([true, true, true]);
    const isOnlyClickedItem = selectedConversionOptions[0]?.value === 'onlyClickedItem';
    const isOnlyPdp = selectedConversionOptions[0]?.value === 'onlyPdpItem';
    const LATEST_DIALOGUE_INDEX = 0;
    const [selectedDialogueIndex, setSelectedDialogueIndex] = useState(LATEST_DIALOGUE_INDEX);

    const {
        data: dialogueSummaries,
        fetchNextPage,
        hasNextPage,
        isLoading: isDialogueSummariesLoading,
        isError: isDialogueSummariesError,
    } = useInfiniteQuery({
        queryKey: ['dialogueSummaries', startDate, endDate, searchKeyword, isOnlyClickedItem, isOnlyPdp],
        queryFn: ({ pageParam = 0 }) =>
            fetchDialogueSummaries({
                shopId,
                limit: QUERY_LIMIT,
                offset: pageParam,
                startDate,
                endDate,
                searchKeyword,
                isOnlyClickedItem,
                isOnlyPdp,
            }),
        getNextPageParam: (lastPage, allPages) => {
            const lastPageLength = lastPage.dialogues.length;
            if (!lastPageLength || lastPageLength < QUERY_LIMIT) {
                return null;
            }
            const totalLoaded = allPages.reduce((acc, page) => acc + page.dialogues.length, 0);
            return totalLoaded;
        },
        select: (data) => ({
            dialogues: data.pages.flatMap(page => page.dialogues),
            totalCount: data.pages[0]?.totalCount ?? 0,
        }),
        staleTime: 1000 * 60 * 5,
        cacheTime: 1000 * 60 * 10,
        refetchOnWindowFocus: false,
        keepPreviousData: true,
        enabled: !!startDate && !!endDate,
    });

    const dialogueList = dialogueSummaries?.dialogues;
    const totalCount = dialogueSummaries?.totalCount;
    const selectedUserId = dialogueList?.[selectedDialogueIndex]?.userId;

    const {
        data: dialogueDetails,
        isError: isDialogueDetailsError,
    } = useQuery({
        queryKey: ['dialogueDetails', selectedUserId, shopId],
        queryFn: () => fetchDialogueDetails({
            userId: selectedUserId,
            shopId,
            limit: 1000,
            offset: 0,
        }),
        select: (d) =>
            d.data.map(item => {
                const isClicked = Array.isArray(item.items) && item.items.some(i => i.clicked === 1);
                let content = item.content;
                if (item.role === 'user' && (content == null || content === '')) {
                    content = '@pdp';
                }
                return { ...item, isClicked, content };
            }),
        staleTime: 1000 * 60 * 5,
        cacheTime: 1000 * 60 * 10,
        refetchOnWindowFocus: false,
        keepPreviousData: true,
        enabled: !!selectedUserId,
    });

    const debouncedSetSearchKeyword = useCallback(
        debounce((val) => {
            setSearchKeyword(val);
            setSelectedDialogueIndex(LATEST_DIALOGUE_INDEX);
        }, 300),
        []
    );

    useEffect(() => {
        debouncedSetSearchKeyword(inputValue);
    }, [inputValue, debouncedSetSearchKeyword]);

    useEffect(() => {
        setSelectedDialogueIndex(LATEST_DIALOGUE_INDEX);
    }, [conversionValues]);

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
    }

    if (isDialogueSummariesError || isDialogueDetailsError) {
        return (
            <div
                style={{ textAlign: 'center', color: 'fc-gray-100', marginTop: '100px' }}
            >
                오류가 발생했습니다. 잠시후 다시 시도해주세요.
            </div>
        );
    }

    return (
        <div className={anlStyle.Analytics__Container}>
            <section className={anlStyle.Analytics__ControlPanel}>
                <div>
                    <p className='h6 fc-gray-600'>날짜 설정</p>
                    <div className='spacing-8'/>
                    <DateRangePicker
                        startDate={startDate}
                        endDate={endDate}
                        setStartDate={setStartDate}
                        setEndDate={setEndDate}
                    />
                </div>
                <div className={anlStyle.Analytics__Conversion}>
                    <p className='h6 fc-gray-600'>대화 필터</p>
                    <div className='spacing-8' />
                    <DropdownCheckbox
                        options={conversionOptions} 
                        optionValues={conversionValues} 
                        setOptionValues={setConversionValues}
                        selectedChannels={selectedConversionOptions} 
                        setSelectedChannels={setSelectedConversionOptions} 
                    />
                </div>
                <div style={{ width: '30%' }}>
                    <p className='h6 fc-gray-600'>검색어 입력</p>
                    <div className='spacing-8'/>
                    <div style={{ position: 'relative', alignItems: 'center' }}>
                        <TextFilter value={inputValue} onChange={handleInputChange} style={{ width: '100%' }} />
                        <img src='/img/units/magnifying-glass.png' width={18} height={18} style={{ position: 'absolute', right: '48px', top: '12px' }}/>
                    </div>
                </div>
            </section>
            <div className='spacing-32'/>
            <div className={anlStyle.Analytics__Dialogues__Container}>
                <section className={anlStyle.Analytics__Dialogues}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <p className='h6 fc-gray-600'>대화 목록</p>
                        <p className='fc-gray-600'>총 {totalCount}개</p>
                    </div>
                    <div className='spacing-16'/>
                    <InfiniteScroll
                        dataLength={dialogueList?.length ?? 0}
                        next={fetchNextPage}
                        hasMore={hasNextPage ?? false}
                        loader={isDialogueSummariesLoading && <div style={{ textAlign: 'center', color: 'fc-gray-100', marginTop: '10px' }}>Loading...</div>}
                        scrollableTarget='dialogueList'
                    >
                        <div className={anlStyle.Analytics__Dialogues__List} id='dialogueList'>
                            {dialogueList?.length === 0 && (
                                <p className='fc-gray-600'>조건에 맞는 대화 목록이 없습니다.</p>
                            )}
                            {dialogueList?.map((dialogue, index) => {
                                const firstDialogue = dialogue.firstDialogueContext;
                                return (
                                    <div
                                        key={dialogue.userId}
                                        className={anlStyle.Analytics__Dialogues__List__Item}
                                        style={index === selectedDialogueIndex ? { background: '#e8edf8', border: '2px solid #154cca' } : {}}
                                        onClick={() => handleDialogueClick(index)}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                                            <img src='/img/units/analysis-dialogue.png' width={18} height={18} />
                                            <p style={{ fontWeight: 'light', fontSize: '14px' }}>#{index + 1}</p>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', fontWeight: 'bold', fontSize: '16px' }}>
                                            <p>{firstDialogue.content === ""
                                                ? "-" 
                                                : firstDialogue.content.length > 15 
                                                    ? firstDialogue.content.slice(0, 15) + "..."
                                                    : firstDialogue.content}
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
                                            fontSize: '14px'
                                        }}
                                    >
                                        <p>마지막 대화 {getFormattedDateTime(dialogue.lastDialogueTime)}</p>
                                        <p>대화 유저 아이디 {dialogue.userId.length > 15 ? dialogue.userId.slice(0, 15) + "..." : dialogue.userId}</p>
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    </InfiniteScroll>
                </section>
                <section className={anlStyle.Analytics__DialogueContent}>
                    <p className='h6 fc-gray-600'>대화 내용</p>
                    <div className='spacing-16'/>
                    <div className={anlStyle.Analytics__DialogueContent__List}>
                        {dialogueDetails?.map((dialogue) => (
                            <div key={dialogue.id} className={anlStyle.Analytics__DialogueContent__List__Item}>
                                {dialogue.role === 'user' ? (
                                    <div className={anlStyle.Analytics__DialogueContent__List__Item__User}>
                                        {dialogue.content.includes('@pdp') ? (
                                            <p style={{ margin: '5px', fontStyle: 'italic', fontSize: '14px' }}>상품 상세 페이지로 진입했습니다.</p>
                                        ) : (
                                            <p className={anlStyle.Analytics__DialogueContent__List__Item__User__Content}>
                                            {dialogue.content}
                                            </p>
                                        )}
                                        <p className={anlStyle.Analytics__DialogueContent__List__Item__User__Time}>
                                            {getFormattedDateTime(dialogue.createdTimeUtc)}
                                        </p>
                                    </div>
                                ) : (
                                    <div className={anlStyle.Analytics__DialogueContent__List__Item__Assistant}>
                                        {dialogue.content === '' ? (
                                            <p style={{ margin: '5px', fontStyle: 'italic', fontSize: '14px' }}>응답이 생성되지 않았습니다.</p>
                                        ) : (
                                            <div
                                                className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Content}
                                                style={{ padding: '8px', borderRadius: '4px' }}
                                            >
                                                <ReactMarkdown>{dialogue.content}</ReactMarkdown>
                                            </div>
                                        )}
                                        <p className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Time}>
                                            {getFormattedDateTime(dialogue.createdTimeUtc)}
                                        </p>
                                        {/* {dialogue.isClicked && (
                                            <div
                                                style={{
                                                    marginTop: '8px',
                                                    paddingLeft: '10px',
                                                    borderLeft: '3px solid rgb(21, 76, 202)',
                                                    fontSize: '14px',
                                                }}
                                        >
                                            <p style={{ fontWeight: 'bold', color: 'rgb(21, 76, 202)' }}>클릭된 상품</p>
                                            <ul style={{ listStyleType: 'disc', paddingLeft: '20px', margin: '4px 0' }}>
                                                {dialogue?.items?.map((item) => (
                                                    <li style={{ marginBottom: '4px' }} key={item.id}>{item.name}</li>
                                                ))}
                                            </ul>
                                            </div>
                                        )} */}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    )
}

export default Analytics