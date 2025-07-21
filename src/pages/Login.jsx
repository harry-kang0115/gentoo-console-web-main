import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { login } from '../apis/api/auth/api';
import { fetchExperimentInfo } from '../apis/services/create/api';
import { getTutorialStatus } from '../apis/api/tutorial/api';
import { storeInitData } from '../apis/services/init';
import { DefaultButton } from '../components/Units/Button';
import { InputField } from '../components/Units/InputField';
import loginStyle from '../style/login.module.css';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import i18n from '../i18n.jsx';
import { usePostHogTracking, TRACKING_EVENTS } from '../hooks/usePostHogTracking';

const Login = (props) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { trackEvent, identifyUser } = usePostHogTracking();
  const queryClient = useQueryClient();
  const [inputId, setInputId] = useState('');
  const [inputPW, setInputPW] = useState('');
  const [searchParams] = useSearchParams();
  const lang = searchParams.get('lang') || 'ko';

  useEffect(() => {
    if (lang) {
      localStorage.setItem('lang', lang);
      i18n.changeLanguage(lang);
    }
  }, [lang]);

  const handleInputId = (e) => {
    setInputId(e.target.value);
  };

  const handleInputPW = (e) => {
    setInputPW(e.target.value);
  };

  const handleEnter = (key) => {
    if (key === 'Enter') {
      if (inputId === '') {
        alert(t('login.emailRequired'));
      } else if (inputPW === '') {
        alert(t('login.passwordRequired'));
      } else {
        handleLogin();
      }
    }
  };

  const handleLogin = () => {
    login(inputId, inputPW)
      .then((res) => {
        if (res.statusCode === 302) {
          window.location.href = res.url;
        } else if (res.statusCode === 400) {
          alert(t('login.loginFailed'));
          trackEvent(TRACKING_EVENTS.ERROR_OCCURRED, {
            error_context: 'login_failed',
            error_message: 'Invalid credentials',
          });
        } else {
          storeInitData(res);
          sessionStorage.setItem('email', inputId);
          const partnerType = res.partnerType;
          const partnerId = res.partnerId;
          
          // 사용자 식별 및 로그인 성공 트래킹
          identifyUser(partnerId, {
            email: inputId,
            partner_type: partnerType,
            plan_type: res.planType,
          });
          
          trackEvent(TRACKING_EVENTS.USER_LOGIN, {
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
              /* function (callback) {
                fetchJwtToken()
                  .then(token => {
                    callback(token)
                  })
                  .catch(error => {
                    console.error('Failed to fetch new JWT:', error);
                  });
              }, */
              function (callback) {
                callback(res.zendeskJwtToken);
              },
              function loginCallback(error) {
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
          // Prefetch tutorial data for shopify and cafe24 partners
          if (partnerType === 'shopify' || partnerType === 'cafe24') {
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
      .catch((error) => alert(error));
  };

  return (
    <>
      <div className={loginStyle.Login__Container}>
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
