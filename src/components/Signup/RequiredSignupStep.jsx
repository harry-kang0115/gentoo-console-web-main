import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import signupStyle from '../../style/signup.module.scss';
import IconCheckCircle from '../Units/IconCheckCircle';
import { EMAIL_REGEX, PRIVACY_POLICY_URL } from './constants/signupConfig';
import { signupV2 } from '../../apis/api/auth/api';
import { InfoModal } from '../Units/Modal';
import ReactDOM from 'react-dom';

const RequiredSignupStep = ({ mallId, signupUser, setSignupUser, onContinue, provider, partnerIdRef }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();
  const [isAgreePrivacyPolicy, setIsAgreePrivacyPolicy] = useState(true);
  // const [isAgreeInitialAutoDeploy, setIsAgreeInitialAutoDeploy] = useState(true);
  const [alternativeEmail, setAlternativeEmail] = useState({
    isRequired: false,
    value: '',
    error: '',
  });
  const [isErrorModalVisible, setIsErrorModalVisible] = useState(false);
  const [isLoadingSignup, setIsLoadingSignup] = useState(false);

  const handlePrivacyPolicy = () => {
    const valueToChange = !isAgreePrivacyPolicy;
    setSignupUser((prev) => ({ ...prev, tosAgree: valueToChange }));
    setIsAgreePrivacyPolicy(valueToChange);
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_toggle`, { valueToChange });
  };
  // const handleInitialAutoDeploy = () => {
  //   const valueToChange = !isAgreeInitialAutoDeploy;
  //   setSignupUser((prev) => ({ ...prev, isInitialAutoDeploy: valueToChange }));
  //   setIsAgreeInitialAutoDeploy(valueToChange);
  //   trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_auto_deploy_toggle`, { valueToChange });
  // };

  const handleSignupConfirm = async () => {
    if (!isAgreePrivacyPolicy) {
      trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_agreed`, signupUser);
      return;
    }

    if (isLoadingSignup) return;

    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_confirmed`, signupUser);

    let payload = signupUser;
    if (alternativeEmail.isRequired) {
      const signupEmail = alternativeEmail.value.trim();

      if (!EMAIL_REGEX.test(signupEmail)) {
        setAlternativeEmail((prev) => ({
          ...prev,
          error: t('signupV2.requiredStep.emailFormatError'),
        }));
        return;
      }
      setAlternativeEmail((prev) => ({ ...prev, error: '' }));
      payload = { ...signupUser, email: signupEmail };
    }

    setIsLoadingSignup(true);
    try {
      if (provider === 'cafe24') {
        const res = await signupV2(provider, mallId, payload, trackEvent, TRACKING_EVENTS);

        if (res?.success) {
          partnerIdRef.current = res.partnerId;
          trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_signup_completed`, res, payload);
          onContinue();
        } else {
          if (res?.code === 'EMAIL_DUPLICATED') {
            setAlternativeEmail((prev) => ({
              ...prev,
              isRequired: true,
              error: t('signupV2.requiredStep.emailDuplicateError', { email: signupUser.email }),
            }));
          } else {
            setIsErrorModalVisible(true);
          }
        }
      } else if (provider === 'godomall') {
        const res = await signupV2(provider, mallId, payload, trackEvent, TRACKING_EVENTS);

        if (res?.success) {
          partnerIdRef.current = res.partnerId;
          trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_signup_completed`, res, payload);
          onContinue();
        }
        else {
          if (res?.code === 'EMAIL_DUPLICATED') {
            setAlternativeEmail((prev) => ({
              ...prev,
              isRequired: true,
              error: t('signupV2.requiredStep.emailDuplicateError', { email: signupUser.email })
            }));
          } else {
            setIsErrorModalVisible(true);
          }
        }
      } else {
        // other providers can be added later
      }
    } catch (error) {
      trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_signup_failed`, { message: error?.message });
      setIsErrorModalVisible(true);
    } finally {
      setIsLoadingSignup(false);
    }
  };

  return (
    <div className={signupStyle.SignupV2__Container}>
      <div className={signupStyle.SignupV2__Card}>
        <div className={signupStyle.SignupV2__Header}>
          <img src='/img/units/gentoo-symbol-v2.png' width={32} height={32} alt='gentoo-symbol' />
          <div className='spacing-16' />
          <h2 className='h4 fc-gray-700'>{t('signupV2.requiredStep.title1')}</h2>
          <h2 className='h4 fc-gray-700'>{t('signupV2.requiredStep.title2')}</h2>
        </div>
        <div className='spacing-24' />
        <div className={signupStyle.SignupV2__Consent}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div className={signupStyle.SignupV2__Checkbox}>
              <IconCheckCircle
                onClick={handlePrivacyPolicy}
                fill={isAgreePrivacyPolicy ? '#222222' : '#C0C0C0'}
                stroke={isAgreePrivacyPolicy ? '#000' : '#C0C0C0'}
              />
            </div>
            <p className='h10 fc-gray-700'>
              {t('signupV2.requiredStep.privacyConsent')}{' '}
              <a
                href={PRIVACY_POLICY_URL}
                className='h9 fc-gray-700'
                style={{ textDecoration: 'underline' }}
                target='_blank'
                rel='noopener noreferrer'
              >
                {t('signupV2.requiredStep.privacyPolicy')}
              </a>{' '}
              {t('signupV2.requiredStep.privacyRequired')}
            </p>
          </div>
          {/* <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div className={signupStyle.SignupV2__Checkbox}>
              <IconCheckCircle
                onClick={handleInitialAutoDeploy}
                fill={isAgreeInitialAutoDeploy ? '#222222' : '#C0C0C0'}
                stroke={isAgreeInitialAutoDeploy ? '#000' : '#C0C0C0'}
              />
            </div>
            <p className='h10 fc-gray-700'>
              {t('signupV2.requiredStep.autoDeployConsent')}
            </p>
          </div> */}
        </div>
        {alternativeEmail.isRequired && (
          <>
            <div className='spacing-16' />
            <div className={signupStyle.SignupV2__InputSection}>
              <label htmlFor='alternativeEmailInput' className='h11 fc-gray-600'>
                {t('signupV2.requiredStep.emailLabel')}
              </label>
              <div className='spacing-8' />
              <div className={signupStyle.SignupV2__InputWrapper}>
                <input
                  id='alternativeEmailInput'
                  type='email'
                  placeholder={t('signupV2.requiredStep.emailPlaceholder')}
                  value={alternativeEmail.value}
                  onChange={(e) =>
                    setAlternativeEmail((prev) => ({ ...prev, value: e.target.value }))
                  }
                  className={signupStyle.SignupV2__Input}
                />
              </div>
              {alternativeEmail.error && (
                <div className={signupStyle.SignupV2__ErrorMsg}>
                  <div className={signupStyle.SignupV2__IconMsg}>
                    <img
                      src='/img/units/input-error.png'
                      width={13}
                      height={13}
                      alt='input-error'
                    />
                    <p className='h13 fc-warning'>{alternativeEmail.error}</p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
        <div className='spacing-24' />
        <button
          type='button'
          className={`${signupStyle.SignupV2__Button} ${isAgreePrivacyPolicy && !isLoadingSignup ? signupStyle.SignupV2__Button__active : signupStyle.SignupV2__Button__disabled}`}
          onClick={handleSignupConfirm}
          disabled={!isAgreePrivacyPolicy || isLoadingSignup}
        >
          {isLoadingSignup ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <div
                style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  borderTop: '2px solid #ffffff',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }}
              />
              <span className='h6 fc-white'>{t('signupV2.requiredStep.loadingButton')}</span>
            </div>
          ) : (
            <span className='h6 fc-white'>{t('signupV2.requiredStep.continueButton')}</span>
          )}
        </button>
      </div>
      {isErrorModalVisible &&
        ReactDOM.createPortal(
          <div
            style={{
              position: 'fixed',
              top: '0',
              left: '0',
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <InfoModal
              title='쇼핑몰 정보를 가져오지 못했어요'
              subText={
                <div>
                  <p className='h7 fc-gray-700'>필수 정보가 없어 가입이 완료되지 않았어요. 직접 입력하기 위한 회원가입 페이지로 이동합니다.</p>
                  <div className='spacing-8' />
                </div>
              }
              confirmText='이동하기'
              setIsModalVisible={setIsErrorModalVisible}
              onConfirm={() => {
                navigate('/signup');
              }}
            />
          </div>,
          document.body,
        )}
    </div>
  );
};

export default RequiredSignupStep;
