import { useEffect, useState } from "react";
import { fetchChatbotInfo } from "../../apis/services/create/api";
import { TopAccodian } from "../Units/Accodian"
import { AgentCustom } from "./AgentCreate";
import { WidgetSet } from "./WidgetSet";
import { chatBotInitSettings } from "../../data/unitsData";

const DesignMode = () => {
    const partnerId = sessionStorage.getItem('ptid');
    const chatbotId = sessionStorage.getItem('cbid');
    const [initSettings, setInitSettings] = useState();
    const [isContentOpen, setIsContentOpen] = useState([true, false]);

    const updateSetting = (key, newValue) => {
        console.log('update setting', key, newValue);
        setInitSettings((prev) => ({
            ...prev,
            [key]: newValue,
        }));

        console.log('init setting @ update setting, ', initSettings);
    }

    useEffect(() => {
        fetchChatbotInfo(partnerId, chatbotId)
            .then(res => {
                console.log('res @ useeffect, ', res);
                if (!res) {
                    res = chatBotInitSettings;
                    updateSetting('profileImg', res.profileImg);
                    updateSetting('name', res.name);
                    updateSetting('colorCode', res.colorCode);
                    updateSetting('greetingMessage', res.greetingMessage);
                    updateSetting('recommendSize', res.recommendSize);
                    updateSetting('imageRatio', res.imageRatio);
                    updateSetting('exceptKeyword', res.exceptKeyword);
                    updateSetting('examples', res.examples);
                    updateSetting('position', res.position);
                } else {
                    updateSetting('profileImg', res.profileImg);
                    updateSetting('name', res.name);
                    updateSetting('colorCode', JSON.parse(res.colorCode));
                    updateSetting('greetingMessage', res.greetingMessage);
                    updateSetting('recommendSize', res.recommendSize);
                    updateSetting('imageRatio', res.imageRatio);
                    updateSetting('exceptKeyword', res.exceptKeyword);
                    updateSetting('examples', res.examples);
                    updateSetting('position', res.position);
                    console.log('init, ', initSettings);
                }
            })
    }, [])

    const chatProps = {
        initSettings: initSettings,
        updateSetting: updateSetting,
        isContentOpen: isContentOpen[0],
        setIsContentOpen: setIsContentOpen,
    }

    const widgetProps = {
        initSettings: initSettings,
        updateSetting: updateSetting,
        isContentOpen: isContentOpen[1],
        setIsContentOpen: setIsContentOpen,
    }

    return (
        <div
            style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '1044px',
                }}
            >
                <TopAccodian 
                    title={"채팅창 설정"}
                    badgeText={"Step 1"}
                    ContentComp={AgentCustom}
                    compProps={chatProps}
                />
                <div className="spacing-32" />
                <TopAccodian
                    title={"위젯 설정"}
                    badgeText={"Step 2"}
                    ContentComp={WidgetSet}
                    subText={"쇼핑몰에서 사용하실 위젯의 종류를 모두 선택해 주세요"}
                    compProps={widgetProps}
                />
            </div>
        </div>
    )
}

export default DesignMode;