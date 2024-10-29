import { useParams } from 'react-router-dom';
import agentStyle from '../../style/agent.module.css';
import unitsStyle from '../../style/units.module.css';
import chatPreviewStyle from '../../style/chatpreview.module.css';
import { TableLabel } from '../Units/Label';
import { useEffect, useState } from 'react';
import { BotList } from './BotList';
import { BotStat } from './BotStat';
import Onboarding from '../Units/Onboarding';

export const ChatPreview = () => {
    const isOnboardingDone = JSON.parse(sessionStorage.getItem('onboard'));
    console.log('isOnboardingDone', isOnboardingDone);
    const [isOnboardingEnable, setIsOnboardingEnable] = useState(isOnboardingDone); // 추후 결제 완료 state에 따라 TF 분기 필요
    if (isOnboardingDone === null) {
        sessionStorage.setItem('onboard', true)
        setIsOnboardingEnable(true)
    }
    const partnerId = sessionStorage.getItem('ptid');
    const chatbotId = sessionStorage.getItem('cbid');
    const partnerType = sessionStorage.getItem('ptt');
    const initializeState = sessionStorage.getItem('initializeState');
    // params for chatUrl build-up
    const toggleActiveStyle = chatPreviewStyle.AgentToggle__active;
    const toggleInactiveStyle = chatPreviewStyle.AgentToggle__inactive;
    const [tabStatus, setTabStatus] = useState([toggleActiveStyle, toggleInactiveStyle]);

    const handleClickToggle = (e) => {
        const selectedId = e.target.className;
        if (selectedId.includes('toggle-mobile')) {setTabStatus([toggleActiveStyle, toggleInactiveStyle])}
        else {setTabStatus([toggleInactiveStyle, toggleActiveStyle])}
    }

    // useEffect(() => {
    //     setIsOnboardingEnable(isOnboardingDone)
    // }, [isOnboardingDone])

    return (
        <>
            {
                isOnboardingEnable &&
                <Onboarding setIsOnboardingEnable={setIsOnboardingEnable} />
            }
            <div className={agentStyle.AgentList__Container} style={{height: '100%'}}>
                <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                    <div style={{width: '100%', height: 'fit-content', flex: '0 0 43px', display: 'flex', justifyContent: 'center'}}>
                        <div className={chatPreviewStyle.AgentToggle__wrap}>
                            <div 
                                className={`${tabStatus[0]} toggle-mobile`} 
                                onClick={handleClickToggle}
                            >
                                <p className='h6 toggle-mobile'>모바일</p>
                            </div>
                            <div 
                                className={`${tabStatus[1]} toggle-desktop`} 
                                onClick={handleClickToggle}
                            >
                                <p className='h6 toggle-desktop'>데스크탑</p>
                            </div>
                        </div>
                    </div>
                    <div className='spacing-32' />
                    {
                        tabStatus[0] === toggleActiveStyle?
                        <div style={{width: '100%', height: '100%', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                            <div style={{width: '390px', height: '754px', borderRadius: '20px', overflow: 'hidden', boxShadow: '0px 0px 20px 0px rgba(0, 0, 0, 0.15)'}}>
                                <iframe 
                                    style={{width: '100%', height: '100%', border: 'none'}}
                                    src={`${process.env.REACT_APP_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${partnerId}&cbid=${chatbotId}&ch=${false}&i=${initializeState > 1}`} 
                                    // src={`http://localhost:3000/chatroute/${encodeURIComponent(partnerType)}?ptid=${partnerId}&cbid=${chatbotId}&ch='mobile'`}
                                />
                            </div>
                            <div className='spacing-32' />
                        </div> :
                        <div style={{width: '100%', height: '100%', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                            <div style={{width: '100%', height: '100%', borderRadius: '20px', overflow: 'hidden', boxShadow: '0px 0px 20px 0px rgba(0, 0, 0, 0.15)'}}>
                                <iframe 
                                    style={{width: '100%', height: '100%', border: 'none'}}
                                    src={`${process.env.REACT_APP_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${partnerId}&cbid=${chatbotId}&ch=${false}&i=${initializeState > 1}`} />
                            </div>
                        </div>
                    }
                </div>
            </div>
        </>
    )
}