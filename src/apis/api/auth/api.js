import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

export const signup = async (
  inputList,
  provider = '',
  mallId = '',
  shopUserId = '',
  godomallMallId = '',
) => {
  const payload = {};
  for (const [key, val] of Object.entries(inputList)) {
    payload[val.nameInput] = val.value;
  }

  try {
    const versionResponse = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_TOS_VERSION_ENDPOINT}`,
      {
        params: {},
        headers: {},
      },
    );
    const versionData = versionResponse.data;

    const response = await axios.post(
      /* new signup api for all providers including 고도몰 (signup/email/cafe24 deprecated) */
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SIGNUP_ALL_ENDPOINT}`,
      {
        provider: provider,
        email: payload.email,
        password: payload.password,
        partnerCompanyName: payload.partnerCompanyName,
        mallUrl: payload.mallUrl,
        manager: payload.manager,
        phoneNumber: payload.phoneNumber,
        tosVersion: versionData.version,
        tosAgree: true,
        cafe24MallId: mallId,
        cafe24UserId: shopUserId,
        cafe24DefaultShopNo: 1,
        godomallMallId: godomallMallId,
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling signup api: ${error}`);
  }
};

export const signupV2 = async (signupUser, trackEvent, TRACKING_EVENTS) => {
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
      cafe24MallId: signupUser?.mallId ?? signupUser?.email,
      cafe24UserId: signupUser?.shopUserId ?? signupUser?.email,
      cafe24DefaultShopNo: 1,
      godomallMallId: signupUser?.godomallMallId ?? signupUser?.email,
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
  }
};

export const login = async (email, password) => {
  // og code part for login
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_AUTH_ENDPOINT}`,
      {
        email: email,
        password: password,
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling login api: ${error}`);
  }
};

export const getAccountInfo = async (partnerId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ACCOUNTINFO_ENDPOINT}/${partnerId}`,
      {
        params: {},
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getAccountInfo api: ${error}`);
  }
};

export const updatePartnerInfo = async (partnerId, payload) => {
  try {
    const res = await getCafe24AccessTokenByPartnerId(partnerId);
    if (!res.accessToken) {
      return;
    }
    console.log('updatePartnerInfo res', res);
    const response = await axios.patch(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ACCOUNTINFO_ENDPOINT}/${partnerId}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${res.accessToken}`,
        },
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling updatePartnerInfo api: ${error}`);
  }
};

export const postScript = async (partnerId, chatbotId, partnerType) => {
  if (partnerType === 'cafe24') {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SCRIPTTAG_ENDPOINT}/${partnerId}`,
        {
          shopNo: 1,
          src: `${import.meta.env.VITE_SDK_HOST_URL}/sdk-cafe24.js`,
          displayLocation: ['MAIN', 'PRODUCT_LIST', 'PRODUCT_DETAIL'],
          excludePath: [],
        },
        {
          headers: {},
        },
      );
      return response;
    } catch (error) {
      !is4xxError(error) && Sentry.captureException(error);
      console.error(`Error while calling postScriptTest api: ${error}`);
    }
  } else if (partnerType === 'godomall') {
    try {
      // page script: max 12 locations for godomall
      const response = await axios.post(
        `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_GODOMALL_SCRIPTTAG_ENDPOINT}/${partnerId}`,
        {
          serviceName: 'Gentoo AI Concierge',
          header: {
            pc: '<!-- -->',
            mobile: '<!-- -->',
          },
          footer: {
            pc: '<!-- -->',
            mobile: '<!-- -->',
          },
          page: [
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'INDEX',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'GOODS_LIST',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'GOODS_POPULATE',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'GOODS_VIEW',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'GOODS_SEARCH',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'ORDER_CART',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'ORDER',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'ORDER_END',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'MYPAGE_ORDER_LIST',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'MYPAGE_ORDER_VIEW',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'MEMBER_LOGIN',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
            {
              pc: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
              location: 'MYPAGE_INDEX',
              mobile: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-godomall.js"></script>`,
            },
          ],
        },
        {
          headers: {},
        },
      );
      return response;
    } catch (error) {
      !is4xxError(error) && Sentry.captureException(error);
      console.error(`Error while calling postScriptTest api: ${error}`);
    }
  }
};

export const getScript = async (partnerId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SCRIPTTAG_ENDPOINT}/${partnerId}/list`,
      {
        params: {
          partnerId: partnerId,
        },
        headers: {},
      },
    );
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getScript api: ${error}`);
  }
};

export const getAccessCode = async (email) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_FETCH_ACCESSCODE_ENDPOINT}`,
      {
        email: email,
      },
      {
        headers: {},
      },
    );
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getAccessCode API: ${error}`);
  }
};

export const postAccessCode = async (email, accessCode) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_VERIFY_ACCESSCODE_ENDPOINT}`,
      {
        email: email,
        authCode: accessCode,
      },
      {
        headers: {},
      },
    );
    return response.status;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling postAccessCode API: ${error}`);
  }
};

export const postNewPassword = async (email, accessCode, password) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_RESET_PASSWORD_ENDPOINT}`,
      {
        email: email,
        authCode: accessCode,
        password: password,
      },
      {
        headers: {},
      },
    );
    return response.status;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling postNewPassword API: ${error}`);
  }
};

export const postAdminRedirect = async (token) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ADMIN_REDIRECT_ENDPOINT}`,
      {
        adminRedirectKey: token,
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling postAdminRedirect API: ${error}`);
  }
};

export const getShopifyRedirectLoginToken = async (token, appName) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SHOPIFY_ADMIN_TOKEN_ENDPOINT}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'x-shopify-app': appName,
        },
      },
    );
    return response.data.url;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getShopifyRedirectLoginToken API: ${error}`);
  }
};

export const postShopifyRedirect = async (token) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SHOPIFY_ADMIN_REDIRECT_ENDPOINT}`,
      {
        token: token,
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling postShopifyRedirect API: ${error}`);
  }
};

export const getCafe24StoreByMallId = async (mallId, token) => {
  try {
    const params = {
      shop_no: 1,
      'x-cafe24-api-version': '2025-06-01',
    };
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}/cafe24/store/${mallId}`,
      {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );
    console.log('response: getCafe24StoreByMallId', response);
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getCafe24StoreByMallId API: ${error}`);
  }
};

export const getCafe24AccessTokenByPartnerId = async (partnerId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}/api/auth/internal/oauth/${partnerId}`,
    );
    console.log('response: getCafe24AccessTokenByPartnerId', response);
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getCafe24AccessTokenByPartnerId API: ${error}`);
  }
};

export const getCafe24AccessTokenByMallId = async (mallId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}/api/auth/internal/oauth/cafe24/${mallId}`,
    );
    console.log('response: getCafe24AccessTokenByMallId', response);
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getCafe24AccessTokenByMallId API: ${error}`);
  }
};
