import { useState, useEffect } from 'react';
import settingStyle from '../../style/setting.module.css';
import agentStyle from '../../style/agent.module.css';
import { TopAccodian } from '../Units/Accodian';
import { InputField, CopyField } from '../Units/InputField';
import Toast from '../Units/Toast';

const General = () => {

    const [isContentOpen, setIsContentOpen] = useState([true, true]);
    const [isCopyToastVisible, setIsCopyToastVisible] = useState(false);

    useEffect(() => {
        console.log("isCopyToastVisible", isCopyToastVisible);
    }, [isCopyToastVisible])

    const defaultInfoProps = {
        isContentOpen: isContentOpen[0],
        setIsContentOpen: setIsContentOpen,
    }

    const externalKeyProps = {
        isContentOpen: isContentOpen[1],
        setIsContentOpen: setIsContentOpen,
        setIsCopyToastVisible: setIsCopyToastVisible,
    }

    return (
        <div className={settingStyle.General__Container}>
            <div className={settingStyle.General__GeneralSetting}>
                <TopAccodian 
                    title={"기본 정보"}
                    badgeText={"Step 1"}
                    ContentComp={DefaultInfo}
                    subText={"쇼핑몰의 기본 정보를 입력하고 관리할 수 있습니다"}
                    compProps={defaultInfoProps}
                />
                <div className="spacing-32" />
                <TopAccodian
                    title={"External Key"}
                    badgeText={"Step 2"}
                    ContentComp={ExternalKey}
                    subText={"SDK 연동 및 데이터 업로드를 위한 External key를 확인할 수 있습니다"}
                    compProps={externalKeyProps}
                />
            </div>
            {
                isCopyToastVisible &&
                <div className={settingStyle.Toast__Block}>
                    <Toast status={'copy'} message={'클립보드에 복사되었습니다'} isLinkable={false} isVisible={isCopyToastVisible} setIsVisible={setIsCopyToastVisible} />
                </div>
            }
        </div>
    )
}

export const DefaultInfo = () => {

    // 기본 accountinfo를 여기서 다시 get 부르거나, 미리 저장을 해 둔다
    const [inputShopUrl, setInputShopUrl] = useState('');
    const [inputCompanyName, setInputCompanyName] = useState('');
    const [inputManagerName, setInputManagerName] = useState('');
    const [inputPhoneNumber, setInputPhoneNumber] = useState('');

    return (
        <>
            <div style={{display: 'flex', flexDirection: 'column', width: '100%', padding: '0px', gap: '20px'}}>
                <div style={{display: 'flex', flexDirection: 'column', width: '100%'}}>
                    <InputField 
                        name='shop-url'
                        type='text' 
                        labelText='쇼핑몰 주소' 
                        placeholderText='쇼핑몰 주소를 입력해 주세요' 
                        storeFunc={setInputShopUrl}
                        validation={false} 
                    />
                </div>
                <div style={{display: 'flex', flexDirection: 'column', width: '100%'}}>
                    <InputField 
                        name='company-name'
                        type='text' 
                        labelText='회사명' 
                        placeholderText='회사명을 입력해 주세요' 
                        storeFunc={setInputCompanyName}
                        validation={false} 
                    />
                </div>
                <div style={{display: 'flex', flexDirection: 'column', width: '100%'}}>
                    <InputField 
                        name='manager-name'
                        type='text' 
                        labelText='담당자명' 
                        placeholderText='담당자명을 입력해 주세요' 
                        storeFunc={setInputManagerName}
                        validation={false} 
                    />
                </div>
                <div style={{display: 'flex', flexDirection: 'column', width: '100%'}}>
                    <InputField 
                        name='phone-number'
                        type='text' 
                        labelText='연락처(-제외)' 
                        placeholderText='연락처를 입력해 주세요' 
                        storeFunc={setInputPhoneNumber}
                        validation={false} 
                    />
                </div>
            </div>
            <div className={agentStyle.AgentCustom__ButtonWrap} style={{padding: '48px 0 12px 0'}}>
                <button 
                    className={agentStyle.AgentCustom__Button} 
                    onClick={() => {}}
                >
                    <p className='h4 fc-white'>저장</p>
                </button>
            </div>
        </>
    )
}

export const ExternalKey = (props) => {

    const {compProps} = props;
    const setIsCopyToastVisible = compProps.setIsCopyToastVisible;

    // external key = shopId ?
    const externalKey = sessionStorage.getItem('sid');

    const handleCopy = () => {
        navigator.clipboard.writeText(externalKey);
        setIsCopyToastVisible(true);
    }

    return (
        <>
            <div style={{display: 'flex', flexDirection: 'column', width: '100%'}}>
                <CopyField 
                    name='external-key'
                    type='text' 
                    labelText='External Key' 
                    value={externalKey}
                    handleCopy={handleCopy}
                />
            </div>
            <div className='spacing-12'/>
        </>
    )
}

export default General;