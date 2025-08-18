import { LogoInput, NameInput, ColorInput, GreetingInput, ExamplesInput, CarouselTypeInput } from "@/features/designMode/components/AgentCustomSet";
import { AgentCustomPreview } from "@/features/designMode/components/AgentCustomPreview";
import type { 
  PreviewState, 
  UpdateSettingFn, 
  PreviewStateFn,
  Avatar,
  ChatbotInitSettings
} from "@/features/designMode/types/designMode.types";
import type { ChatbotTrainStatus } from "@/shared/types/shared.types";
import style from "@/features/designMode/styles/agentCustom.module.scss";
import { useEffect } from "react";

export const AgentCustom = ({
    partnerId,
    partnerType,
    initSettings,
    updateSetting,
    isContentOpen,
    setIsContentOpen,
    setIsFloatingCustomOpen,
    setClickedButton,
    setUnsavedChanges,
    avatarList,
    selectedAvatarId,
    setSelectedAvatarId,
    previewState,
    setPreviewState,
    setIsNoticeBannerVisible,
    chatbotTrainStatus,
    generateStartExample,
    t,
    ready,
}: {
    partnerId: string;
    partnerType: string;
    initSettings: ChatbotInitSettings;
    updateSetting: UpdateSettingFn;
    isContentOpen: boolean;
    setIsContentOpen: (isContentOpen: boolean) => void;
    setIsFloatingCustomOpen: (isFloatingCustomOpen: boolean) => void;
    setClickedButton: (clickedButton: [boolean, boolean]) => void;
    setUnsavedChanges: (unsavedChanges: boolean) => void;
    avatarList: Array<Avatar>;
    selectedAvatarId: string;
    setSelectedAvatarId: (selectedAvatarId: string) => void;
    previewState: PreviewState;
    setPreviewState: PreviewStateFn;
    setIsNoticeBannerVisible: (isNoticeBannerVisible: boolean) => void;
    chatbotTrainStatus: ChatbotTrainStatus;
    generateStartExample: (partnerId: string, count: number) => Promise<{ examples?: string[] }>;
    t: (key: string) => string;
    ready: boolean;
}) => {

    return (
        <div className={style.AgentCustom__Container}>
          <div className={style.AgentCustom__Wrap}>
            <div className={style.AgentCustom__Left}>
              <AgentCustomPreview
                initSettings={initSettings}
                previewState={previewState}
                avatarList={avatarList}
                selectedAvatarId={selectedAvatarId}
                t={t}
                ready={ready}
              />
            </div>
            <div className='spacing-48' />
            <div className={style.AgentCustom__Right}>
              <LogoInput
                updateSetting={updateSetting}
                avatarList={avatarList}
                selectedAvatarId={selectedAvatarId}
                setSelectedAvatarId={setSelectedAvatarId}
                setPreviewState={setPreviewState}
                partnerType={partnerType}
                t={t}
              />
              <div className='spacing-24' />
              <NameInput
                initName={initSettings?.name || ''}
                updateSetting={updateSetting}
                setPreviewState={setPreviewState}
                t={t}
              />
              <div className='spacing-24' />
              <ColorInput
                initColor={initSettings?.colorCode || []}
                updateSetting={updateSetting}
                setPreviewState={setPreviewState}
                t={t}
              />
              <div className='spacing-24' />
              <GreetingInput
                initGreeting={initSettings?.greetingMessage || ''}
                updateSetting={updateSetting}
                setPreviewState={setPreviewState}
                t={t}
              />
              <div className='spacing-24' />
              <ExamplesInput
                initExamples={initSettings?.examples || []}
                updateSetting={updateSetting}
                partnerId={partnerId}
                setIsNoticeBannerVisible={setIsNoticeBannerVisible}
                setPreviewState={setPreviewState}
                chatbotTrainStatus={chatbotTrainStatus}
                generateStartExample={generateStartExample}
                t={t}
              />
              <div className='spacing-24' />
              <CarouselTypeInput
                initCarouselType={initSettings?.carouselType || 'single'}
                updateSetting={updateSetting}
                setPreviewState={setPreviewState}
                t={t}
              />
              <div className='spacing-48' />
              <div className={style.AgentCustom__ButtonWrap}>
                <button
                  type='button'
                  className={style.AgentCustom__Button}
                  onClick={() => {
                    setIsContentOpen(false);
                    setIsFloatingCustomOpen(true);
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
}