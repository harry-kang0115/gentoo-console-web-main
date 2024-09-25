import { useParams } from 'react-router-dom';
import agentStyle from '../../style/agent.module.css';
import unitsStyle from '../../style/units.module.css';
import { TableLabel } from '../Units/Label';
import { useState } from 'react';
import { BotList } from './BotList';
import { BotStat } from './BotStat';

export const ChatPreview = () => {
    const email = useParams().email;
    const [isTabSelected, setIsTabSelected] = useState(0);

    return (
        <>
            <div className={agentStyle.AgentList__Container}>
                <div style={{width: '100%', height: '86vh', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <iframe 
                        style={{width: '400px', height: '100%', border: 'none'}}
                        src={`${process.env.REACT_APP_CHAT_URL}/dlst/${encodeURIComponent(email)}`} />
                </div>
            </div>
        </>
    )
}