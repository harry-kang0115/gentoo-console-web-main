import { useState } from 'react';
import agentStyle from '../../style/agent.module.css';
import { CarouselDirInput, ColorInput, ExceptKeyword, GreetingInput, LogoInput, NameInput, RecommendSizeInput } from '../Units/CustomSet';
import { FileDownload, FileUpload } from "../Units/FileTransfer"
import { Preview } from '../Units/Preview';
import { useNavigate } from 'react-router-dom';

export const AgentCreate = () => {
    return (
        <div className={agentStyle.AgentCreate__Container}>
            <div className={agentStyle.AgentCreate__Wrap}>
                <p className='h2 fc-gray-800'>젠투 에이전트 생성</p>
                <div className='spacing-24' />
                <p className='h7 fc-gray-800'>
                    젠투 에이전트 생성을 위해 템플릿을 다운받고,
                    <br/>데이터를 입력한 뒤 파일을 업로드 해주세요.
                </p>
                <div className='spacing-32' />
                <div className={agentStyle.AgentCreate__Top}>
                    <FileDownload />
                </div>
                <div className='spacing-16' />
                <div className={agentStyle.AgentCreate__Bottom}>
                    <FileUpload acceptable='.xlsx' />
                </div>
            </div>
        </div>
    )
}

export const AgentCustom = () => {
    const navigate = useNavigate();
    const [initSettings, setInitSettings] = useState({
        logoInput: '/img/units/gentoo-symbol.png',
        nameInput: '젠투',
        colorInput: [
            {
                hex: '#154cca',
                rgb: {
                    r: 21,
                    g: 76,
                    b: 202,
                    a: 1,
                },
                red: 21,
                green: 76,
                blue: 202,
                alpha: 1,
            },
            {
                hex: '#bbc8e5',
                rgb: {
                    r: 187,
                    g: 200,
                    b: 229,
                    a: 1,
                },
                red: 187,
                green: 200,
                blue: 229,
                alpha: 1,
            },
            {
                hex: '#e0e6f3',
                rgb: {
                    r: 224,
                    g: 230,
                    b: 243,
                    a: 1,
                },
                red: 224,
                green: 230,
                blue: 243,
                alpha: 1,
            }
        ],
        greetingInput: '안녕하세요 🧐 어떤 상품을 찾아드릴까요? 젠투가 추천해드릴게요.',
        recommendSizeInput: 'multi',
        carouselDirInput: 'carousel-vertical',
        exceptKeyword: [],
    });

    const updateSetting = (key, newValue) => {
        setInitSettings((prev) => ({
            ...initSettings,
            [key]: newValue,
        }));
    }

    const sendQuery = () => {
        const query = JSON.stringify(initSettings);
        window.location.href = `https://dev-demo.gentooai.com/register?customset=${query}`;
        //TODO: chatbot query params parsing
    }

    return (
        <div className={agentStyle.AgentCustom__Container}>
            <p className='h4 fc-gray-700'>젠투 에이전트 설정</p>
            <div className='spacing-32' />
            <div className={agentStyle.AgentCustom__Wrap}>
                <div className={agentStyle.AgentCustom__Left}>
                    <Preview initSettings={initSettings}/>
                </div>
                <div className={agentStyle.AgentCustom__Right}>
                    <LogoInput />
                    <div className='spacing-32' />
                    <NameInput initName={initSettings.nameInput} updateSetting={updateSetting} />
                    <div className='spacing-32' />
                    <ColorInput initColor={initSettings.colorInput} updateSetting={updateSetting}/>
                    <div className='spacing-32' />
                    <GreetingInput initGreeting={initSettings.greetingInput} updateSetting={updateSetting}/>
                    <div className='spacing-32' />
                    <RecommendSizeInput initRecommendSize={initSettings.recommendSizeInput} updateSetting={updateSetting} />
                    <div className='spacing-32' />
                    <CarouselDirInput initCarouselDirInput={initSettings.carouselDirInput} updateSetting={updateSetting} />
                    <div className='spacing-32' />
                    <hr className={agentStyle.AgentCustom__Hr} />
                    <div className='spacing-32' />
                    <ExceptKeyword />
                    <button onClick={() => sendQuery()}>생성</button>
                </div>
            </div>
        </div>
    )
}