import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

export const signup = async (
  inputList,
  provider = '',
  mallId = '',
  shopUserId = '',
  godomallMallId = '',
  imwebMallId = '',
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
        imwebMallId: imwebMallId,
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling signup api: ${error}`);
    throw error;
  }
};

export const signupV2 = async (provider, mallId, signupUser, trackEvent, TRACKING_EVENTS) => {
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
    const signupPayloadCafe24 = {
      ...signupUser,
      tosVersion: versionData.version,
      tosAgree: true,
      cafe24MallId: mallId,
      cafe24UserId: mallId,
      cafe24DefaultShopNo: 1,
      godomallMallId: '',
      imwebMallId: '',
    };

    const signupPayloadGodomall = {
      ...signupUser,
      tosVersion: versionData.version,
      tosAgree: true,
      cafe24MallId: '',
      cafe24UserId: '',
      cafe24DefaultShopNo: 1,
      godomallMallId: mallId,
      imwebMallId: '',
    };

    if (provider === 'cafe24') {
      trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_signup_triggered`, signupPayloadCafe24);
    }
    if (provider === 'godomall') {
      trackEvent?.(`${TRACKING_EVENTS.user.SIGNUP_V2}_signup_triggered`, signupPayloadGodomall);
    }

    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SIGNUP_ALL_ENDPOINT}`,
      provider === 'cafe24' ? signupPayloadCafe24 : signupPayloadGodomall,
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling signupV2 api: ${error}`);
    throw new Error(error);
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
    throw error;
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
    throw error;
  }
};

export const updatePartnerInfo = async (partnerId, payload) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ACCOUNTINFO_ENDPOINT}/${partnerId}`,
      payload
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling updatePartnerInfo api: ${error}`);
  }
};

export const postSDKScriptTag = async (partnerId, chatbotId, partnerType) => {
  if (partnerType === 'cafe24') {
    /* glacier 적용 고객사를 위한 임시 분기 처리: 아가방, 이바나헬싱키, dev-Dayflow */
    if (partnerId === '685a33a786fe0d9bb8685541' || partnerId === '67d6b5c010678137d77e6d6e' || partnerId === '6889b848aac23b0c81675a12') {
      try {
        const response = await axios.post(
          `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SCRIPTTAG_ENDPOINT}/${partnerId}`,
          {
            shopNo: 1,
            src: `${import.meta.env.VITE_SDK_HOST_URL}/sdk-cafe24-glacier.js`,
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
        console.error(`Error while calling postSDKScriptTag api: ${error}`);
        throw error;
      }
    }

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
      console.error(`Error while calling postSDKScriptTag api: ${error}`);
      throw error;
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
      console.error(`Error while calling godomall postSDKScriptTag api: ${error}`);
      throw error;
    }
  } else if (partnerType === 'imweb') {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_IMWEB_SCRIPTTAG_ENDPOINT}/${partnerId}`,
        {
          scriptContent: `<script type="text/javascript" async src="${import.meta.env.VITE_SDK_HOST_URL}/sdk-imweb.js"></script>`,
          position: 'body',
        },
        {
          headers: {},
        },
      );
      return response;
    } catch (error) {
      !is4xxError(error) && Sentry.captureException(error);
      console.error(`Error while calling imweb postSDKScriptTag api: ${error}`);
      throw error;
    }
  } else {
    throw new Error('Invalid partner type');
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
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getAccessCode API: ${error}`);
    throw error;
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
    throw error;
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
    throw error;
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

export const getCafe24StoreByMallId = async (mallId) => {
  try {
    const params = {
      shop_no: 1,
    };
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}/cafe24/store/${mallId}`,
      {
        params,
        headers: {
          'x-cafe24-api-version': '2025-06-01',
        },
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getCafe24StoreByMallId API: ${error}`);
    throw error;
  }
};
