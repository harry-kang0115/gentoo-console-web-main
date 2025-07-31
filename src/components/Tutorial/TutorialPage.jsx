import { useState, useEffect } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import style from '../../style/tutorial.module.css';
import { tutorialDataShopify, tutorialDataCafe24 } from '../../data/tutorialData';
import { DefaultButton } from '../Units/Button';
import ProgressCircle from '../Units/ProgressCircle';
import { useNavigate } from 'react-router-dom';
import Toast from '../Units/Toast';
import {
  useTutorialData,
  useUpdateTutorialStatusMutation,
  useUpdateTutorialStepUpdateMutation,
} from '../../apis/services/queries/tutorialQueries';
import { updateTrainingToastShown } from '../../apis/api/tutorial/api';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';

const TutorialPage = () => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  const partnerType = sessionStorage.getItem('ptt');
  const partnerId = sessionStorage.getItem('ptid');
  const shopUrl = sessionStorage.getItem('shopUrl');

  const { tutorialStatus, trainingStatus, shopifyTheme, isLoading, isError } = useTutorialData(
    partnerId,
    partnerType,
  );
  const navigate = useNavigate();
  const [clickedStepId, setClickedStepId] = useState(1); // 클릭하여 보고있는 단계
  const [clickedStepData, setClickedStepData] = useState();
  const [currentStepId, setCurrentStepId] = useState(1); // 현재 진행 중인 단계
  const [completedStepIds, setCompletedStepIds] = useState([]);
  const [progressBarStatus, setProgressBarStatus] = useState(1);
  const [exploreButtonDisabled, setExploreButtonDisabled] = useState(false);
  const [isSkipButtonVisible, setIsSkipButtonVisible] = useState(false);
  const [isUpdateAnimationVisible, setIsUpdateAnimationVisible] = useState(false);
  const [dotLottieRef, setDotLottieRef] = useState(null);
  const updateTutorialStatusMutation = useUpdateTutorialStatusMutation();
  const updateTutorialStepUpdateMutation = useUpdateTutorialStepUpdateMutation();
  const [isToastVisible, setIsToastVisible] = useState(false);

  useEffect(() => {
    trackPageView?.('tutorial');
  }, [trackPageView]);

  useEffect(() => {
    if (tutorialStatus) {
      setClickedStepId(tutorialStatus.currentStep);
      setCurrentStepId(tutorialStatus.currentStep);
      setCompletedStepIds(
        tutorialStatus.steps
          .filter((step) => step.status === 'completed')
          .map((step) => step.stepSeq),
      );
      setIsUpdateAnimationVisible(tutorialStatus.stepUpdate);
    }
  }, [tutorialStatus]);

  useEffect(() => {
    if (trainingStatus) {
      setProgressBarStatus(trainingStatus.data.currentStep);
      if (
        trainingStatus.data.status === 'running' &&
        trainingStatus.data.restarted &&
        !trainingStatus.data.toastShown
      ) {
        setIsToastVisible(true);
      }
    }
  }, [trainingStatus]);

  useEffect(() => {
    if (isToastVisible) {
      updateTrainingToastShown(partnerId, true);
    }
  }, [isToastVisible]);

  useEffect(() => {
    if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
      setClickedStepData(tutorialDataShopify[clickedStepId - 1]);
    } else if (partnerType === 'cafe24' || partnerType === 'godomall') {
      setClickedStepData(tutorialDataCafe24[clickedStepId - 1]);
    }
  }, [clickedStepId]);

  useEffect(() => {
    if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
      if (currentStepId === 4) {
        setIsSkipButtonVisible(false);
        setExploreButtonDisabled(false);
      } else if (currentStepId > 1) {
        setIsSkipButtonVisible(true);
        setExploreButtonDisabled(false);
      } else {
        setIsSkipButtonVisible(false);
        if (clickedStepId === 1) {
          setExploreButtonDisabled(false);
        } else {
          setExploreButtonDisabled(true);
        }
      }
    } else if (partnerType === 'cafe24' || partnerType === 'godomall') {
      if (!completedStepIds.includes(1)) {
        if (clickedStepId === 1) {
          setIsSkipButtonVisible(false);
          setExploreButtonDisabled(false);
        } else {
          setIsSkipButtonVisible(false);
          setExploreButtonDisabled(true);
        }
      } else if (!completedStepIds.includes(3)) {
        if (clickedStepId === 4) {
          setIsSkipButtonVisible(false);
          setExploreButtonDisabled(true);
        } else if (clickedStepId === 2) {
          setIsSkipButtonVisible(true);
          setExploreButtonDisabled(false);
        } else {
          setIsSkipButtonVisible(false);
          setExploreButtonDisabled(false);
        }
      } else {
        setIsSkipButtonVisible(false);
        setExploreButtonDisabled(false);
      }
    }
  }, [currentStepId, clickedStepId]);

  useEffect(() => {
    const onComplete = () => {
      setIsUpdateAnimationVisible(false);
      updateTutorialStepUpdateMutation.mutate({ partnerId, value: false });
    };

    if (dotLottieRef) {
      dotLottieRef.addEventListener('complete', onComplete);
    }

    return () => {
      if (dotLottieRef) {
        dotLottieRef.removeEventListener('complete', onComplete);
      }
    };
  }, [dotLottieRef]);

  const dotLottieRefCallback = (dotLottie) => {
    setDotLottieRef(dotLottie);
  };

  // Handle loading state (just in case)
  if (isLoading) {
    return (
      <div
        className={style.Tutorial__Container}
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <div className={style.Tutorial__Board}>
          <img
            src='/img/units/loading-ani-L.gif'
            width={839}
            height={472}
            style={{ objectFit: 'cover' }}
            alt='loading-ani-L'
          />
        </div>
      </div>
    );
  }

  if (isError) {
    console.log('isError');
    navigate('/home');
    return;
  }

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
        {/* shopify tutorial board */}
        {(partnerType === 'shopify' || partnerType === 'shopifyTest') && (
          <div className={style.Tutorial__Board}>
            <div className={style.Tutorial__Menu}>
              {tutorialDataShopify.map((step) => (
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
                      {(tutorialStatus.steps[0].status === 'inProgress' ||
                        tutorialStatus.steps[0].status === 'notStarted') && (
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
                className={`${style[`Tutorial__View__ImageContainer__${t(clickedStepData?.imgSrc).split('-')[1]}`]}`}
              >
                <img src={t(clickedStepData?.imgSrc)} width={532} height={260} alt='tutorial img' />
              </div>
              <div className='spacing-16' />
              <div className={style.Tutorial__View__Content}>
                {clickedStepId === 1 &&
                  (tutorialStatus.steps[0].status === 'inProgress' ||
                    tutorialStatus.steps[0].status === 'notStarted') && (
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
                  <p className='h4 fc-gray-700'>{t(clickedStepData?.stepTitle)}</p>
                  {(tutorialStatus?.progress === 100 ||
                    completedStepIds.includes(clickedStepId)) && (
                    <div className={style.Tutorial__View__Badge__completed}>
                      <p className='h11 fc-positive-900'>{t('tutorial.label.completed')}</p>
                    </div>
                  )}
                </div>
                <div className='spacing-8' />
                <p className='h10 fc-gray-600'>
                  <Trans>{clickedStepData?.stepSubText}</Trans>
                </p>
                <div className='spacing-24' />
                <div className={style.Tutorial__View__CtaGroup}>
                  <DefaultButton
                    buttonText={t(clickedStepData?.exploreCta)}
                    disabled={exploreButtonDisabled}
                    buttonType='primary'
                    onClick={() => {
                      if (clickedStepData?.exploreCtaRoute) {
                        let route = clickedStepData.exploreCtaRoute.replace(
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
                            });
                          }
                        } else {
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
                            });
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
        )}
        {/* cafe24, godomall tutorial board */}
        {(partnerType === 'cafe24' || partnerType === 'godomall') && (
          <div className={style.Tutorial__Board}>
            <div className={style.Tutorial__Menu}>
              {tutorialDataCafe24.map((step) => (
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
                      {tutorialStatus.steps[0].status === 'inProgress' && (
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
                className={`${style[`Tutorial__View__ImageContainer__${t(clickedStepData?.imgSrc).split('-')[1]}`]}`}
              >
                <img src={t(clickedStepData?.imgSrc)} width={532} height={260} alt='tutorial img' />
              </div>
              <div className='spacing-16' />
              <div className={style.Tutorial__View__Content}>
                {clickedStepId === 1 &&
                  (tutorialStatus.steps[0].status === 'inProgress' ||
                    tutorialStatus.steps[0].status === 'notStarted') && (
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
                  <p className='h4 fc-gray-700'>{t(clickedStepData?.stepTitle)}</p>
                  {(tutorialStatus?.progress === 100 ||
                    completedStepIds.includes(clickedStepId)) && (
                    <div className={style.Tutorial__View__Badge__completed}>
                      <p className='h11 fc-positive-900'>{t('tutorial.label.completed')}</p>
                    </div>
                  )}
                </div>
                <div className='spacing-8' />
                <p className='h10 fc-gray-600'>
                  <Trans>{clickedStepData?.stepSubText}</Trans>
                </p>
                <div className='spacing-24' />
                <div className={style.Tutorial__View__CtaGroup}>
                  <DefaultButton
                    buttonText={t(clickedStepData?.exploreCta)}
                    disabled={exploreButtonDisabled}
                    buttonType='primary'
                    onClick={() => {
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
                          });
                        }
                      } else if (clickedStepData?.exploreCtaRoute) {
                        const route = clickedStepData.exploreCtaRoute.replace(
                          ':partnerId',
                          partnerId,
                        );
                        navigate(route, { state: { fromTutorial: true } });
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
                            });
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
        )}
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

export default TutorialPage;
