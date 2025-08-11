import { useEffect, useState, useRef } from 'react';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import signupStyle from '../../style/signup.module.scss';
import {
  getCafe24AccessTokenByMallId,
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
  extractTrackingData 
} from './utils/signupHelpers';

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
            
            const signupPayload = transformCafe24StoreToSignupPayload(storeInfo, signupUser);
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
    const trackingData = extractTrackingData(signupPayload);
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_entry`, trackingData);
  };

  const handleClickNextStep = () => {
    setCurrentSignupStep((prevStep) => prevStep + 1);
  };

  if (currentSignupStep === 1) {
    return (
      <div className={signupStyle.SignupV2__Background}>
        <RequiredSignupStep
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
        <OptionalSignupInfoStep
          signupUser={signupUser}
          partnerIdRef={partnerIdRef}
        />
      </div>
    );
  }

  return null;
};

export default SignupV2;
