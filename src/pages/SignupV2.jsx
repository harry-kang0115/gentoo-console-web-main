import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePostHogTracking } from '../hooks/usePostHogTracking';
import signupStyle from '../style/signup.module.scss';

const INITIAL_SIGNUP_STEP = 1;

const SignupV2 = () => {
  const { trackPageView, TRACKING_EVENTS } = usePostHogTracking();
  const [currentSignupStep, setCurrentSignupStep] = useState(INITIAL_SIGNUP_STEP);

  useEffect(() => {
    trackPageView?.(TRACKING_EVENTS.user.SIGNUP_V2);
  }, [trackPageView, TRACKING_EVENTS]);

  const handleStepChange = (step) => {
    setCurrentSignupStep(step);
  };

  if (currentSignupStep === 1) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        <TermsOfServiceStep onContinue={() => handleStepChange(2)} />
      </div>
    );
  } else if (currentSignupStep === 2) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        <PhoneInputStep onBack={() => handleStepChange(1)} />
      </div>
    );
  }

  return null;
};

const TermsOfServiceStep = ({ onContinue }) => {
  const [isAgreeTermsOfService, setIsAgreeTermsOfService] = useState(false);
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();

  const handleTermsOfService = () => {
    setIsAgreeTermsOfService(!isAgreeTermsOfService);
  };

  const handleContinue = () => {
    if (isAgreeTermsOfService) {
      trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_consented`);
      onContinue();
    }
  };

  return (
    <div className={signupStyle.SignupV2__Container}>
      <div className={signupStyle.SignupV2__Card}>
        <div className={signupStyle.SignupV2__Header}>
          <img src='/img/units/gentoo-symbol-v2.png' width={32} height={32} alt='gentoo-symbol' />
          <div className='spacing-16' />
          <h2 className='h4 fc-gray-700'>AI 점원 젠투의</h2>
          <h2 className='h4 fc-gray-700'>모든 기능을 무료로 체험해보세요</h2>
        </div>
        <div className='spacing-24' />
        <div className={signupStyle.SignupV2__Consent}>
          <div className={signupStyle.SignupV2__Checkbox}>
            <img
              src={isAgreeTermsOfService ? '/img/units/checkcircle-active-select.png' : '/img/units/checkcircle-disabled.png'}
              width={20}
              height={20}
              onClick={handleTermsOfService}
              alt='privacy-consent'
            />
          </div>
          <p className='h10 fc-gray-700'>
            상담을 위한{' '}
            <a
              href='https://www.gentooai.com/?mode=privacy'
              className='h9 fc-gray-700'
              style={{ textDecoration: 'underline' }}
              target='_blank'
              rel='noopener noreferrer'
            >
              개인정보처리방침
            </a>{' '}
            동의 (필수)
          </p>
        </div>
        <div className='spacing-24' />
        <button
          className={`${signupStyle.SignupV2__Button} ${isAgreeTermsOfService ? signupStyle.SignupV2__Button__active : signupStyle.SignupV2__Button__disabled}`}
          onClick={handleContinue}
          disabled={!isAgreeTermsOfService}
        >
          <span className={isAgreeTermsOfService ? 'h6 fc-white' : 'h6 fc-gray-500'}>계속하기</span>
        </button>
      </div>
    </div>
  );
};

const PhoneInputStep = ({ onBack }) => {
  const [phoneNumberInput, setPhoneNumberInput] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();

  const handlePhoneInputChange = (e) => {
    const value = e.target.value;
    setPhoneNumberInput(value);

    const regexPhoneStartsWith010And11Digits = /^010[0-9]{8}$/;
    setIsPhoneValid(regexPhoneStartsWith010And11Digits.test(value));
  };

  const handleContinue = () => {
    if (isPhoneValid) {
      // TODO: 실제 회원가입 로직 구현
      trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_completed`, { phoneNumber: phoneNumberInput });
    }
  };

  const handleSkip = () => {
    // TODO: 건너뛰기 로직 구현
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_skipped`);
  };

  return (
    <div className={signupStyle.SignupV2__Container}>
      <div className={signupStyle.SignupV2__Card}>
        <div className={signupStyle.SignupV2__Header}>
          <div className={signupStyle.SignupV2__Header__Top}>
            <img src='/img/units/gentoo-symbol-v2.png' width={32} height={32} alt='gentoo-symbol' />
            <button
              className={signupStyle.SignupV2__SkipButton}
              onClick={handleSkip}
            >
              <span className='h7 fc-gray-600'>건너뛰기</span>
            </button>
          </div>
          <div className='spacing-16' />
          <h2 className='h4 fc-gray-700'>AI 점원이 생성되면 알려드릴게요.</h2>
          <h2 className='h4 fc-gray-700'>연락처를 남겨주세요</h2>
          <div className='spacing-8' />
        </div>
        <div className='spacing-24' />
        <div className={signupStyle.SignupV2__InputSection}>
          <label className='h11 fc-gray-600'>연락처(-제외)</label>
          <div className='spacing-8' />
          <div className={signupStyle.SignupV2__InputWrapper}>
            <input
              type='text'
              placeholder='01012341234'
              value={phoneNumberInput}
              onChange={handlePhoneInputChange}
              className={signupStyle.SignupV2__Input}
            />
          </div>
        </div>
        <div className='spacing-24' />
        <div className={signupStyle.SignupV2__ButtonGroup}>
          <button
            className={`${signupStyle.SignupV2__Button} ${isPhoneValid ? signupStyle.SignupV2__Button__active : signupStyle.SignupV2__Button__disabled}`}
            onClick={handleContinue}
            disabled={!isPhoneValid}
          >
            <span className='h6 fc-white'>무료로 시작하기 →</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignupV2;
