import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import signupStyle from '../../style/signup.module.scss';
import IconCheckCircle from '../Units/IconCheckCircle';
import { PRIVACY_POLICY_URL } from './constants/signupConfig';
// import { signupV2 } from './apis/authApi'; // TODO: 실제 가입 로직 구현시 사용

const RequiredSignupStep = ({ mallId, signupUser, onContinue, provider, partnerIdRef }) => {
  const { t } = useTranslation();
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();
  const [isAgreePrivacyPolicy, setIsAgreePrivacyPolicy] = useState(true);
  const [needsEmailInput, setNeedsEmailInput] = useState(false);
  const [emailOverride, setEmailOverride] = useState('');
  const [emailError, setEmailError] = useState('');

  const handlePrivacyPolicy = () => {
    setIsAgreePrivacyPolicy(!isAgreePrivacyPolicy);
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_toggle`, { isAgreePrivacyPolicy });
  };

  const handleSignupConfirm = async () => {
    console.log(t('signupV2.requiredStep.signupLog'));
    onContinue();
    return;
    // TODO: Implement actual signup logic
    // if (!isAgreePrivacyPolicy) {
    //   trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_agreed`, signupUser);
    //   return;
    // }

    // // Prepare payload (override email when needed)
    // let payload = signupUser;
    // if (needsEmailInput) {
    //   const candidate = emailOverride.trim();
    //   if (!EMAIL_REGEX.test(candidate)) {
    //     setEmailError('올바른 형식의 이메일 주소를 입력해 주세요');
    //     return;
    //   }
    //   setEmailError('');
    //   payload = { ...signupUser, email: candidate };
    // }

    // trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_agreed`, payload);
    // try {
    //   if (provider === 'cafe24') {
    //     const res = await signupV2(mallId, payload, trackEvent, TRACKING_EVENTS);
    //     if (res?.success) {
    //       partnerIdRef.current = res.partnerId;
    //       trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_signup_completed`, res, payload);
    //       onContinue();
    //     } else {
    //       // Duplicate email handling
    //       if (res?.code === 'EMAIL_DUPLICATED') {
    //         setNeedsEmailInput(true);
    //         setEmailError('중복된 이메일 입니다. 다른 이메일을 입력해 주세요');
    //       } else {
    //         console.error(res?.error || res);
    //       }
    //     }
    //   } else {
    //     // other providers can be added later
    //   }
    // } catch (error) {
    //   trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_signup_failed`, { message: error?.message });
    //   console.error(error);
    // }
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

        {needsEmailInput && (
          <>
            <div className='spacing-16' />
            <div className={signupStyle.SignupV2__InputSection}>
              <label htmlFor='emailInput' className='h11 fc-gray-600'>
                {t('signupV2.requiredStep.emailLabel')}
              </label>
              <div className='spacing-8' />
              <div className={signupStyle.SignupV2__InputWrapper}>
                <input
                  id='emailInput'
                  type='email'
                  placeholder={t('signupV2.requiredStep.emailPlaceholder')}
                  value={emailOverride}
                  onChange={(e) => setEmailOverride(e.target.value)}
                  className={signupStyle.SignupV2__Input}
                />
              </div>
              {emailError && (
                <div className={signupStyle.SignupV2__ErrorMsg}>
                  <div className={signupStyle.SignupV2__IconMsg}>
                    <img
                      src='/img/units/input-error.png'
                      width={13}
                      height={13}
                      alt='input-error'
                    />
                    <p className='h13 fc-warning'>{emailError}</p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        <div className='spacing-24' />
        <button
          type='button'
          className={`${signupStyle.SignupV2__Button} ${isAgreePrivacyPolicy ? signupStyle.SignupV2__Button__active : signupStyle.SignupV2__Button__disabled}`}
          onClick={handleSignupConfirm}
          disabled={!isAgreePrivacyPolicy}
        >
          <span className='h6 fc-white'>{t('signupV2.requiredStep.continueButton')}</span>
        </button>
      </div>
    </div>
  );
};

export default RequiredSignupStep;
