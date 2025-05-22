import React, { useEffect, useState } from 'react';
import agentStyle from '../../style/agent.module.css';
import unitsStyle from '../../style/units.module.css';
import { updateExperimentInfo } from '../../apis/services/create/api';
import expStyle from '../../style/experiment.module.css';
import { DefaultButton } from '../Units/Button';
import { useNavigate } from 'react-router-dom';

export const BetaFeatures = (props) => {
    const navigate = useNavigate();
    const {
        setIsContentOpen,
        userAccessLevel,
        initializeState,
        initExpSettings,
        updateExpSetting,
        setIsToastVisible,
        setUnsavedChanges
    } = props.compProps;
    const partnerId = sessionStorage.getItem('ptid');
    const chatbotId = sessionStorage.getItem('cbid');
    const [tempExpSettings, setTempExpSettings] = useState(initExpSettings);    // 저장 버튼을 누르면 update
    const dataTrainingState = (Number(userAccessLevel) === 0) && (Number(initializeState) === 1);

    const handleSwitchClick = (key) => {
        const newExpSettings = { ...tempExpSettings, [key]: { ...tempExpSettings[key], activated: !tempExpSettings[key].activated } };
        setTempExpSettings(newExpSettings);
        setUnsavedChanges(true);
    }

    const handleSaveButtonClick = () => {
        updateExperimentInfo(partnerId, chatbotId, tempExpSettings)
            .then(res => {
                updateExpSetting('detailedResponse', tempExpSettings.detailedResponse);
                updateExpSetting('customPrompt', tempExpSettings.customPrompt);
                updateExpSetting('warningMessage', tempExpSettings.warningMessage);
                updateExpSetting('askQuestion', tempExpSettings.askQuestion);
                setIsToastVisible(true);
                setUnsavedChanges(false);
                sessionStorage.setItem('cpt', tempExpSettings.customPrompt.activated);
            })
    }

    useEffect(() => {
        setTempExpSettings(initExpSettings);
        if (initExpSettings) {
            sessionStorage.setItem('cpt', initExpSettings.customPrompt.activated);
        }
    }, [initExpSettings]);

    return (
        <>
            <div className={expStyle.BetaFeatures__Container}>
                {/* 커스텀 프롬프트*/}
                <div className={expStyle.BetaFeatures__Wrap}>
                    <div className={expStyle.BetaFeatures__TextWrap}>
                        <p className='h6 fc-gray-600'>{tempExpSettings?.customPrompt?.title}</p>
                        <div className='spacing-12'/>
                        <p className='h10 fc-gray-500'>{tempExpSettings?.customPrompt?.description}</p>
                        {
                            tempExpSettings?.customPrompt?.activated &&
                            <>
                                <div className='spacing-12'/>
                                <div 
                                    style={{display: 'flex', cursor: 'pointer'}}
                                    onClick={() => {navigate('/home')}}
                                >
                                    <p className='h6 fc-prim-800'>커스텀 프롬프트 설정</p>
                                    <div className='spacing-4'/>
                                    <img src='/img/units/export-icon-p800.png' width={20} height={20}/>
                                </div>
                            </>
                        }
                    </div>
                    <img 
                        src={dataTrainingState ? '/img/units/switch-disabled-off.png' : (tempExpSettings?.customPrompt?.activated ? '/img/units/switch-active-on.png' : '/img/units/switch-active-off.png')} 
                        className={dataTrainingState ? expStyle.BetaFeatures__SwitchImg__disabled : expStyle.BetaFeatures__SwitchImg__active}
                        onClick={() => {
                            if (dataTrainingState) return;
                            handleSwitchClick('customPrompt')
                        }}
                        alt=''
                    />
                </div>
                <div className={unitsStyle.Divider} />
                <div className={expStyle.BetaFeatures__Wrap}>
                    <div className={expStyle.BetaFeatures__TextWrap}>
                        <p className='h6 fc-gray-600'>{tempExpSettings?.detailedResponse?.title}</p>
                        <div className='spacing-12'/>
                        <p className='h10 fc-gray-500'>{tempExpSettings?.detailedResponse?.description}</p>
                    </div>
                    <img 
                        src={dataTrainingState ? '/img/units/switch-disabled-off.png' : (tempExpSettings?.detailedResponse?.activated ? '/img/units/switch-active-on.png' : '/img/units/switch-active-off.png')} 
                        className={dataTrainingState ? expStyle.BetaFeatures__SwitchImg__disabled : expStyle.BetaFeatures__SwitchImg__active}
                        onClick={() => {
                            if (dataTrainingState) return;
                            handleSwitchClick('detailedResponse')
                        }}
                        alt=''
                    />
                </div>
                <div className={unitsStyle.Divider} />
                <div className={expStyle.BetaFeatures__Wrap}>
                    <div className={expStyle.BetaFeatures__TextWrap}>
                        <p className='h6 fc-gray-600'>{tempExpSettings?.warningMessage?.title}</p>
                        <div className='spacing-12'/>
                        <p className='h10 fc-gray-500'>{tempExpSettings?.warningMessage?.description}</p>
                    </div>
                    <img 
                        src={dataTrainingState ? '/img/units/switch-disabled-off.png' : (tempExpSettings?.warningMessage?.activated ? '/img/units/switch-active-on.png' : '/img/units/switch-active-off.png')} 
                        className={dataTrainingState ? expStyle.BetaFeatures__SwitchImg__disabled : expStyle.BetaFeatures__SwitchImg__active}
                        onClick={() => {
                            if (dataTrainingState) return;
                            handleSwitchClick('warningMessage')
                        }}
                        alt=''
                    />
                </div>
                <div className={unitsStyle.Divider} />
                <div className={expStyle.BetaFeatures__Wrap}>
                    <div className={expStyle.BetaFeatures__TextWrap}>
                        <p className='h6 fc-gray-600'>{tempExpSettings?.askQuestion?.title}</p>
                        <div className='spacing-12'/>
                        <p className='h10 fc-gray-500'>{tempExpSettings?.askQuestion?.description}</p>
                    </div>
                    <img 
                        src={
                            dataTrainingState
                            ? '/img/units/switch-disabled-off.png'
                            : (tempExpSettings?.askQuestion?.activated
                                ? '/img/units/switch-active-on.png'
                                : '/img/units/switch-active-off.png'
                            )} 
                        className={
                            dataTrainingState
                            ? expStyle.BetaFeatures__SwitchImg__disabled
                            : expStyle.BetaFeatures__SwitchImg__active
                        }
                        onClick={() => {
                            if (dataTrainingState) return;
                            handleSwitchClick('askQuestion')
                        }}
                        alt=''
                    />
                </div>
            </div>
            <div className={agentStyle.AgentCustom__ButtonWrap__betaFeatures}>
                <button 
                    className={dataTrainingState ? agentStyle.AgentCustom__Button__Inactive : agentStyle.AgentCustom__Button} 
                    onClick={() => {
                        if (dataTrainingState) return;
                        handleSaveButtonClick();
                        setIsContentOpen(false);
                    }}
                >
                    <p className={dataTrainingState ? 'h4 fc-gray-500' : 'h4 fc-white'}>저장</p>
                </button>
            </div>
        </>
    );
};