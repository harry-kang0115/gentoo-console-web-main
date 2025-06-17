import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAccountInfo } from '../../apis/api/auth/api';
import chatPreviewStyle from '../../style/chatpreview.module.css';
import CustomPrompt from './GuidelineContainer';
import Onboarding from '../Units/Onboarding';
import { useTranslation } from 'react-i18next';
import LightCircle from '../Units/LightCircle';

export const ChatPreview = () => {
  const { t } = useTranslation();
  const isOnboardingDone = JSON.parse(sessionStorage.getItem('onboard'));
  const [externalKey, setExternalKey] = useState('');
  const [isOnboardingEnable, setIsOnboardingEnable] = useState(isOnboardingDone); // 추후 결제 완료 state에 따라 TF 분기 필요
  const [networkLog, setNetworkLog] = useState([]);
  const navigate = useNavigate();
  const mode = sessionStorage.getItem('mode');

  if (isOnboardingDone === null) {
    sessionStorage.setItem('onboard', true);
    setIsOnboardingEnable(true);
  }
  const partnerId = sessionStorage.getItem('ptid');
  const chatbotId = sessionStorage.getItem('cbid');
  const partnerType = sessionStorage.getItem('ptt');
  const initializeState = sessionStorage.getItem('initializeState');
  const isExpired = JSON.parse(sessionStorage.getItem('isExp'));
  const isPromptVisible =
    Number(initializeState) === 1 ? false : JSON.parse(sessionStorage.getItem('cpt'));
  const isDeployed = JSON.parse(sessionStorage.getItem('isDeployed'));

  // params for chatUrl build-up
  const toggleActiveStyle = chatPreviewStyle.AgentToggle__active;
  const toggleInactiveStyle = chatPreviewStyle.AgentToggle__inactive;
  const [tabStatus, setTabStatus] = useState([toggleActiveStyle, toggleInactiveStyle]);
  const logRef = useRef(null);
  const isDev =
    window.location.hostname !== 'console.gentooai.com' &&
    window.location.hostname !== 'stage-console.gentooai.com';
  const lang = localStorage.getItem('lang') || 'ko';
  const handleClickToggle = (e) => {
    const selectedId = e.target.className;
    if (selectedId.includes('toggle-mobile')) {
      setTabStatus([toggleActiveStyle, toggleInactiveStyle]);
    } else {
      setTabStatus([toggleInactiveStyle, toggleActiveStyle]);
    }
  };

  useEffect(() => {
    window.addEventListener('message', (e) => {
      if (e.data.type === 'chatLog') {
        setNetworkLog((prev) => [...prev, e.data.chatLog]);
      }
    });
  }, []);

  useEffect(() => {
    const updateExternalKey = async () => {
      const partnerInfo = await getAccountInfo(partnerId);
      if (partnerType === 'shopify') {
        setExternalKey(partnerInfo.externalKey);
      } else {
        setExternalKey(partnerId);
      }
    };
    updateExternalKey();
  }, []);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTo({
        top: logRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [networkLog]);

  const getChatPreview = () => {
    if (isExpired) {
      return (
        <div className={chatPreviewStyle.ChatPreview__Container}>
          <div className={chatPreviewStyle.ChatPreview__Block}>
            <p className='h4 fc-gray-600'>{t('agent.chatPreview.title')}</p>
            <div className='spacing-8' />
            <p className='h8 fc-gray-600'>
              {t('agent.chatPreview.subText1')}
              <br />
              {t('agent.chatPreview.subText2')}
            </p>
            <div className='spacing-24' />
            <button
              type='button'
              className={chatPreviewStyle.ChatPreview__Block__button}
              onClick={() => navigate('/setting/plans')}
            >
              <div className={chatPreviewStyle.ChatPreview__Block__textWrap}>
                <p className='h6 fc-prim-800'>{t('agent.chatPreview.upgradeToPaid')}</p>
                <div className='spacing-8' />
                <img src='/img/units/send-prim.png' width={20} height={20} alt='send-prim' />
              </div>
            </button>
          </div>
        </div>
      );
    } // biome-ignore lint/style/noUselessElse: <explanation>
    else if (tabStatus[0] === toggleActiveStyle) {
      return (
        <div className={chatPreviewStyle.ChatPreview__Container}>
          <div className={chatPreviewStyle.ChatPreview__Block__iframeWrap__mobile}>
            <iframe
              id='chat-preview-mobile'
              title='chat-preview-mobile'
              className={chatPreviewStyle.ChatPreview__Block__iframe}
              // src={
              //   initializeState > 1
              //     ? `${import.meta.env.VITE_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${externalKey}&ch=${true}&isConsole=true&lang=${lang}` // 쇼피파이는 externalKey만 가능
              //     : `${import.meta.env.VITE_CHAT_URL}/chatroute/dummy?ptid=6718be2310310e41ab5276ef&isConsole=true&lang=${lang}`
              // }
              src={
                  `https://accio-webclient-git-gent-3585-waddle.vercel.app/chatroute/${encodeURIComponent(partnerType)}?ptid=${externalKey}&ch=${true}&isConsole=true&lang=${lang}` // 쇼피파이는 externalKey만 가능
              }
              // src={initializeState > 1 ? `${import.meta.env.VITE_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${partnerId}&ch=${true}` : `http://localhost:3000/chatroute/dummy?ptid=6718be2310310e41ab5276ef`}
            />
          </div>
          {
            // isDev &&
            // <LogMonitor logRef={logRef} networkLog={networkLog} />
          }
        </div>
      );
    }
    // biome-ignore lint/style/noUselessElse: <explanation>
    else {
      return (
        <div className={chatPreviewStyle.ChatPreview__Container}>
          <div className={chatPreviewStyle.ChatPreview__Block__iframeWrap}>
            <iframe
              id='chat-preview-desktop'
              title='chat-preview-desktop'
              className={chatPreviewStyle.ChatPreview__Block__iframe}
              src={
                initializeState > 1
                  ? `${import.meta.env.VITE_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${externalKey}&ch=${false}&isConsole=true&lang=${lang}`
                  : `${import.meta.env.VITE_CHAT_URL}/chatroute/dummy?ptid=6718be2310310e41ab5276ef&isConsole=true&lang=${lang}`
              }
            />
          </div>
        </div>
      );
    }
  };

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'row',
      }}
    >
      {isOnboardingEnable && !isDeployed && (
        <Onboarding setIsOnboardingEnable={setIsOnboardingEnable} />
      )}
      <div className={chatPreviewStyle.AgentToggle__Container}>
        {!isPromptVisible && (
          <div className={chatPreviewStyle.AgentToggle__Wrap}>
            <div className={`${tabStatus[0]} toggle-mobile`} onClick={handleClickToggle}>
              <img
                src={
                  tabStatus[0] === toggleActiveStyle
                    ? '/img/units/icon-mobile.png'
                    : '/img/units/icon-mobile-gray400.png'
                }
                width={12}
                height={12}
                alt='icon-mobile'
              />
              <div className='spacing-4' />
              <p className='h14 toggle-mobile'>{t('designMode.mobile')}</p>
            </div>
            <div className={`${tabStatus[1]} toggle-desktop`} onClick={handleClickToggle}>
              <img
                src={
                  tabStatus[1] === toggleActiveStyle
                    ? '/img/units/icon-desktop.png'
                    : '/img/units/icon-desktop-gray400.png'
                }
                width={12}
                height={12}
                alt='icon-desktop'
              />
              <div className='spacing-4' />
              <p className='h14 toggle-desktop'>{t('designMode.desktop')}</p>
            </div>
          </div>
        )}
        {getChatPreview()}
      </div>
      {isPromptVisible && <CustomPrompt />}
    </div>
  );
};
