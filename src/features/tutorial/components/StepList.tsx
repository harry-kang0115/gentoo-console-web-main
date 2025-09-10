import { DefaultButton } from "@/components/Units/Button";
import style from '@/style/tutorial.module.scss';
import { useTranslation, Trans } from "react-i18next";
import { getStepsByPartner } from "../utils/tutorialHelpers";
import { TUTORIAL_PARTNER_TYPES } from '../constants/tutorialConfig';

export const StepList = ({
    clickedStepId,
    setClickedStepId,
    tutorialStatus,
    completedStepIds,
    clickedStepData,
    currentStepId,
    updateTutorialStatusMutation,
    navigate,
    shopUrl,
    partnerId,
    partnerType,
    progressBarStatus,
    exploreButtonDisabled,
    isSkipButtonVisible,
    shopifyTheme = null,
}: any) => {
    const { t } = useTranslation();
    const tutorialData = getStepsByPartner(partnerType);
    return (
        <div className={style.Tutorial__Board}>
            <div className={style.Tutorial__Menu}>
              {tutorialData.map((step) => (
                <div
                  key={step.stepId}
                  className={
                    clickedStepId === step.stepId
                      ? style.Tutorial__Menu__Tab__active
                      : style.Tutorial__Menu__Tab
                  }
                  onClick={() => setClickedStepId(step.stepId)}
                >
                  {tutorialStatus?.progress === 100 || completedStepIds.includes(step.stepId) ? (
                    <img
                      src='/img/units/check-progress-completed.png'
                      width={24}
                      height={24}
                      alt='completed'
                    />
                  ) : (
                    <div
                      className={
                        clickedStepId === step.stepId
                          ? style.Tutorial__Menu__ProgressStepper__active
                          : style.Tutorial__Menu__ProgressStepper
                      }
                    >
                      <p
                        className={
                          clickedStepId === step.stepId ? 'h14 fc-white' : 'h14 fc-gray-700'
                        }
                      >
                        {step.stepId}
                      </p>
                    </div>
                  )}
                  <div className='spacing-12' />
                  {step.stepId === 1 ? (
                    <div
                      style={{
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        justifyContent: 'center',
                      }}
                    >
                      <p
                        className={
                          completedStepIds.includes(step.stepId)
                            ? 'h9 fc-gray-500'
                            : 'h9 fc-gray-700'
                        }
                      >
                        {t(step.stepTitle)}
                      </p>
                      {(tutorialStatus?.steps[0].status === 'inProgress' ||
                        tutorialStatus?.steps[0].status === 'notStarted') && (
                        <>
                          <div className='spacing-12' />
                          <div className={style.Tutorial__Menu__ProgressBar}>
                            {Array.from({ length: 10 }).map((_, index) => (
                              <div
                                key={index}
                                className={
                                  index < progressBarStatus
                                    ? style.Tutorial__Menu__ProgressBar__activeBar
                                    : style.Tutorial__Menu__ProgressBar__defaultBar
                                }
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <p
                      className={
                        completedStepIds.includes(step.stepId) ? 'h9 fc-gray-500' : 'h9 fc-gray-700'
                      }
                    >
                      {t(step.stepTitle)}
                    </p>
                  )}
                </div>
              ))}
            </div>
            <div className={style.Tutorial__View}>
              <div
                className={`${style[`Tutorial__View__ImageContainer__${t(clickedStepData?.imgSrc as string).split('-')[1]}`]}`}
              >
                <img src={t(clickedStepData?.imgSrc as string)} width={532} height={260} alt='tutorial img' />
              </div>
              <div className='spacing-16' />
              <div className={style.Tutorial__View__Content}>
                {clickedStepId === 1 &&
                  (tutorialStatus?.steps[0].status === 'inProgress' ||
                    tutorialStatus?.steps[0].status === 'notStarted') && (
                    <>
                      <div className={style.Tutorial__Menu__ProgressBar}>
                        {Array.from({ length: 10 }).map((_, index) => (
                          <div
                            key={index}
                            className={
                              index < progressBarStatus
                                ? style.Tutorial__Menu__ProgressBar__activeBar
                                : style.Tutorial__Menu__ProgressBar__defaultBar
                            }
                          />
                        ))}
                      </div>
                      <div className='spacing-4' />
                      <p className='h14 fc-gray-500'>{`${progressBarStatus ? progressBarStatus : 0}/10 ${t('tutorial.progressBar.completed')}`}</p>
                      <div className='spacing-12' />
                    </>
                  )}
                <div className={style.Tutorial__View__TitleWrap}>
                  <p className='h4 fc-gray-700'>{t(clickedStepData?.stepTitle as string)}</p>
                  {(tutorialStatus?.progress === 100 ||
                    completedStepIds.includes(clickedStepId)) && (
                    <div className={style.Tutorial__View__Badge__completed}>
                      <p className='h11 fc-positive-900'>{t('tutorial.label.completed')}</p>
                    </div>
                  )}
                </div>
                <div className='spacing-8' />
                <p className='h10 fc-gray-600'>
                  <Trans>{clickedStepData?.stepSubText as string}</Trans>
                </p>
                <div className='spacing-24' />
                <div className={style.Tutorial__View__CtaGroup}>
                  <DefaultButton
                    buttonText={t(clickedStepData?.exploreCta as string)}
                    disabled={exploreButtonDisabled}
                    buttonType='primary'
                    onClick={() => {
                        if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
                            if (clickedStepData?.exploreCtaRoute as string) {
                            let route = (clickedStepData.exploreCtaRoute as string).replace(
                                ':partnerId',
                                partnerId,
                            );
                            route = route.replace(':shopName', shopifyTheme?.shopify_mall_id);
                            route = route.replace(':themeId', shopifyTheme?.themeId);
                            if (clickedStepId === 4) {
                                window.open(route, '_blank');
                                if (
                                currentStepId > 1 &&
                                tutorialStatus?.steps[3].status === 'notStarted'
                                ) {
                                updateTutorialStatusMutation.mutate({
                                    partnerId,
                                    stepTitle: clickedStepData.shortTitle,
                                    stepSeq: clickedStepId,
                                    binaryStatus: clickedStepData.binaryStatus,
                                    statusValue: 'completed',
                                    required: clickedStepData.required,
                                } as any);
                                }
                            } else {
                                navigate(route, { state: { fromTutorial: true } });
                            }
                            }
                        } else if (TUTORIAL_PARTNER_TYPES.includes(partnerType)) {
                            if (clickedStepId === 4) {
                                const absoluteShopUrl = shopUrl?.startsWith('http') ? shopUrl : `https://${shopUrl}`;
                                window.open(absoluteShopUrl, '_blank');
                                if (currentStepId > 1 && tutorialStatus?.steps[3].status === 'notStarted') {
                                updateTutorialStatusMutation.mutate({
                                    partnerId,
                                    stepTitle: clickedStepData.shortTitle,
                                    stepSeq: clickedStepId,
                                    binaryStatus: clickedStepData.binaryStatus,
                                    statusValue: 'completed',
                                    required: clickedStepData.required,
                                } as any);
                                }
                            } else if (clickedStepData?.exploreCtaRoute) {
                                const route = clickedStepData.exploreCtaRoute.replace(
                                ':partnerId',
                                partnerId,
                                );
                                navigate(route, { state: { fromTutorial: true } });
                            }
                        }
                    }}
                    hasIcon={true}
                    iconSrc='/img/units/arrow-forward.png'
                    iconWidth={16}
                    iconHeight={16}
                    activeTextClassName='h8 fc-white'
                    disabledTextClassName='h8 fc-gray-500'
                  />
                  {clickedStepData?.skipCtaVisible &&
                    isSkipButtonVisible &&
                    !completedStepIds.includes(clickedStepId) && (
                      <DefaultButton
                        buttonText={t('tutorial.step.skipCta')}
                        buttonType='minimal'
                        disabled={false}
                        onClick={() => {
                          if (
                            currentStepId > 1 &&
                            tutorialStatus?.steps[clickedStepId - 1].status === 'notStarted'
                          ) {
                            updateTutorialStatusMutation.mutate({
                              partnerId,
                              stepTitle: clickedStepData.shortTitle,
                              stepSeq: clickedStepId,
                              binaryStatus: clickedStepData.binaryStatus,
                              statusValue: 'completed',
                              required: clickedStepData.required,
                            } as any);
                          }
                        }}
                        hasIcon={false}
                        activeTextClassName='h8 fc-gray-500'
                      />
                    )}
                </div>
              </div>
            </div>
          </div>
    )
};