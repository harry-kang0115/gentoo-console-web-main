import { useEffect, useState, useRef } from 'react';
import { usePostHogTracking } from '../hooks/usePostHogTracking';
import signupStyle from '../style/signup.module.scss';
import IconCheckCircle from '../components/Units/IconCheckCircle';
import {
  getCafe24AccessTokenByMallId,
  getCafe24StoreByMallId,
  login,
  signupV2,
  updatePartnerInfo,
} from '../apis/api/auth/api';
import { storeInitData } from '../apis/services/init';
import { useQueryClient } from '@tanstack/react-query';
import { fetchTutorialStatus } from '../apis/services/queries/tutorialQueries';
import { useNavigate } from 'react-router-dom';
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
  console.log('redirectedSignupUser', redirectedSignupUser);
  const provider = redirectedSignupUser?.provider;
  const mallId = redirectedSignupUser?.mallId;

  useEffect(() => {
    trackPageView?.(TRACKING_EVENTS.user.SIGNUP_V2);
  }, [trackPageView, TRACKING_EVENTS]);

  useEffect(() => {
    console.log('SignupV2 effect', 'provider', provider);
    if (provider === 'cafe24') {
      const getCafe24AccessToken = async () => {
        try {
          const mallId = redirectedSignupUser.mallId;
          if (mallId) {
            const res = await getCafe24AccessTokenByMallId(mallId);
            console.log('accessToken', res.accessToken);
            const storeInfo = await getCafe24StoreByMallId(mallId, res.accessToken);
            console.log('storeInfo', storeInfo);
            const {
              email,
              mall_url: mallUrl,
              phone: phoneNumber,
              company_name: partnerCompanyName,
              president_name: manager,
              base_domain: baseDomain,
            } = storeInfo.store;
            const normalizedMallUrl = (mallUrl && mallUrl.trim() !== '')
              ? mallUrl
              : (baseDomain ? (baseDomain.startsWith('http') ? baseDomain : `https://${baseDomain}`) : '');
            const signupPayload = {
              ...signupUser,
              provider: 'cafe24',
              email,
              mallUrl: normalizedMallUrl,
              phoneNumber,
              partnerCompanyName,
              manager,
            };
            console.log('effect 내부 signupPayload', signupPayload);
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
          signupUser={signupUser}
          onContinue={handleClickNextStep}
          provider={provider}
        />
      </div>
    );
  }

  if (currentSignupStep === 2) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        <PhoneInputStep signupUser={signupUser} provider={provider} mallId={mallId} />
      </div>
    );
  }

  return null;
};

const PrivacyPolicyStep = ({ signupUser, onContinue, provider }) => {
  const [isAgreePrivacyPolicy, setIsAgreePrivacyPolicy] = useState(true);
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();

  const handlePrivacyPolicy = () => {
    setIsAgreePrivacyPolicy(!isAgreePrivacyPolicy);
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_toggle`, { isAgreePrivacyPolicy });
  };

  // const trackSignupV2Entry = (signupPayload) => {
  //   const { provider, email, mallUrl, phoneNumber, partnerCompanyName, manager } = signupPayload;
  //   trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_entry`, {
  //     provider,
  //     email,
  //     mallUrl,
  //     phoneNumber,
  //     partnerCompanyName,
  //     manager,
  //   });
  // };

  // const getCafe24SignupUser = async (currentMallId) => {
  //   try {
  //     if (currentMallId) {
  //       const accessToken = await getCafe24AccessTokenByMallId(currentMallId);
  //       console.log('accessToken', accessToken);
  //       const storeInfo = await getCafe24StoreByMallId(currentMallId, accessToken);
  //       console.log('storeInfo', storeInfo);
  //       const {
  //         email,
  //         mall_url: mallUrl,
  //         phone: phoneNumber,
  //         company_name: partnerCompanyName,
  //         president_name: manager,
  //       } = storeInfo.store;
  //       return {
  //         ...signupUser,
  //         email,
  //         mallUrl,
  //         phoneNumber,
  //         partnerCompanyName,
  //         manager,
  //       };
  //     }
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  const handleSignupConfirm = async () => {
    if (isAgreePrivacyPolicy) {
      trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_privacy_agreed`, signupUser);
      try {
        console.log('가입 버튼 누르고 signupUser', signupUser, 'provider', provider);
        if (provider === 'cafe24') {
          // const cafe24SignupUser = await getCafe24SignupUser(mallId);
          // setSignupUser(cafe24SignupUser);
          // trackSignupV2Entry(cafe24SignupUser);
          const res = await signupV2(signupUser, trackEvent, TRACKING_EVENTS);
          if (res.success) {
            trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_signup_completed`, res, signupUser);
            onContinue();
          } else {
            console.error(res.error);
          }
        }
      } catch (error) {
        console.error(error);
      }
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
          type='button'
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

const PhoneInputStep = ({ signupUser, provider, mallId }) => {
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();
  const [phoneNumberInput, setPhoneNumberInput] = useState('');
  const [isPhoneNumberValid, setIsPhoneNumberValid] = useState(false);
  const [phoneErrorMessage, setPhoneErrorMessage] = useState('');
  const phoneInputRef = useRef(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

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
      setIsPhoneNumberValid(false);
      return;
    }

    const hasNonNumericCharacters = !/^[0-9]+$/.test(value);
    if (hasNonNumericCharacters) {
      setPhoneErrorMessage('숫자만 입력해 주세요');
      setIsPhoneNumberValid(false);
      return;
    }

    const isIncompleteInput = value.length >= 1 && value.length <= 9;
    if (isIncompleteInput) {
      resetPhoneErrorMessage();
      setIsPhoneNumberValid(false);
      return;
    }

    const isNearComplete = value.length >= 10 && value.length <= 11;
    if (isNearComplete) {
      const startsWith010 = value.startsWith('010');
      if (!startsWith010) {
        setPhoneErrorMessage('연락처를 올바르게 입력해 주세요');
        setIsPhoneNumberValid(false);
        return;
      }

      const isExactly10Digits = value.length === 10;
      if (isExactly10Digits) {
        resetPhoneErrorMessage();
        setIsPhoneNumberValid(false);
        return;
      }

      const isExactly11Digits = value.length === 11;
      if (isExactly11Digits) {
        resetPhoneErrorMessage();
        setIsPhoneNumberValid(true);
        return;
      }
    }

    const isTooLong = value.length > 11;
    if (isTooLong) {
      setPhoneErrorMessage('연락처를 올바르게 입력해 주세요');
      setIsPhoneNumberValid(false);
      return;
    }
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
        await updatePartnerInfo(signupUser.partnerId, {
          managerPhoneNumber: phoneNumberInput,
        });
        await loginDirectly();
      } catch (error) {
        console.error(error);
      }
    }
  };
  const handleSkip = async () => {
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2_PHONE_NUMBER_UPDATED}_skipped`);
    await loginDirectly();
  };
  const loginDirectly = async () => {
    const res = await login(signupUser.email, signupUser.password);

    if (res.partnerId === undefined) {
      return alert('아이디 또는 비밀번호를 다시 확인하세요.');
    }

    if (res.success) {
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
            연락처(-제외)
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
