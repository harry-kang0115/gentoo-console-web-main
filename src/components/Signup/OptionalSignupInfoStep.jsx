import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import signupStyle from '../../style/signup.module.scss';
import { login, updatePartnerInfo } from '../../apis/api/auth/api';
import { storeInitData } from '../../apis/services/init';
import { fetchTutorialStatus } from '../../apis/services/queries/tutorialQueries';
import { TUTORIAL_PARTNER_TYPES } from '../Tutorial/constants/tutorialConfig';
import { InfoModal } from '../Units/Modal';
import ReactDOM from 'react-dom';

const OptionalSignupInfoStep = ({ signupUser, partnerIdRef }) => {
  console.log('OptionalSignupInfoStep');
  console.log('signupUser', signupUser);
  console.log('partnerIdRef', partnerIdRef);
  const { t } = useTranslation();
  const { trackEvent, TRACKING_EVENTS } = usePostHogTracking();
  const [phoneNumberInput, setPhoneNumberInput] = useState('');
  const [isPhoneNumberValid, setIsPhoneNumberValid] = useState(false);
  const [phoneErrorMessage, setPhoneErrorMessage] = useState('');
  const [phoneHelperText, setPhoneHelperText] = useState('');
  const [inputState, setInputState] = useState('neutral');
  const phoneInputRef = useRef(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isErrorModalVisible, setIsErrorModalVisible] = useState(false);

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
      setPhoneHelperText(t('signupV2.optionalStep.phoneHelperDefault'));
      setInputState('neutral');
      return;
    }

    if (isValid) {
      setPhoneHelperText(t('signupV2.optionalStep.phoneHelperValid'));
      setInputState('success');
      return;
    }

    if (value.length < 11) {
      setPhoneHelperText(t('signupV2.optionalStep.phoneHelperDefault'));
      setInputState('assistive');
      return;
    }

    if (value.length === 11 && !value.startsWith('010')) {
      setPhoneHelperText(t('signupV2.optionalStep.phoneHelper010'));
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
      setPhoneErrorMessage(t('signupV2.optionalStep.phoneErrorNumeric'));
      setIsPhoneNumberValid(false);
      updateHelperText(value, false, true);
      return;
    }

    const isTooLong = value.length > 11;
    if (isTooLong) {
      setPhoneErrorMessage(t('signupV2.optionalStep.phoneErrorFormat'));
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
        setIsErrorModalVisible(true);
      }
    }
  };

  const handleSkip = async () => {
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2_PHONE_NUMBER_UPDATED}_skipped`);
    try {
      await loginAndNavigateConsole();
    } catch (error) {
      console.error(error);
      setIsErrorModalVisible(true);
    }
  };

  const loginAndNavigateConsole = async () => {
    const res = await login(signupUser.email, signupUser.password);

    if (res.partnerId === undefined) {
      throw new Error(t('signupV2.optionalStep.loginError'));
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
              <span className='h7 fc-gray-600'>{t('signupV2.optionalStep.skipButton')}</span>
            </button>
          </div>
          <div className='spacing-16' />
          <h2 className='h4 fc-gray-700'>{t('signupV2.optionalStep.title1')}</h2>
          <h2 className='h4 fc-gray-700'>{t('signupV2.optionalStep.title2')}</h2>
          <div className='spacing-8' />
        </div>
        <div className='spacing-24' />
        <div className={signupStyle.SignupV2__InputSection}>
          <label htmlFor='phoneNumberInput' className='h11 fc-gray-600'>
            {t('signupV2.optionalStep.phoneLabel')}
          </label>
          <div className='spacing-8' />
          <div className={signupStyle.SignupV2__InputWrapper}>
            <input
              id='phoneNumberInput'
              ref={phoneInputRef}
              type='text'
              placeholder={t('signupV2.optionalStep.phonePlaceholder')}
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
            <span className='h6 fc-white'>{t('signupV2.optionalStep.startButton')}</span>
          </button>
        </div>
      </div>
      {isErrorModalVisible && ReactDOM.createPortal(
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
            title={t('signupV2.errorModal.title')}
            subText={
              <div>
                <p className='h7 fc-gray-700'>
                  잠시 후 다시 시도해주시거나,<br />문제가 지속될 경우 아래 이메일로 문의해주세요.
                </p>
                <div className='spacing-8' />
                <p className='h6 fc-primary-800' style={{ fontWeight: 'bold' }}>
                  {t('signupV2.errorModal.email')}
                </p>
              </div>
            }
            confirmText={t('signupV2.errorModal.buttonText')}
            setIsModalVisible={setIsErrorModalVisible}
          />
        </div>,
        document.body
      )}
    </div>
  );
};

export default OptionalSignupInfoStep;
