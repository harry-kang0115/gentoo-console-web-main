import { useState } from 'react';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import InfiniteScroll from 'react-infinite-scroll-component';
import anlStyle from '../../style/analytics.module.scss';
import '../../../node_modules/pikaday/css/pikaday.css';
import ivanaDialogues from '../../data/mock/ivana_dialogues.json';
import { getFormattedDate, getFormattedDateTime } from '../../apis/api/utils';
import DateRangePicker from '../Units/DateRangePicker';
import TextFilter from './TextFilter';
import { fetchDialogueDetails, fetchDialogueSummaries } from '../../apis/api/analytics/api';

const QUERY_LIMIT = 10;

const Analytics = () => {
    const shopId = sessionStorage.getItem('sid');
    const oneWeekAgoDate = getFormattedDate(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [startDate, setStartDate] = useState(oneWeekAgoDate);
    const [endDate, setEndDate] = useState(getFormattedDate());
    const [dialogueFilter, setDialogueFilter] = useState({
        searchKeyword: '',
        onlyClickedItem: false,
        onlyCartItem: false,
    });
    const latestDialogueIndex = 0;
    const [selectedDialogueIndex, setSelectedDialogueIndex] = useState(latestDialogueIndex);
    const {
        data: dialogueSummaries,
        fetchNextPage,
        hasNextPage,
        isLoading: isDialogueSummariesLoading,
        isError: isDialogueSummariesError,
    } = useInfiniteQuery({
        queryKey: ['dialogueSummaries', startDate, endDate, dialogueFilter],
        queryFn: ({ pageParam = 0 }) =>
            fetchDialogueSummaries({
                shopId,
                limit: QUERY_LIMIT,
                offset: pageParam,
                startDate,
                endDate,
                searchKeyword: dialogueFilter.searchKeyword,
                onlyClickedItem: dialogueFilter.onlyClickedItem,
                onlyCartItem: dialogueFilter.onlyCartItem,
            }),
        getNextPageParam: (lastPage, allPages) => {
            if (!lastPage.length || lastPage.length < QUERY_LIMIT) {
                return null;
            }
            return allPages[0].length;
        },
        select: (data) => data.pages.flat(),
        staleTime: 1000 * 60 * 5,
        cacheTime: 1000 * 60 * 10,
        refetchOnWindowFocus: false,
        keepPreviousData: true,
        enabled: !!startDate && !!endDate,
    });
    const selectedUserId = dialogueSummaries?.[selectedDialogueIndex]?.userId;
    const { data: dialogueDetails, isLoading: isDialogueDetailsLoading, isError: isDialogueDetailsError } = useQuery({
        queryKey: ['dialogueDetails', selectedUserId, shopId],
        queryFn: () => fetchDialogueDetails({
            userId: selectedUserId,
            shopId,
            limit: 100,
            offset: 0,
        }),
        select: (d) =>
            d.data.map(item => {
              if (item.role === 'user' && item.content == '') {
                return { ...item, content: '@pdp' };
              }
              return item;
            }),        
        staleTime: 1000 * 60 * 5,
        cacheTime: 1000 * 60 * 10,
        refetchOnWindowFocus: false,
        keepPreviousData: true,
        enabled: !!selectedUserId,
    });

    const handleDialogueClick = (index) => {
        if (!index) {
            setSelectedDialogueIndex(latestDialogueIndex);
            return;
        }
        setSelectedDialogueIndex(index);
    }

    const handleSearchKeywordChange = (e) => {
        const keyword = e.target.value.trim();
        if (keyword.length >= 15) {
            setDialogueFilter(prev => ({ ...prev, searchKeyword: keyword.slice(0, 15) }));
            return;
        }
        setDialogueFilter(prev => ({ ...prev, searchKeyword: keyword }));
    }
    const handleOnlyClickedItemChange = () => {
        setDialogueFilter(prev => ({ ...prev, onlyClickedItem: !prev.onlyClickedItem }));
    }

    return (
        <div className={anlStyle.Analytics__Container}>
            <section className={anlStyle.Analytics__ControlPanel}>
                <div style={{ width: '30%' }}>
                    <p className='h6 fc-gray-600'>날짜 설정</p>
                    <div className='spacing-8'/>
                    <DateRangePicker
                        startDate={startDate}
                        endDate={endDate}
                        setStartDate={setStartDate}
                        setEndDate={setEndDate}
                    />
                </div>
                <div style={{ width: '30%' }}>
                    <p className='h6 fc-gray-600'>검색어 입력</p>
                    <div className='spacing-8'/>
                    <TextFilter value={dialogueFilter.searchKeyword} onChange={handleSearchKeywordChange} />
                </div>
                <div style={{ width: '30%' }}>
                    <p className='h6 fc-gray-600'>사용자가 반응한 대화</p>
                    <div className='spacing-8'/>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <input
                            id='onlyClickedItem'
                            type="checkbox"
                            checked={!!dialogueFilter.onlyClickedItem}
                            onChange={handleOnlyClickedItemChange}
                            style={{ width: 18, height: 18, accentColor: '#154cca', cursor: 'pointer' }}
                        />
                        <label htmlFor='onlyClickedItem' style={{ width: '100%', height: '100%', cursor: 'pointer' }}>
                            <p>메시지 클릭한 대화</p>
                        </label>
                    </div>
                </div>
            </section>
            <div className='spacing-24'/>
            <div className={anlStyle.Analytics__Dialogues__Container}>
                <section className={anlStyle.Analytics__Dialogues}>
                    <p className='h6 fc-gray-600'>대화 목록</p>
                    <div className='spacing-8'/>
                    <InfiniteScroll
                        dataLength={dialogueSummaries?.length ?? 0}
                        next={fetchNextPage}
                        hasMore={hasNextPage ?? false}
                        loader={isDialogueSummariesLoading && <div style={{ textAlign: 'center', color: 'fc-gray-100', marginTop: '10px' }}>Loading...</div>}
                        scrollableTarget='dialogueList'
                    >
                            <div className={anlStyle.Analytics__Dialogues__List} id='dialogueList'>
                                {dialogueSummaries?.map((dialogue, index) => (
                                    <div
                                        key={dialogue.userId}
                                        className={anlStyle.Analytics__Dialogues__List__Item}
                                        style={index === selectedDialogueIndex ? { background: '#e8edf8', border: '2px solid #154cca' } : {}}
                                        onClick={() => handleDialogueClick(index)}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                                        <img src='/img/units/analysis-dialogue.png' width={18} height={18} />
                                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                                            <p className='fc-gray-600'>대화 수</p>
                                            <p>{dialogue.totalDialogueCount}</p>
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
                                        <p>대화 유저 {dialogue.userId}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </InfiniteScroll>
                </section>
                <section className={anlStyle.Analytics__DialogueContent}>
                    <p className='h6 fc-gray-600'>대화 내용</p>
                    <div className='spacing-8'/>
                    <div className={anlStyle.Analytics__DialogueContent__List}>
                        {dialogueDetails?.map((dialogue) => (
                            <div key={dialogue.id} className={anlStyle.Analytics__DialogueContent__List__Item}>
                                {dialogue.role === 'user' ? (
                                    <div className={anlStyle.Analytics__DialogueContent__List__Item__User}>
                                        {dialogue.content.includes('@pdp') ? (
                                            <p style={{ margin: '5px', fontStyle: 'italic' }}>상품 상세 페이지로 진입했습니다.</p>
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
                                            <p style={{ margin: '5px', fontStyle: 'italic' }}>응답이 생성되지 않았습니다.</p>
                                        ) : (
                                            <p
                                                className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Content}
                                                style={dialogue.isClicked ? { border: '3px solid rgb(21, 76, 202)', padding: '8px', borderRadius: '4px' } : { padding: '8px', borderRadius: '4px' }}
                                            >
                                                {dialogue.content}
                                            </p>
                                        )}
                                        <p className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Time}>
                                            {getFormattedDateTime(dialogue.createdTimeUtc)}
                                        </p>
                                        {dialogue.isClicked && (
                                            <div style={{ marginTop: '8px', paddingLeft: '10px', borderLeft: '3px solid rgb(21, 76, 202)', fontSize: '14px' }}>
                                                <p style={{ fontWeight: 'bold', color: 'rgb(21, 76, 202)' }}>클릭된 상품</p>
                                                <ul style={{ listStyleType: 'disc', paddingLeft: '20px', margin: '4px 0' }}>
                                                    {dialogue.clicked.reduce((acc, clickStatus, index) => {
                                                        if (clickStatus === '1' && dialogue.name[index]) {
                                                            acc.push(
                                                                <li key={`${dialogue.id}-clicked-${index}`} style={{ marginBottom: '4px' }}>
                                                                    {dialogue.name[index]}
                                                                </li>
                                                            );
                                                        }
                                                        return acc;
                                                    }, [])}
                                                </ul>
                                            </div>
                                        )}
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