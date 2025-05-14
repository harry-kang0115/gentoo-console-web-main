import anlStyle from '../../style/analytics.module.scss';
import '../../../node_modules/pikaday/css/pikaday.css';
import ivanaDialogues from '../../data/mock/ivana_dialogues.json';

const groupDialoguesByUser = (rawDialogues) => {
    const dialoguesByUser = rawDialogues.reduce((acc, dialogue) => {
        if (dialogue.role === 'assistant' && dialogue.content === null) {
            return acc;
        }

                userId: dialogue.userId,
                userMessageCount: 0,
                lastMessageTime: dialogue.createdTime,
                dialogues: []
            };
        }

        if (dialogue.role === 'user') {
            acc[dialogue.userId].userMessageCount++;
            if (dialogue.content === null) {
                dialogue.content = "*PDP 유입";
            }
        }

        acc[dialogue.userId].dialogues.push(dialogue);
        
        if (dialogue.createdTime > acc[dialogue.userId].lastMessageTime) {
            acc[dialogue.userId].lastMessageTime = dialogue.createdTime;
        }

        return acc;
    }, {});
  
    return Object.values(dialoguesByUser)
      .sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime));
};

const Analytics = () => {
    const userDialogues = groupDialoguesByUser(ivanaDialogues);
    const defaultDialogue = userDialogues[userDialogues.length - 1];

    return (
        <div className={anlStyle.Analytics__Container}>
            <section className={anlStyle.Analytics__Dialogues}>
                <p className='h6 fc-gray-600'>대화 목록</p>
                <div className='spacing-8'/>
                <div className={anlStyle.Analytics__Dialogues__List}>
                    {userDialogues.map((dialogue, index) => (
                        <div key={dialogue.userId} className={anlStyle.Analytics__Dialogues__List__Item}>
                            <p>{userDialogues.length - index}</p>
                            <p>{dialogue.userId}</p>
                            <p>마지막 대화 {dialogue.lastMessageTime}</p>
                            <p>대화 횟수 {dialogue.userMessageCount}</p>
                        </div>
                    ))}
                </div>
            </section>
            <section className={anlStyle.Analytics__DialogueContent}>
                <p className='h6 fc-gray-600'>대화 내용</p>
                <div className='spacing-8'/>
                <div className={anlStyle.Analytics__DialogueContent__List}>
                    {defaultDialogue.dialogues.map((dialogue) => (
                        <div key={dialogue.id} className={anlStyle.Analytics__DialogueContent__List__Item}>
                            {dialogue.role === 'user' ? (
                                <p className={anlStyle.Analytics__DialogueContent__List__Item__User}>{dialogue.content}</p>
                            ) : (
                                <p className={anlStyle.Analytics__DialogueContent__List__Item__Assistant}>{dialogue.content}</p>
                            )}
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}

export default Analytics