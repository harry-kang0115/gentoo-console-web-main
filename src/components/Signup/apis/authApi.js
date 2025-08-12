import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../../apis/services/create/utils';

/**
 * SignupV2 전용 회원가입 API
 */
export const signupV2 = async (mallId, signupUser, trackEvent, TRACKING_EVENTS) => {
  try {
    if (!signupUser?.mallUrl) {
      console.error('mallUrl is required');
      return;
    }

    const versionResponse = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_TOS_VERSION_ENDPOINT}`,
      {
        params: {},
        headers: {},
      },
    );
    const versionData = versionResponse.data;
    const signupPayload = {
      ...signupUser,
      tosVersion: versionData.version,
      tosAgree: true,
      cafe24MallId: mallId,
      cafe24UserId: mallId,
      cafe24DefaultShopNo: 1,
      godomallMallId: '',
    };
    trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_signup_triggered`, signupPayload);
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SIGNUP_ALL_ENDPOINT}`,
      signupPayload,
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling signupV2 api: ${error}`);
    throw error;
  }
};
