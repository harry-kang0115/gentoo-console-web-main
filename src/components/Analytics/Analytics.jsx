import { useState } from 'react';
import anlStyle from '../../style/analytics.module.scss';
import '../../../node_modules/pikaday/css/pikaday.css';
import ivanaDialogues from '../../data/mock/ivana_dialogues.json';
import { getFormattedDate, getFormattedDateTime } from '../../apis/api/utils';
import DateRangePicker from '../Units/DateRangePicker';
import TextFilter from './TextFilter';

const groupDialoguesByUser = (rawDialogues, startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const dialoguesByUser = rawDialogues.reduce((acc, dialogue) => {
        const createdDate = new Date(dialogue.createdTime);
        const hasNoAssistantContent = dialogue.role === 'assistant' && dialogue.content === null;
        const isDateInRange = createdDate >= start && createdDate <= end;

        if (hasNoAssistantContent || !isDateInRange) {
            return acc;
        }

        let isClicked = false;
        if (dialogue.role === 'assistant') {
            isClicked = Array.isArray(dialogue.clicked) && dialogue.clicked.includes('1');
        }
        const analyzedDialogue = { ...dialogue, isClicked };

        let user = acc[dialogue.userId];
        if (!user) {
            user = acc[dialogue.userId] = {
                userId: dialogue.userId,
                userMessageCount: 0,
                lastMessageTime: dialogue.createdTime,
                dialogues: []
            };
        }
        if (dialogue.role === 'user') {
            user.userMessageCount++;
            if (analyzedDialogue.content === null) {
                analyzedDialogue.content = "*PDP 유입";
            }
        }

        user.dialogues.push(analyzedDialogue);
        if (dialogue.createdTime > user.lastMessageTime) {
            user.lastMessageTime = dialogue.createdTime;
        }

        return acc;
    }, {});

    Object.values(dialoguesByUser).forEach(user => {
        user.dialogues.sort((a, b) => {
            if (a.createdTime !== b.createdTime) {
                return new Date(a.createdTime) - new Date(b.createdTime);
            }
            if (a.role === b.role) {
                return 0;
            }
            return a.role === 'user' ? -1 : 1;
        });
    });

    return Object.values(dialoguesByUser)
        .sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime));
};

const Analytics = () => {
    const oneWeekAgoDate = getFormattedDate(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [startDate, setStartDate] = useState(oneWeekAgoDate);
    const [endDate, setEndDate] = useState(getFormattedDate());
    const [dialogueFilter, setDialogueFilter] = useState({
        searchKeyword: '',
        onlyClickedItem: false,
        onlyCartItem: false,
    });
    const userDialogues = groupDialoguesByUser(ivanaDialogues, startDate, endDate);
    const filteredUserDialogues = userDialogues.filter(user => {
        const hasKeyword = !dialogueFilter.searchKeyword ||
          user.dialogues.some(d =>
            d.content && d.content.toLowerCase().includes(dialogueFilter.searchKeyword.toLowerCase())
          );
      
          const hasClicked = !dialogueFilter.onlyClickedItem ||
            user.dialogues.some(d => {
                if (d.role === 'assistant') {
                    return Array.isArray(d.clicked) && d.clicked.includes('1');
                }
                return false;
            });
      
        return hasKeyword && hasClicked;
      });
    const latestDialogueIndex = 0;
    const [selectedDialogueIndex, setSelectedDialogueIndex] = useState(latestDialogueIndex);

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
                    <div className={anlStyle.Analytics__Dialogues__List}>
                        {filteredUserDialogues?.map((dialogue, index) => (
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
                                        <p>{dialogue.userMessageCount}</p>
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
                                    <p>마지막 대화 {getFormattedDateTime(dialogue.lastMessageTime)}</p>
                                    <p>대화 유저 {dialogue.userId}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
                <section className={anlStyle.Analytics__DialogueContent}>
                    <p className='h6 fc-gray-600'>대화 내용</p>
                    <div className='spacing-8'/>
                    <div className={anlStyle.Analytics__DialogueContent__List}>
                        {filteredUserDialogues[selectedDialogueIndex]?.dialogues.map((dialogue) => (
                            <div key={dialogue.id} className={anlStyle.Analytics__DialogueContent__List__Item}>
                                {dialogue.role === 'user' ? (
                                    <div className={anlStyle.Analytics__DialogueContent__List__Item__User}>
                                        <p className={anlStyle.Analytics__DialogueContent__List__Item__User__Content}>
                                            {dialogue.content}
                                        </p>
                                        <p className={anlStyle.Analytics__DialogueContent__List__Item__User__Time}>
                                            {dialogue.createdTime}
                                        </p>
                                    </div>
                                ) : (
                                    <div className={anlStyle.Analytics__DialogueContent__List__Item__Assistant}>
                                        <p
                                            className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Content}
                                            style={dialogue.isClicked ? { border: '3px solid rgb(21, 76, 202)', padding: '8px', borderRadius: '4px' } : { padding: '8px', borderRadius: '4px' }}
                                        >
                                            {dialogue.content}
                                        </p>
                                        <p className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Time}>
                                            {dialogue.createdTime}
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