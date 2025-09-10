import { useEffect, useState, useRef } from 'react';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import signupStyle from '../../style/signup.module.scss';
import {
  getCafe24StoreByMallId,
} from '../../apis/api/auth/api';
import RequiredSignupStep from './RequiredSignupStep';
import OptionalSignupInfoStep from './OptionalSignupInfoStep';
import { 
  INITIAL_SIGNUP_STEP, 
  INITIAL_SIGNUP_USER 
} from './constants/signupConfig';
import { 
  transformCafe24StoreToSignupPayload, 
  transformGodomallStoreToSignupPayload,
  extractTrackingData 
} from './utils/signupHelpers';
import Toast from '../Units/Toast';
import { feCustomErrorCode } from '../../data/errorCode';
import { useTranslation } from 'react-i18next';

const SignupV2 = () => {
  const { t } = useTranslation();
  const { trackPageView, trackEvent, TRACKING_EVENTS } = usePostHogTracking();
  const [currentSignupStep, setCurrentSignupStep] = useState(INITIAL_SIGNUP_STEP);
  const [signupUser, setSignupUser] = useState(INITIAL_SIGNUP_USER);
  const redirectedSignupUser = JSON.parse(sessionStorage.getItem('accountObj'));
  const provider = redirectedSignupUser?.provider;
  const mallId = redirectedSignupUser?.mallId;
  const godomallMallId = redirectedSignupUser?.godomallMallId;
  const partnerIdRef = useRef(null);
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');

  const handleZendeskClick = () => {
    if (window.zE) {
      window.zE('messenger', 'open');
    } else {
      console.warn('Zendesk SDK not found');
    }
  };

  useEffect(() => {
    if (window.zE) {
      window.zE('messenger', 'close');
    }
  }, [currentSignupStep]);

  useEffect(() => {
    trackPageView?.(TRACKING_EVENTS.user.SIGNUP_V2);
  }, [trackPageView, TRACKING_EVENTS]);

  useEffect(() => {
    /* console.log('provider', provider, 'mallId', mallId);
    console.log('godomallMallId', godomallMallId);
    console.log('redirectedSignupUser', redirectedSignupUser); */
    if (provider === 'cafe24') {
      const getCafe24StoreInfo = async () => {
        try {
          if (mallId) {
            const storeInfo = await getCafe24StoreByMallId(mallId);
            trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_cafe24_store_info_fetched`, { storeInfo });

            if (import.meta.env.VITE_ENV === 'development') {
              console.log('storeInfo', storeInfo);
            }

            const storeInfoWithMallId = {
              ...storeInfo,
              mallId: mallId,
            };
            const signupPayload = transformCafe24StoreToSignupPayload(storeInfoWithMallId, signupUser);
            setSignupUser(signupPayload);
            trackSignupV2Visited(signupPayload);
          } else {
            console.log('mallId is not found');
            trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_mall_id_not_found`, { mallId });
          }
        } catch (error) {
          console.error(error);
          handleSetErrorToastMessage(feCustomErrorCode.signupV2Error.code);
          setIsErrorToastVisible(true);
        }
      };
      getCafe24StoreInfo();
    } else if (provider === 'godomall') {
      if (godomallMallId) {
        const storeInfoWithMallId = {
          godomallMallId: godomallMallId,
          email: redirectedSignupUser.email,
          mallUrl: redirectedSignupUser.mallUrl,
          phoneNumber: redirectedSignupUser.phone,
          partnerCompanyName: redirectedSignupUser.companyName,
          manager: redirectedSignupUser.presidentName,
        };

        const signupPayload = transformGodomallStoreToSignupPayload(storeInfoWithMallId, signupUser);
        setSignupUser(signupPayload);
        trackSignupV2Visited(signupPayload);
      } else {
        console.log('godomallMallId is not found');
        trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_mall_id_not_found`, { godomallMallId });
        handleSetErrorToastMessage(feCustomErrorCode.signupV2Error.code);
        setIsErrorToastVisible(true);
      }
    } else {
      handleSetErrorToastMessage(feCustomErrorCode.signupV2Error.code);
      setIsErrorToastVisible(true);
    }
  }, [provider]);

  const trackSignupV2Visited = (signupPayload) => {
    const trackingData = extractTrackingData(signupPayload);
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_visited`, trackingData);
  };

  const handleClickNextStep = () => {
    setCurrentSignupStep((prevStep) => prevStep + 1);
  };

  const handleSetErrorToastMessage = (errorCode) => {
    if (!errorCode) {
      setErrorToastMessage('general.toast.fallbackError');
      return;
    }

    switch (errorCode) {
      case feCustomErrorCode.signupV2Error.code:
        setErrorToastMessage(feCustomErrorCode.signupV2Error.message);
        break;
      default:
        setErrorToastMessage('general.toast.fallbackError');
        break;
    }
  }

  if (currentSignupStep === 1) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        {isErrorToastVisible && (
          <Toast
            status={'error'}
            message={errorToastMessage}
            isLinkable={false}
            isVisible={isErrorToastVisible}
            setIsVisible={setIsErrorToastVisible}
          />
        )}
        <RequiredSignupStep
          mallId={provider === 'cafe24' ? mallId : godomallMallId}
          signupUser={signupUser}
          onContinue={handleClickNextStep}
          provider={provider}
          partnerIdRef={partnerIdRef}
        />
        {/* Zendesk Floating Button */}
        <div className={signupStyle.SignupV2__ZendeskFloat}>
          <div 
            className={signupStyle.SignupV2__ZendeskButton}
            onClick={handleZendeskClick}
          >
            <img src='/img/main/main-zendesk.png' width={18} height={18} alt='zendesk' />
            <span className={signupStyle.SignupV2__ZendeskText}>
              {t('other.zendesk.subTitle')}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (currentSignupStep === 2) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        {isErrorToastVisible && (
          <Toast
            status={'error'}
            message={errorToastMessage}
            isLinkable={false}
            isVisible={isErrorToastVisible}
            setIsVisible={setIsErrorToastVisible}
          />
        )}
        <OptionalSignupInfoStep
          signupUser={signupUser}
          partnerIdRef={partnerIdRef}
        />
        {/* Zendesk Floating Button */}
        <div className={signupStyle.SignupV2__ZendeskFloat}>
          <div 
            className={signupStyle.SignupV2__ZendeskButton}
            onClick={handleZendeskClick}
          >
            <img src='/img/main/main-zendesk.png' width={18} height={18} alt='zendesk' />
            <span className={signupStyle.SignupV2__ZendeskText}>
              {t('other.zendesk.subTitle')}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default SignupV2;
