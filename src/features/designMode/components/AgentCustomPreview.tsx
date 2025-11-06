import { Carousel } from "@/components/Units/Carousel";
import type { CSSProperties } from "react";
import style from "@/features/designMode/styles/agentCustom.module.scss";
import type { 
  ChatbotInitSettings, 
  PreviewState,
  Avatar
} from "../types/designMode.types";

interface AgentCustomPreviewProps {
  initSettings: ChatbotInitSettings;
  previewState: PreviewState;
  avatarList: Array<Avatar>;
  selectedAvatarId: string;
  t: (key: string) => string;
  ready: boolean;
}

export const AgentCustomPreview = (props: AgentCustomPreviewProps) => {
  const { 
      initSettings, 
      previewState, 
      avatarList, 
      selectedAvatarId, 
      t, 
      ready
  } = props;
  const followUpQuestions = t('preview.followUpQuestions');

  // Ensure followUpQuestions is an array before using map
  const safeFollowUpQuestions = Array.isArray(followUpQuestions) ? followUpQuestions : [];

  // Don't render until translations are ready
  if (!ready) {
    return null;
  }

  return (
    <div className={style.Preview__Container}>
      <div className={style.Preview__Wrap}>
        <div className={style.Preview__Header} />
        <div className={style.Preview__Contents}>
          <div className={style.Preview__GreetingWrap}>
            {/* chat 섹션 */}
            {previewState === 'carousel' ? (
              <>
                <div className={style.Preview__Bubble__userWrap}>
                  <div
                    className={style.Preview__Bubble__user}
                    style={{
                      '--colorCode-0-r': initSettings?.colorCode[0].red,
                      '--colorCode-0-g': initSettings?.colorCode[0].green,
                      '--colorCode-0-b': initSettings?.colorCode[0].blue,
                      '--colorCode-0-a': initSettings?.colorCode[0].alpha,
                    } as CSSProperties}
                  >
                    <p className='h7 fc-white'>{t('preview.greeting')}</p>
                  </div>
                </div>
                <div className='spacing-16' />
                <div className={style.Preview__Greeting}>
                  <img
                    src={
                      avatarList?.find((avatar) => avatar.avatarId === selectedAvatarId)
                        ?.profileAsset
                    }
                    width={32}
                    height={32}
                    alt='avatar'
                    style={{
                      objectFit: 'cover',
                      objectPosition: 'center',
                    }}
                  />
                  <div className='spacing-8' />
                  <div className={style.Preview__BubbleWrap}>
                    <p className='h13 fc-gray-500'>{initSettings?.name}</p>
                    <div className='spacing-4' />
                    <div className={style.Preview__Bubble__bot}>
                      <p className='h7 fc-gray-800'>{t('preview.exampleResponse')}</p>
                    </div>
                    <div className='spacing-4' />
                    <div className={style.Preview__Bubble__bot__followUp}>
                      <p className='h7 fc-gray-800'>{t('preview.exampleFollowUp')}</p>
                    </div>
                    <div className='spacing-16' />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className={style.Preview__Greeting}>
                  <img
                    src={
                      avatarList?.find((avatar) => avatar.avatarId === selectedAvatarId)
                        ?.profileAsset
                    }
                    width={32}
                    height={32}
                    alt='avatar'
                  />
                  <div className='spacing-8' />
                  <div className={style.Preview__BubbleWrap}>
                    <p className='h13 fc-gray-500'>{initSettings?.name}</p>
                    <div className='spacing-4' />
                    <div className={style.Preview__Bubble__bot}>
                      <p className='h7 fc-gray-800'>{initSettings?.greetingMessage}</p>
                    </div>
                  </div>
                </div>
                <div className='spacing-16' />
                <div className={style.Preview__Bubble__userWrap}>
                  <div
                    className={style.Preview__Bubble__user}
                    style={{
                      '--colorCode-0-r': initSettings?.colorCode[0].red,
                      '--colorCode-0-g': initSettings?.colorCode[0].green,
                      '--colorCode-0-b': initSettings?.colorCode[0].blue,
                      '--colorCode-0-a': initSettings?.colorCode[0].alpha,
                    } as CSSProperties}
                  >
                    <p className='h7 fc-white'>{t('preview.userPreviewText')}</p>
                  </div>
                </div>
                {previewState === 'loading' ? (
                  <>
                    <div className='spacing-16' />
                    <div className={style.Preview__Greeting}>
                      <img
                        src={
                          avatarList?.find((avatar) => avatar.avatarId === selectedAvatarId)
                            ?.profileAsset
                        }
                        width={32}
                        height={32}
                        alt='avatar'
                      />
                      <div className='spacing-8' />
                      <div className={style.Preview__BubbleWrap}>
                        <p className='h13 fc-gray-500'>{initSettings?.name}</p>
                        <div className='spacing-4' />
                        <div className={style.Preview__Bubble__bot}>
                          <img
                            src='/img/units/preview-typing-ani.gif'
                            width={39}
                            height={19}
                            alt='loading'
                          />
                        </div>
                      </div>
                    </div>
                  </>
                ) : null}
              </>
            )}
          </div>
        </div>
        {/* display 섹션 */}
        {previewState === 'default' ? null : (
          <div className={style.Preview__Display}>
            <div className={style.Preview__Display__Divider} />
            <div className='spacing-12'/>
            {previewState === 'carousel' ? (
              <>
                <div className={style.Preview__Display__Contents}>
                  <Carousel type={initSettings?.carouselType} />
                </div>
                <div className={style.Preview__Display__IndicatorWrap}>
                  {initSettings?.carouselType === 'single' ? (
                    <img
                      src='/img/units/carousel-indicator-line.png'
                      width={95}
                      height={4}
                      alt='carousel-indicator'
                    />
                  ) : (
                    <div className='spacing-4' />
                  )}
                </div>
              </>
            ) : (
              <>
                <div className={style.Preview__Display__Contents}>
                  <img
                    src={
                      avatarList?.find((avatar) => avatar.avatarId === selectedAvatarId)
                        ?.loadingAsset.expand
                    }
                    alt='loading'
                    style={{
                      width: '320px',
                      height: '142px',
                      objectFit: 'contain',
                      objectPosition: 'center',
                    }}
                  />
                </div>
                <div className='spacing-4' />
              </>
            )}
          </div>
        )}
        <div className={style.Preview__Bottom}>
          <div className={style.Preview__ExampleContainer}>
            <div className={style.Preview__ExampleWrap}>
              {/* 예시 섹션 */}
              {previewState === 'carousel'
                ? safeFollowUpQuestions.map((question, idx) => {
                    return (
                      <div
                        className={style.Preview__Example}
                        key={idx}
                        style={{
                          '--colorCode-0-r': initSettings?.colorCode[0].red,
                          '--colorCode-0-g': initSettings?.colorCode[0].green,
                          '--colorCode-0-b': initSettings?.colorCode[0].blue,
                          '--colorCode-0-a': initSettings?.colorCode[0].alpha,
                          '--colorCode-1-r': initSettings?.colorCode[1].red,
                          '--colorCode-1-g': initSettings?.colorCode[1].green,
                          '--colorCode-1-b': initSettings?.colorCode[1].blue,
                          '--colorCode-1-a': initSettings?.colorCode[1].alpha,
                          '--colorCode-2-r': initSettings?.colorCode[2].red,
                          '--colorCode-2-g': initSettings?.colorCode[2].green,
                          '--colorCode-2-b': initSettings?.colorCode[2].blue,
                          '--colorCode-2-a': initSettings?.colorCode[2].alpha,
                        } as CSSProperties}
                      >
                        <p className='h7'>{question}</p>
                      </div>
                    );
                  })
                : previewState === 'loading'
                  ? null
                  : initSettings?.examples?.filter((exam, idx) => {
                    return idx < 5;
                  }).map((exam, idx) => {
                      return (
                        <div
                          className={style.Preview__Example}
                          key={idx}
                          style={{
                            '--colorCode-0-r': initSettings?.colorCode[0].red,
                            '--colorCode-0-g': initSettings?.colorCode[0].green,
                            '--colorCode-0-b': initSettings?.colorCode[0].blue,
                            '--colorCode-0-a': initSettings?.colorCode[0].alpha,
                            '--colorCode-1-r': initSettings?.colorCode[1].red,
                            '--colorCode-1-g': initSettings?.colorCode[1].green,
                            '--colorCode-1-b': initSettings?.colorCode[1].blue,
                            '--colorCode-1-a': initSettings?.colorCode[1].alpha,
                            '--colorCode-2-r': initSettings?.colorCode[2].red,
                            '--colorCode-2-g': initSettings?.colorCode[2].green,
                            '--colorCode-2-b': initSettings?.colorCode[2].blue,
                            '--colorCode-2-a': initSettings?.colorCode[2].alpha,
                          } as CSSProperties}
                        >
                          <p className='h7'>{exam}</p>
                        </div>
                      );
                    })}
            </div>
          </div>
          <div className={style.Preview__InputContainer}>
            <div className={style.Preview__InputWrap}>
              <img src='/img/units/preview-reset.png' width={32} height={32} alt='preview-reset' />
              <div className='spacing-8' />
              <div className={style.Preview__Input}>
                <p className='h7 fc-gray-500'>{t('preview.placeholder')}</p>
                <img src='/img/units/preview-send.png' width={28} height={28} alt='preview-send' />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};