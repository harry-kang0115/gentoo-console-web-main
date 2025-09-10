import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { login } from '../apis/api/auth/api';
import { fetchExperimentInfo } from '../apis/services/create/api';
import { getTutorialStatus } from '@/features/tutorial/apis/api';
import { storeInitData } from '../apis/services/init';
import { DefaultButton } from '../components/Units/Button';
import { InputField } from '../components/Units/InputField';
import loginStyle from '../style/login.module.css';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import i18n from '../i18n.jsx';
import { usePostHogTracking, TRACKING_EVENTS } from '../hooks/usePostHogTracking';
import { TUTORIAL_PARTNER_TYPES } from '@/features/tutorial/constants/tutorialConfig';
import Toast from '../components/Units/Toast';
import { badRequestErrorCode } from '../data/errorCode';
import { mapPartnerInfoToStore } from '../shared/utils/mapPartnerInfoToStore';
import { useAuthStore } from '@shared/store/authStore';

const Login = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { setIsLogin } = useAuthStore();
  const { trackEvent, identifyUser, trackPageView } = usePostHogTracking();
  const queryClient = useQueryClient();
  const [inputId, setInputId] = useState('');
  const [inputPW, setInputPW] = useState('');
  const [emailInputValue, setEmailInputValue] = useState('');
  const [passwordInputValue, setPasswordInputValue] = useState('');
  const [searchParams] = useSearchParams();
  const lang = searchParams.get('lang') || 'ko';
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');

  useEffect(() => {
    if (lang) {
      localStorage.setItem('lang', lang);
      i18n.changeLanguage(lang);
    }
  }, [lang]);

  useEffect(() => {
    trackPageView?.('login');
  }, [trackPageView]);

  const handleEnter = (key) => {
    if (key === 'Enter') {
      if (inputId === '') {
        setIsErrorToastVisible(true);
        setErrorToastMessage('login.emailRequired');
      } else if (inputPW === '') {
        setIsErrorToastVisible(true);
        setErrorToastMessage('login.passwordRequired');
      } else {
        handleLogin();
      }
    }
  };

  const handleSetErrorToastMessage = (errorCode) => {
    if (!errorCode) {
      setErrorToastMessage('general.toast.fallbackError');
      return;
    }

    switch (errorCode) {
      case badRequestErrorCode.loginFailed.code:
        setErrorToastMessage('login.loginFailed');
        break;
      default:
        setErrorToastMessage('general.toast.fallbackError');
        break;
    }
  }

  const handleLogin = () => {
    login(inputId, inputPW)
      .then((res) => {
        if (res.statusCode === 302) {       // redirection when cafe24 token is outdated
          window.location.href = res.url;
        } else {
          setIsLogin(true);
          storeInitData(res);
          mapPartnerInfoToStore(res);
          sessionStorage.setItem('email', inputId);
          identifyUser(inputId);
          const partnerType = res.partnerType;
          const partnerId = res.partnerId;
          
          trackEvent(TRACKING_EVENTS.user.LOGIN, {
            login_method: 'email',
            partner_type: partnerType,
            plan_type: res.planType,
          });
          // StepBy
          if (res.partnerType !== 'shopify' && res.partnerType !== 'shopifyTest') {
            if (window.StepBy) {
              window.StepBy.init(
                '9ZoFtSZGxOue1RrCXx9igGOQAcN7ops-gag2If0lWIfVeVlAzxAfmeuY2iqm0Cucty1GN34atAyRmWOPDqSA1A',
              );
              window.StepBy.setUserProperties(partnerId, {
                email: inputId,
                shopId: res.shopId,
                partnerType: res.partnerType,
              });
              const stepByGroupName = res.planType;
              window.StepBy.setGroup(stepByGroupName, {});
            } else {
              console.warn('StepBy SDK not found');
            }
          }
          // Zendesk
          if (window.zE) {
            window.zE('messenger', 'loginUser',
              (callback) => {
                callback(res.zendeskJwtToken);
              },
              (error) => {
                if (error) {
                  const { type, reason, message } = error;
                  console.warn('Zendesk Login Error', type, reason, message);
                }
              },
            );
          }
          fetchExperimentInfo(partnerId, res.chatBotList[0].chatBotId)
          .then((res) => {
            sessionStorage.setItem('cptres', JSON.stringify(res));
            const customPromptFeature = res.find((feature) => feature.key === 'customPrompt');
            const customPromptActivated = customPromptFeature
              ? customPromptFeature.activated
              : false;
            sessionStorage.setItem('cpt', customPromptActivated);
          });
          // Prefetch tutorial data for shopify, cafe24, godomall, imweb partners
          if (TUTORIAL_PARTNER_TYPES.includes(partnerType)) {
            queryClient.fetchQuery({
              queryKey: ['tutorialStatus', partnerId],
              queryFn: () => getTutorialStatus(partnerId),
              staleTime: 1000 * 60 * 1,
              gcTime: 1000 * 60 * 2,
            }).then((res) => {
              const stepsArray = Object.values(res.steps || {});
              const progress = Math.round(
                stepsArray.filter((step) => step.status === 'completed').length / stepsArray.length * 100
              );
              if ((progress === 100) && (res.stepUpdate === false)) {
                navigate('/home');
              } else {
                navigate('/home/tutorial');
              }
            })
          } else {
            navigate('/home');
          }
        }
      })
      .catch((error) => {
        const errorCode = error?.response?.data?.code || null;
        handleSetErrorToastMessage(errorCode);
        setIsErrorToastVisible(true);
        trackEvent(TRACKING_EVENTS.error.OCCURRED, {
          error_context: 'login_failed',
          error_message: 'Invalid credentials',
        });
      });
  };

  return (
    <>
      <div className={loginStyle.Login__Container}>
        {isErrorToastVisible && (
          <Toast
            status={'warning'}
            message={errorToastMessage}
            isLinkable={false}
            isVisible={isErrorToastVisible}
            setIsVisible={setIsErrorToastVisible}
            hasCloseButton={false}
            autoHideDuration={5000}
          />
        )}
        <div className={loginStyle.Login__Left}>
          <div className={loginStyle.Login__ImageWrap}>
            <img
              src={lang === 'ko' ? '/img/login/login-graphic.png' : '/img/login/login-graphic-en.png'}
              className={loginStyle.Login__Image}
              alt='login-graphic'
            />
          </div>
        </div>
        <div className={loginStyle.Login__Right}>
          <img src='/img/main/main-logo.png' width={180} alt='main-logo' />
          <div className='spacing-24' />
          <p className='h4 fc-gray-700'>{t('login.titleTop')}</p>
          <p className='h4 fc-gray-700'>{t('login.titleBottom')}</p>
          <div className='spacing-40' />
          <div className={loginStyle.Login__InputWrap}>
            <InputField
              name={'email'}
              type={'email'}
              labelText={t('login.email')}
              placeholderText={t('login.emailPlaceholder')}
              callbackFunc={handleEnter}
              storeFunc={setInputId}
              validation={false}
              inputValue={emailInputValue}
              setInputValue={setEmailInputValue}
            />
          </div>
          <div className='spacing-20' />
          <div className={loginStyle.Login__InputWrap}>
            <InputField
              name={'password'}
              type={'password'}
              labelText={t('login.password')}
              placeholderText={t('login.passwordPlaceholder')}
              callbackFunc={handleEnter}
              storeFunc={setInputPW}
              subText={t('login.forgotPassword')}
              subFunc={() => navigate('/reset')}
              validation={false}
              inputValue={passwordInputValue}
              setInputValue={setPasswordInputValue}
            />
          </div>
          <div className='spacing-24' />
          <div className={loginStyle.Login__BtnWrap}>
            <DefaultButton
              buttonText={t('login.login')}
              disabled={inputId.length === 0 || inputPW.length === 0}
              onClick={(e) => {
                handleLogin(e);
              }}
              hasIcon={false}
              disabledTextClassName={'h7 fc-gray-500'}
              activeTextClassName={'h7 fc-white'}
            />
          </div>
          {
            lang === 'ko' &&
            <>
              <div className='spacing-48' />
              <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: '320px' }}>
                <div style={{ flexGrow: 1, height: '1px', backgroundColor: '#e1e1e1' }} />
                <p className='h7 fc-gray-500' style={{ margin: '0 8px' }}>
                  {t('login.or')}
                </p>
                <div style={{ flexGrow: 1, height: '1px', backgroundColor: '#e1e1e1' }} />
              </div>
              <div className='spacing-24' />
              <button
                type='button'
                className={loginStyle.Login__DemoButton}
                onClick={(e) => {
                  e.preventDefault();
                  window.location.href = 'https://eclogin.cafe24.com/Shop';
                }}
              >
                <p className='h6 fc-gray-800'>{t('login.goToCafe24')}</p>
              </button>
              <div className='spacing-8' />
              <button
                type='button'
                className={loginStyle.Login__DemoButton}
                onClick={(e) => {
                  e.preventDefault();
                  window.location.href = 'https://waddlelab.cafe24.com/';
                }}
              >
                <p className='h6 fc-gray-800'>{t('login.tryDemo')}</p>
              </button>
            </>
          }
        </div>
      </div>
    </>
  );
};

export default Login;
