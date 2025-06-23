import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import style from '../../style/tutorial.module.css';
import { tutorialDataShopify, tutorialDataCafe24 } from '../../data/tutorialData';
import { DefaultButton } from '../Units/Button';
import ProgressCircle from '../Units/ProgressCircle';
import { useNavigate } from 'react-router-dom';

const TutorialPage = () => {
  const { t } = useTranslation();
  const partnerType = sessionStorage.getItem('ptt');
  const partnerId = sessionStorage.getItem('ptid');
  const navigate = useNavigate();
  const [currentStepId, setCurrentStepId] = useState(1);
  const [currentStepData, setCurrentStepData] = useState();
  const [progressBarStatus, setProgressBarStatus] = useState(1);  // 임시, 0 ~ 10 까지
  const [exploreButtonDisabled, setExploreButtonDisabled] = useState(false);

  useEffect(() => {
    if (partnerType === 'shopify') {
      setCurrentStepData(tutorialDataShopify[currentStepId - 1]);
    } else if (partnerType === 'cafe24') {
      setCurrentStepData(tutorialDataCafe24[currentStepId - 1]);
    }
  }, [currentStepId]);

  return (
    <div className={style.Tutorial__Container}>
        <div className={style.Tutorial__Step}>
            <ProgressCircle 
              percentage={50} 
              size={50} 
              strokeWidth={7.5} 
              color="#0CBD48" 
              textVisible={true}
            />
            <div className='spacing-16'/>
            <div className={style.Tutorial__Step__Text}>
                <p className='h4 fc-gray-700'>{t('tutorial.step.title')}</p>
                <div className='spacing-4'/>
                <p className='h7 fc-gray-600'>{t('tutorial.step.subText')}</p>
            </div>
        </div>
        <div className='spacing-20'/>
        {/* shopify tutorial board */}
        {partnerType === 'shopify' && (
          <div className={style.Tutorial__Board}>
          <div className={style.Tutorial__Menu}>
            {
                tutorialDataShopify.map(step => (
                  <div 
                    key={step.stepId} 
                    className={currentStepId === step.stepId ? style.Tutorial__Menu__Tab__active : style.Tutorial__Menu__Tab}
                    onClick={() => setCurrentStepId(step.stepId)}
                  >
                    <div className={currentStepId === step.stepId ? style.Tutorial__Menu__ProgressStepper__active : style.Tutorial__Menu__ProgressStepper}>
                      <p className={currentStepId === step.stepId ? 'h14 fc-white' : 'h14 fc-gray-700'}>{step.stepId}</p>
                    </div>
                    <div className='spacing-12'/>
                    {
                      step.stepId === 1 ? (
                        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                          <p className='h9 fc-gray-700'>{step.stepTitle}</p>
                          <div className='spacing-12'/>
                          <div className={style.Tutorial__Menu__ProgressBar}>
                            {
                              Array.from({ length: 10 }).map((_, index) => (
                                <div key={index} className={index < progressBarStatus ? style.Tutorial__Menu__ProgressBar__activeBar : style.Tutorial__Menu__ProgressBar__defaultBar}/>
                              ))
                            }
                          </div>
                        </div>
                      )
                      : (
                        <p className='h9 fc-gray-700'>{step.stepTitle}</p>
                      )
                    }
                  </div>
              ))
            }
          </div>
          <div className={style.Tutorial__View}>
            <div style={{ width: '100%', height: '260px', background: '#222', borderRadius: '10px'}}/>
            <div className='spacing-16'/>
            <div className={style.Tutorial__View__Content}>
              { currentStepId === 1 && (
                  <>
                  <div className={style.Tutorial__Menu__ProgressBar}>
                    {
                      Array.from({ length: 10 }).map((_, index) => (
                        <div key={index} className={index < progressBarStatus ? style.Tutorial__Menu__ProgressBar__activeBar : style.Tutorial__Menu__ProgressBar__defaultBar}/>
                      ))
                    }
                  </div>
                  <div className='spacing-4'/>
                  <p className='h14 fc-gray-500'>{`${progressBarStatus}/10 completed`}</p>
                  <div className='spacing-12'/>
                  </>
                )}
                <p className='h4 fc-gray-700'>{currentStepData?.stepTitle}</p>
                <div className='spacing-8'/>
                <p className='h10 fc-gray-600'>{currentStepData?.stepSubText}</p>
                <div className='spacing-24'/>
                <div className={style.Tutorial__View__CtaGroup}>
                  <DefaultButton 
                    buttonText={currentStepData?.exploreCta} 
                    disabled={exploreButtonDisabled}
                    buttonType='primary' 
                    onClick={() => {}}
                    hasIcon={true}
                    iconSrc='/img/units/arrow-forward.png'
                    iconWidth={16}
                    iconHeight={16}
                    activeTextClassName='h8 fc-white'
                    disabledTextClassName='h8 fc-gray-500'
                  />
                  {
                    currentStepData?.skipCtaVisible && (
                      <DefaultButton 
                        buttonText='Skip for now' 
                        buttonType='minimal' 
                        disabled={false}
                        onClick={() => {}}
                        hasIcon={false}
                        activeTextClassName='h8 fc-gray-500'
                      />
                    )
                  }
                </div>
            </div>
          </div>
        </div>
        )}
        {/* cafe24 tutorial board */}
        {partnerType === 'cafe24' && (
          <div className={style.Tutorial__Board}>
          <div className={style.Tutorial__Menu}>
            {
                tutorialDataCafe24.map(step => (
                  <div 
                    key={step.stepId} 
                    className={currentStepId === step.stepId ? style.Tutorial__Menu__Tab__active : style.Tutorial__Menu__Tab}
                    onClick={() => setCurrentStepId(step.stepId)}
                  >
                    <div className={currentStepId === step.stepId ? style.Tutorial__Menu__ProgressStepper__active : style.Tutorial__Menu__ProgressStepper}>
                      <p className={currentStepId === step.stepId ? 'h14 fc-white' : 'h14 fc-gray-700'}>{step.stepId}</p>
                    </div>
                    <div className='spacing-12'/>
                    {
                      step.stepId === 1 ? (
                        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                          <p className='h9 fc-gray-700'>{step.stepTitle}</p>
                          <div className='spacing-12'/>
                          <div className={style.Tutorial__Menu__ProgressBar}>
                            {
                              Array.from({ length: 10 }).map((_, index) => (
                                <div key={index} className={index < progressBarStatus ? style.Tutorial__Menu__ProgressBar__activeBar : style.Tutorial__Menu__ProgressBar__defaultBar}/>
                              ))
                            }
                          </div>
                        </div>
                      )
                      : (
                        <p className='h9 fc-gray-700'>{step.stepTitle}</p>
                      )
                    }
                  </div>
              ))
            }
          </div>
          <div className={style.Tutorial__View}>
            <div style={{ width: '100%', height: '260px', background: '#222', borderRadius: '10px'}}/>
            <div className='spacing-16'/>
            <div className={style.Tutorial__View__Content}>
              { currentStepId === 1 && (
                  <>
                  <div className={style.Tutorial__Menu__ProgressBar}>
                    {
                      Array.from({ length: 10 }).map((_, index) => (
                        <div key={index} className={index < progressBarStatus ? style.Tutorial__Menu__ProgressBar__activeBar : style.Tutorial__Menu__ProgressBar__defaultBar}/>
                      ))
                    }
                  </div>
                  <div className='spacing-4'/>
                  <p className='h14 fc-gray-500'>{`${progressBarStatus}/10 완료`}</p>
                  <div className='spacing-12'/>
                  </>
                )}
                <p className='h4 fc-gray-700'>{currentStepData?.stepTitle}</p>
                <div className='spacing-8'/>
                <p className='h10 fc-gray-600'>{currentStepData?.stepSubText}</p>
                <div className='spacing-24'/>
                <div className={style.Tutorial__View__CtaGroup}>
                  <DefaultButton 
                    buttonText={currentStepData?.exploreCta} 
                    disabled={exploreButtonDisabled}
                    buttonType='primary' 
                    onClick={() => {
                      if (currentStepData?.exploreCtaRoute) {
                        const route = currentStepData.exploreCtaRoute.replace(':partnerId', partnerId);
                        navigate(route);
                      }
                    }}
                    hasIcon={true}
                    iconSrc='/img/units/arrow-forward.png'
                    iconWidth={16}
                    iconHeight={16}
                    activeTextClassName='h8 fc-white'
                    disabledTextClassName='h8 fc-gray-500'
                  />
                  {
                    currentStepData?.skipCtaVisible && (
                      <DefaultButton 
                        buttonText='다음에 하기' 
                        buttonType='minimal' 
                        disabled={false}
                        onClick={() => {}}
                        hasIcon={false}
                        activeTextClassName='h8 fc-gray-500'
                      />
                    )
                  }
                </div>
            </div>
          </div>
        </div>
        )}
    </div>
  );
};

export default TutorialPage;