import { useEffect, useState } from 'react';
import agentStyle from '../../style/agent.module.css';
import {
  CarouselTypeInput,
  ColorInput,
  ExamplesInput,
  GreetingInput,
  LogoInput,
  NameInput,
} from '../Units/CustomSet';
import { Preview } from '../Units/Preview';
import { useTranslation } from 'react-i18next';

export const AgentCustom = (props) => {
  const { compProps, noticeBannerProps } = props;
  const initSettings = compProps.initSettings;
  const updateSetting = compProps.updateSetting;
  const setIsContentOpen = compProps.setIsContentOpen;
  const setIsWidgetSetOpen = compProps.setIsWidgetSetOpen;
  const setClickedButton = compProps.setClickedButton;
  const setUnsavedChanges = compProps.setUnsavedChanges;
  const avatarList = compProps.avatarList;
  const selectedAvatarId = compProps.selectedAvatarId;
  const setSelectedAvatarId = compProps.setSelectedAvatarId;
  const { t } = useTranslation();
  const userAccessLevel = sessionStorage.getItem('l');
  let example = localStorage.getItem('example');
  const partnerId = sessionStorage.getItem('ptid');
  example = JSON.parse(example);
  const setIsNoticeBannerVisible = noticeBannerProps?.setIsVisible;

  const [previewState, setPreviewState] = useState('default'); // default, loading, carousel 화면

  useEffect(() => {
    console.log("compProps", compProps);
  }, [])
  
  return (
    <div className={agentStyle.AgentCustom__Container}>
      <div className={agentStyle.AgentCustom__Wrap}>
        <div className={agentStyle.AgentCustom__Left}>
          <Preview
            initSettings={initSettings}
            previewState={previewState}
            avatarList={avatarList}
            selectedAvatarId={selectedAvatarId}
          />
        </div>
        <div className='spacing-48' />
        <div className={agentStyle.AgentCustom__Right}>
          <LogoInput
            initLogo={initSettings?.profileImg}
            updateSetting={updateSetting}
            avatarList={avatarList}
            selectedAvatarId={selectedAvatarId}
            setSelectedAvatarId={setSelectedAvatarId}
            setPreviewState={setPreviewState}
          />
          <div className='spacing-24' />
          <NameInput
            initName={initSettings?.name}
            updateSetting={updateSetting}
            setPreviewState={setPreviewState}
          />
          <div className='spacing-24' />
          <ColorInput
            initColor={initSettings?.colorCode}
            updateSetting={updateSetting}
            setPreviewState={setPreviewState}
          />
          <div className='spacing-24' />
          <GreetingInput
            initGreeting={initSettings?.greetingMessage}
            updateSetting={updateSetting}
            setPreviewState={setPreviewState}
          />
          <div className='spacing-24' />
          <ExamplesInput
            initExamples={initSettings?.examples}
            updateSetting={updateSetting}
            partnerId={partnerId}
            setIsNoticeBannerVisible={setIsNoticeBannerVisible}
            setPreviewState={setPreviewState}
          />
          <div className='spacing-24' />
          <CarouselTypeInput
            initCarouselType={initSettings?.carouselType}
            updateSetting={updateSetting}
            setPreviewState={setPreviewState}
          />
          <div className='spacing-48' />
          <div className={agentStyle.AgentCustom__ButtonWrap}>
            <button
              type='button'
              className={agentStyle.AgentCustom__Button}
              onClick={() => {
                setIsContentOpen(false);
                setIsWidgetSetOpen(true);
                setClickedButton([true, false]);
              }}
            >
              <p className='h4 fc-white'>{t('general.cta.next')}</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
