import { useEffect, useState, useRef } from 'react';
import { usePostHogTracking } from '../hooks/usePostHogTracking';
import signupStyle from '../style/signup.module.scss';
import IconCheckCircle from '../components/Units/IconCheckCircle';
import {
  getCafe24AccessTokenByMallId,
  getCafe24StoreByMallId,
  login,
  // signupV2,
  updatePartnerInfo,
} from '../apis/api/auth/api';
import { storeInitData } from '../apis/services/init';
import { useQueryClient } from '@tanstack/react-query';
import { fetchTutorialStatus } from '../apis/services/queries/tutorialQueries';
import { useNavigate } from 'react-router-dom';
import { stripHyphens } from '../apis/services/utils.jsx';
import { TUTORIAL_PARTNER_TYPES } from '../components/Tutorial/constants/tutorialConfig';

const INITIAL_SIGNUP_STEP = 1;
const INITIAL_PASSWORD = '12345';
const INITIAL_SIGNUP_USER = {
  provider: '',
  email: '',
  password: INITIAL_PASSWORD,
  partnerCompanyName: '',
  mallUrl: '',
  manager: '',
  phoneNumber: '',
  tosVersion: '',
  tosAgree: true,
};

const SignupV2 = () => {
  const { trackPageView, trackEvent, TRACKING_EVENTS } = usePostHogTracking();
  const [currentSignupStep, setCurrentSignupStep] = useState(INITIAL_SIGNUP_STEP);
  const [signupUser, setSignupUser] = useState(INITIAL_SIGNUP_USER);
  const redirectedSignupUser = JSON.parse(sessionStorage.getItem('accountObj'));
  const provider = redirectedSignupUser?.provider;
  const mallId = redirectedSignupUser?.mallId;
  const partnerIdRef = useRef(null);

  useEffect(() => {
    trackPageView?.(TRACKING_EVENTS.user.SIGNUP_V2);
  }, [trackPageView, TRACKING_EVENTS]);

  useEffect(() => {
    if (provider === 'cafe24') {
      const getCafe24AccessToken = async () => {
        try {
          const mallId = redirectedSignupUser.mallId;
          if (mallId) {
            const res = await getCafe24AccessTokenByMallId(mallId);
            const storeInfo = await getCafe24StoreByMallId(mallId, res.accessToken);
            if (import.meta.env.VITE_ENV === 'development') {
              console.log('storeInfo', storeInfo);
            }
            const {
              email,
              mall_url: mallUrl,
              phone: phoneNumber,
              company_name: partnerCompanyName,
              president_name: manager,
              base_domain: baseDomain,
            } = storeInfo.store;
            const normalizedMallUrl =
              mallUrl && mallUrl.trim() !== ''
                ? mallUrl
                : baseDomain
                  ? baseDomain.startsWith('http')
                    ? baseDomain
                    : `https://${baseDomain}`
                  : '';
            const signupPayload = {
              ...signupUser,
              provider: 'cafe24',
              email,
              mallUrl: normalizedMallUrl,
              phoneNumber: stripHyphens(phoneNumber),
              partnerCompanyName,
              manager,
            };
            setSignupUser(signupPayload);
            trackSignupV2Entry(signupPayload);
          }
        } catch (error) {
          console.error(error);
        }
      };
      getCafe24AccessToken();
    }
    if (provider === 'godomall') {
      console.log('godomall signup');
    }
  }, [provider]);

  const trackSignupV2Entry = (signupPayload) => {
    const { provider, email, mallUrl, phoneNumber, partnerCompanyName, manager } = signupPayload;
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_entry`, {
      provider,
      email,
      mallUrl,
      phoneNumber,
      partnerCompanyName,
      manager,
    });
  };

  const handleClickNextStep = () => {
    setCurrentSignupStep((prevStep) => prevStep + 1);
  };

  if (currentSignupStep === 1) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        <PrivacyPolicyStep
          mallId={mallId}
          signupUser={signupUser}
          onContinue={handleClickNextStep}
          provider={provider}
          partnerIdRef={partnerIdRef}
        />
      </div>
    );
  }

  if (currentSignupStep === 2) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        <PhoneInputStep
          signupUser={signupUser}
          provider={provider}
          mallId={mallId}
          partnerIdRef={partnerIdRef}
        />
      </div>
    );
  }

  return null;
};

const PrivacyPolicyStep = ({ mallId, signupUser, onContinue, provider, partnerIdRef }) => {
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();
  const [isAgreePrivacyPolicy, setIsAgreePrivacyPolicy] = useState(true);
  const [needsEmailInput, setNeedsEmailInput] = useState(false);
  const [emailOverride, setEmailOverride] = useState('');
  const [emailError, setEmailError] = useState('');

  const emailRegex = /^[a-zA-Z0-9+\-_.]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

  const handlePrivacyPolicy = () => {
    setIsAgreePrivacyPolicy(!isAgreePrivacyPolicy);
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_toggle`, { isAgreePrivacyPolicy });
  };

  const handleSignupConfirm = async () => {
    console.log('가입');
    onContinue();
    return;
    // if (!isAgreePrivacyPolicy) {
    //   trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_agreed`, signupUser);
    //   return;
    // }

    // // Prepare payload (override email when needed)
    // let payload = signupUser;
    // if (needsEmailInput) {
    //   const candidate = emailOverride.trim();
    //   if (!emailRegex.test(candidate)) {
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

        {needsEmailInput && (
          <>
            <div className='spacing-16' />
            <div className={signupStyle.SignupV2__InputSection}>
              <label htmlFor='emailInput' className='h11 fc-gray-600'>
                이메일(ID)
              </label>
              <div className='spacing-8' />
              <div className={signupStyle.SignupV2__InputWrapper}>
                <input
                  id='emailInput'
                  type='email'
                  placeholder='abc@email.com'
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
          <span className='h6 fc-white'>계속하기</span>
        </button>
      </div>
    </div>
  );
};

const PhoneInputStep = ({ signupUser, partnerIdRef }) => {
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();
  const [phoneNumberInput, setPhoneNumberInput] = useState('');
  const [isPhoneNumberValid, setIsPhoneNumberValid] = useState(false);
  const [phoneErrorMessage, setPhoneErrorMessage] = useState('');
  const [phoneHelperText, setPhoneHelperText] = useState('');
  const [inputState, setInputState] = useState('neutral');
  const phoneInputRef = useRef(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    if (phoneInputRef.current) {
      phoneInputRef.current.focus();
    }
    updateHelperText('', false, false);
  }, []);

  const resetPhoneErrorMessage = () => {
    setPhoneErrorMessage('');
  };

  const updateHelperText = (value, isValid, hasError) => {
    if (hasError) {
      setPhoneHelperText('');
      setInputState('error');
      return;
    }

    if (!value) {
      setPhoneHelperText('010으로 시작하는 11자리 번호를 입력하세요');
      setInputState('neutral');
      return;
    }

    if (isValid) {
      setPhoneHelperText('✓ 올바른 형식입니다');
      setInputState('success');
      return;
    }

    if (value.length < 11) {
      setPhoneHelperText('010으로 시작하는 11자리 번호를 입력하세요');
      setInputState('assistive');
      return;
    }

    if (value.length === 11 && !value.startsWith('010')) {
      setPhoneHelperText('010으로 시작하는 번호를 입력하세요');
      setInputState('assistive');
      return;
    }

    setPhoneHelperText('');
    setInputState('neutral');
  };

  const validatePhoneNumber = (value) => {
    if (!value) {
      resetPhoneErrorMessage();
      setIsPhoneNumberValid(false);
      updateHelperText(value, false, false);
      return;
    }

    const hasNonNumericCharacters = !/^[0-9]+$/.test(value);
    if (hasNonNumericCharacters) {
      setPhoneErrorMessage('숫자만 입력해 주세요');
      setIsPhoneNumberValid(false);
      updateHelperText(value, false, true);
      return;
    }

    const isTooLong = value.length > 11;
    if (isTooLong) {
      setPhoneErrorMessage('올바른 형식으로 입력해 주세요');
      setIsPhoneNumberValid(false);
      updateHelperText(value, false, true);
      return;
    }

    const isExactly11Digits = value.length === 11;
    if (isExactly11Digits) {
      const startsWith010 = value.startsWith('010');
      if (startsWith010) {
        resetPhoneErrorMessage();
        setIsPhoneNumberValid(true);
        updateHelperText(value, true, false);
        return;
      }
    }

    resetPhoneErrorMessage();
    setIsPhoneNumberValid(false);
    updateHelperText(value, false, false);
  };
  const handlePhoneInputChange = (e) => {
    const value = e.target.value;
    setPhoneNumberInput(value);
    validatePhoneNumber(value);
  };
  const handleContinue = async () => {
    if (isPhoneNumberValid) {
      trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2_PHONE_NUMBER_UPDATED}`, {
        phoneNumber: phoneNumberInput,
      });
      try {
        await updatePartnerInfo(partnerIdRef.current, {
          managerPhoneNumber: phoneNumberInput,
        });
        await loginAndNavigateConsole();
      } catch (error) {
        console.error(error);
      }
    }
  };
  const handleSkip = async () => {
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2_PHONE_NUMBER_UPDATED}_skipped`);
    await loginAndNavigateConsole();
  };
  const loginAndNavigateConsole = async () => {
    const res = await login(signupUser.email, signupUser.password);

    if (res.partnerId === undefined) {
      return alert('아이디 또는 비밀번호를 다시 확인하세요.');
    }

    if (res.partnerId) {
      sessionStorage.setItem('ptid', res.partnerId);
      storeInitData(res);

      if (TUTORIAL_PARTNER_TYPES.includes(res.partnerType)) {
        const { data, progress } = await fetchTutorialStatus({
          queryClient,
          partnerId: res.partnerId,
        });
        console.log('data', data);
        console.log('progress', progress);
        if (progress === 100 && data?.stepUpdate === false) {
          navigate('/home');
        } else {
          navigate('/home/tutorial');
        }
      } else {
        navigate('/home');
      }
    }
  };

  return (
    <div className={signupStyle.SignupV2__Container}>
      <div className={signupStyle.SignupV2__Card}>
        <div className={signupStyle.SignupV2__Header}>
          <div className={signupStyle.SignupV2__Header__Top}>
            <img src='/img/units/gentoo-symbol-v2.png' width={32} height={32} alt='gentoo-symbol' />
            <button type='button' className={signupStyle.SignupV2__SkipButton} onClick={handleSkip}>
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
          <label htmlFor='phoneNumberInput' className='h11 fc-gray-600'>
            연락처 (- 제외)
          </label>
          <div className='spacing-8' />
          <div className={signupStyle.SignupV2__InputWrapper}>
            <input
              id='phoneNumberInput'
              ref={phoneInputRef}
              type='text'
              placeholder='01012341234'
              value={phoneNumberInput}
              onChange={handlePhoneInputChange}
              className={`${signupStyle.SignupV2__Input} ${
                inputState === 'error'
                  ? signupStyle.SignupV2__Input__error
                  : inputState === 'success'
                    ? signupStyle.SignupV2__Input__success
                    : ''
              }`}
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
          {phoneHelperText && (
            <div className={signupStyle.SignupV2__HelperMsg}>
              <p className={`h13 ${inputState === 'success' ? 'fc-positive-900' : 'fc-gray-400'}`}>
                {phoneHelperText}
              </p>
            </div>
          )}
        </div>
        <div className='spacing-24' />
        <div className={signupStyle.SignupV2__ButtonGroup}>
          <button
            type='button'
            className={`${signupStyle.SignupV2__Button} ${isPhoneNumberValid ? signupStyle.SignupV2__Button__active : signupStyle.SignupV2__Button__disabled}`}
            onClick={handleContinue}
            disabled={!isPhoneNumberValid}
          >
            <span className='h6 fc-white'>무료로 시작하기 →</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignupV2;
