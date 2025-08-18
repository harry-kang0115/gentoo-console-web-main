import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import style from '@/style/tutorial.module.scss';
import ProgressCircle from '@/components/Units/ProgressCircle';
import Toast from '@/components/Units/Toast';
import { usePostHogTracking } from '@/hooks/usePostHogTracking';
import { StepList } from './StepList';

const Tutorial = ({
    tutorialStatus,
    partnerType,
    partnerId,
    shopUrl,
    shopifyTheme,
    currentStepId,
    progressBarStatus,
    completedStepIds,
    clickedStepId,
    setClickedStepId,
    clickedStepData,
    exploreButtonDisabled,
    isSkipButtonVisible,
    isUpdateAnimationVisible,
    isToastVisible,
    setIsToastVisible,
    updateTutorialStatusMutation,
    navigate,
    dotLottieRefCallback,
}: any) => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  
  useEffect(() => {
    trackPageView?.('tutorial');
}, [trackPageView]);

  return (
    <>
      <div className={style.Tutorial__Container}>
        <div className={style.Tutorial__Step}>
          <ProgressCircle
            percentage={tutorialStatus?.progress}
            size={50}
            strokeWidth={7.5}
            color='#0CBD48'
            textVisible={true}
          />
          <div className='spacing-16' />
          <div className={style.Tutorial__Step__Text}>
            <p className='h4 fc-gray-700'>{t('tutorial.step.title')}</p>
            <div className='spacing-4' />
            <p className='h7 fc-gray-600'>{t('tutorial.step.subText')}</p>
          </div>
        </div>
        <div className='spacing-20' />
        <StepList
          clickedStepId={clickedStepId}
          setClickedStepId={setClickedStepId}
          tutorialStatus={tutorialStatus}
          completedStepIds={completedStepIds}
          clickedStepData={clickedStepData}
          currentStepId={currentStepId}
          updateTutorialStatusMutation={updateTutorialStatusMutation}
          navigate={navigate}
          shopUrl={shopUrl}
          partnerId={partnerId}
          partnerType={partnerType}
          progressBarStatus={progressBarStatus}
          exploreButtonDisabled={exploreButtonDisabled}
          isSkipButtonVisible={isSkipButtonVisible}
          isUpdateAnimationVisible={isUpdateAnimationVisible}
          isToastVisible={isToastVisible}
          setIsToastVisible={setIsToastVisible}
          shopifyTheme={shopifyTheme || null}
        />
      </div>
      {isUpdateAnimationVisible && (
        <div className={style.Tutorial__UpdateAnimationWrap}>
          <DotLottieReact
            src={'/img/tutorial/update-animation.lottie'}
            autoplay={true}
            loop={false}
            dotLottieRefCallback={dotLottieRefCallback}
            style={{
              width: 800,
              height: 800,
            }}
          />
        </div>
      )
    }
    {isToastVisible && (
      <Toast
        status={'warning'}
        message={t('general.toast.trainingError')}
        isLinkable={false}
        isVisible={isToastVisible}
        setIsVisible={setIsToastVisible}
      />
    )}
    </>
  );
};

export default Tutorial;
