import { LogoInput, NameInput, ColorInput, GreetingInput, ExamplesInput, CarouselTypeInput } from "@/features/designMode/components/AgentCustomSet";
import { AgentCustomPreview } from "@/features/designMode/components/AgentCustomPreview";
import type { PreviewState } from "@/features/designMode/types/designMode.types";
import style from "@/features/designMode/styles/agentCustom.module.scss";

export const AgentCustom = ({
    partnerId,
    partnerType,
    initSettings,
    updateSetting,
    setIsContentOpen,
    setIsWidgetSetOpen,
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
    initSettings: any;
    updateSetting: any;
    setIsContentOpen: any;
    setIsWidgetSetOpen: any;
    setClickedButton: any;
    setUnsavedChanges: any;
    avatarList: any;
    selectedAvatarId: string;
    setSelectedAvatarId: (selectedAvatarId: string) => void;
    previewState: PreviewState;
    setPreviewState: (previewState: PreviewState) => void;
    setIsNoticeBannerVisible: (isNoticeBannerVisible: boolean) => void;
    chatbotTrainStatus: any;
    generateStartExample: any;
    t: TFunction;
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
                initName={initSettings?.name}
                updateSetting={updateSetting}
                setPreviewState={setPreviewState}
                t={t}
              />
              <div className='spacing-24' />
              <ColorInput
                initColor={initSettings?.colorCode}
                updateSetting={updateSetting}
                setPreviewState={setPreviewState}
                t={t}
              />
              <div className='spacing-24' />
              <GreetingInput
                initGreeting={initSettings?.greetingMessage}
                updateSetting={updateSetting}
                setPreviewState={setPreviewState}
                t={t}
              />
              <div className='spacing-24' />
              <ExamplesInput
                initExamples={initSettings?.examples}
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
                initCarouselType={initSettings?.carouselType}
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
}