import { useState } from 'react';
import anlStyle from '../../style/analytics.module.scss';
import '../../../node_modules/pikaday/css/pikaday.css';
import ivanaDialogues from '../../data/mock/ivana_dialogues.json';
import { getFormattedDate, getFormattedDateTime } from '../../apis/api/utils';
import DateRangePicker from '../Units/DateRangePicker';
import TextInput from './TextInput';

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
            if (dialogue.content === null) {
                dialogue.content = "*PDP 유입";
            }
        }

        user.dialogues.push(dialogue);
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
    const [searchKeyword, setSearchKeyword] = useState('');
    const userDialogues = groupDialoguesByUser(ivanaDialogues, startDate, endDate);
    const filteredUserDialogues = userDialogues.filter(dialogue => {
        if (!searchKeyword) {
            return true;
        }
        return dialogue.dialogues.some(
            d => d.content.toLowerCase().includes(searchKeyword.toLowerCase())
        );
    });
    const latestDialogue = filteredUserDialogues[filteredUserDialogues.length - 1];
    const [selectedDialogue, setSelectedDialogue] = useState(latestDialogue);

    const handleSearchKeywordChange = (e) => {
        const keyword = e.target.value.trim();
        if (keyword.length >= 20) {
            setSearchKeyword(keyword.slice(0, 20));
            return;
        }
        setSearchKeyword(keyword);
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
                <div>
                    <p className='h6 fc-gray-600'>검색어 입력</p>
                    <div className='spacing-8'/>
                    <TextInput value={searchKeyword} onChange={handleSearchKeywordChange} />
                </div>
            </section>
            <div className='spacing-24'/>
            <section className={anlStyle.Analytics__Dialogues}>
                <p className='h6 fc-gray-600'>대화 목록</p>
                <div className='spacing-8'/>
                <div className={anlStyle.Analytics__Dialogues__List}>
                    {filteredUserDialogues.map((dialogue, index) => (
                        <div
                            key={dialogue.userId}
                            className={anlStyle.Analytics__Dialogues__List__Item}
                            onClick={() => setSelectedDialogue(dialogue)}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                                <p >{userDialogues.length - index}</p>
                                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', color: 'fc-gray-600' }}>
                                    <p>대화 횟수</p>
                                    <p style={{ color: 'black' }}>{dialogue.userMessageCount}회</p>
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
                    {selectedDialogue.dialogues.map((dialogue) => (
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
                                    <p className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Content}>
                                        {dialogue.content}
                                    </p>
                                    <p className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Time}>
                                        {dialogue.createdTime}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}

export default Analytics