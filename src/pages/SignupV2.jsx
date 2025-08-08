import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePostHogTracking } from '../hooks/usePostHogTracking';
import signupStyle from '../style/signup.module.scss';
import IconCheckCircle from '../components/Units/IconCheckCircle';

const INITIAL_SIGNUP_STEP = 1;

const SignupV2 = () => {
  const { trackPageView, TRACKING_EVENTS } = usePostHogTracking();
  const [currentSignupStep, setCurrentSignupStep] = useState(INITIAL_SIGNUP_STEP);

  useEffect(() => {
    trackPageView?.(TRACKING_EVENTS.user.SIGNUP_V2);
  }, [trackPageView, TRACKING_EVENTS]);

  const handleClickNextStep = () => {
    setCurrentSignupStep((prevStep) => prevStep + 1);
  };

  if (currentSignupStep === 1) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        <PrivacyPolicyStep onContinue={handleClickNextStep} />
      </div>
    );
  }

  if (currentSignupStep === 2) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        <PhoneInputStep />
      </div>
    );
  }

  return null;
};

const PrivacyPolicyStep = ({ onContinue }) => {
  const [isAgreePrivacyPolicy, setIsAgreePrivacyPolicy] = useState(true);
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();

  const handlePrivacyPolicy = () => {
    setIsAgreePrivacyPolicy(!isAgreePrivacyPolicy);
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_toggle`, { isAgreePrivacyPolicy });
  };

  const handleSignupConfirm = () => {
    if (isAgreePrivacyPolicy) {
      trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_agreed`);
      onContinue();
      // 가입 트리거 걸기 (새로운 컨트롤러)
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
            <IconCheckCircle
              onClick={handlePrivacyPolicy}
              fill={isAgreePrivacyPolicy ? '#222222' : '#C0C0C0'}
              stroke={isAgreePrivacyPolicy ? '#000' : '#C0C0C0'}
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
          className={`${signupStyle.SignupV2__Button} ${isAgreePrivacyPolicy ? signupStyle.SignupV2__Button__active : signupStyle.SignupV2__Button__disabled}`}
          onClick={handleSignupConfirm}
          disabled={!isAgreePrivacyPolicy}
        >
          <span className={isAgreePrivacyPolicy ? 'h6 fc-white' : 'h6 fc-gray-500'}>계속하기</span>
        </button>
      </div>
    </div>
  );
};

const PhoneInputStep = () => {
  const [phoneNumberInput, setPhoneNumberInput] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [phoneErrorMessage, setPhoneErrorMessage] = useState('');
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();
  const phoneInputRef = useRef(null);

  useEffect(() => {
    if (phoneInputRef.current) {
      phoneInputRef.current.focus();
    }
  }, []);

  const resetPhoneErrorMessage = () => {
    setPhoneErrorMessage('');
  };

  const validatePhoneNumber = (value) => {
    if (!value) {
      resetPhoneErrorMessage();
      setIsPhoneValid(false);
      return;
    }

    const hasNonNumericCharacters = !/^[0-9]+$/.test(value);
    if (hasNonNumericCharacters) {
      setPhoneErrorMessage('숫자만 입력해 주세요');
      setIsPhoneValid(false);
      return;
    }

    const isIncompleteInput = value.length >= 1 && value.length <= 9;
    if (isIncompleteInput) {
      resetPhoneErrorMessage();
      setIsPhoneValid(false);
      return;
    }

    const isNearComplete = value.length >= 10 && value.length <= 11;
    if (isNearComplete) {
      const startsWith010 = value.startsWith('010');
      if (!startsWith010) {
        setPhoneErrorMessage('연락처를 올바르게 입력해 주세요');
        setIsPhoneValid(false);
        return;
      }

      const isExactly10Digits = value.length === 10;
      if (isExactly10Digits) {
        resetPhoneErrorMessage();
        setIsPhoneValid(false);
        return;
      }

      const isExactly11Digits = value.length === 11;
      if (isExactly11Digits) {
        resetPhoneErrorMessage();
        setIsPhoneValid(true);
        return;
      }
    }

    const isTooLong = value.length > 11;
    if (isTooLong) {
      setPhoneErrorMessage('연락처를 올바르게 입력해 주세요');
      setIsPhoneValid(false);
      return;
    }
  };

  const handlePhoneInputChange = (e) => {
    const value = e.target.value;
    setPhoneNumberInput(value);
    validatePhoneNumber(value);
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
  // https://dev-console.gentooai.com/?isRedirect=true&provider=cafe24&mallId=y6company&userId=y6company&isPartner=true&partnerld=6889c78b02f0e1e4d72979b6&...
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
              ref={phoneInputRef}
              type='text'
              placeholder='01012341234'
              value={phoneNumberInput}
              onChange={handlePhoneInputChange}
              className={`${signupStyle.SignupV2__Input} ${phoneErrorMessage ? signupStyle.SignupV2__Input__error : ''}`}
            />
          </div>
          {phoneErrorMessage && (
            <div className={signupStyle.SignupV2__ErrorMsg}>
              <div className={signupStyle.SignupV2__IconMsg}>
                <img src='/img/units/input-error.png' width={13} height={13} alt='input-error' />
                <p className='h13 fc-warning'>{phoneErrorMessage}</p>
              </div>
            </div>
          )}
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

