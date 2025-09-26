import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from './utils';

export const convertImg = async (formData) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_DEMO_CONVERT_IMG_ENDPOINT}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data.imageUrl;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling convertImg API: ${error}`);
  }
};

export const fetchChatbotInfo = async (partnerId, chatbotId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CHATBOT_ENDPOINT}/${partnerId}/${chatbotId}`,
      {
        params: {
          partnerId: partnerId,
          chatbotId: chatbotId,
        },
        headers: {},
      },
    );
    return response.data || false;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling fetchChatbotList API: ${error}`);
    throw error;
  }
};

export const updateChatbotInfo = async (partnerId, settings, chatbotId = '37') => {
  try {
    const response = await axios.put(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CHATBOT_ENDPOINT}/${partnerId}/${chatbotId}`,
      {
        chatbotId: chatbotId,
        name: settings.name,
        profileImg: settings.profileImg,
        greetingMessage: settings.greetingMessage,
        colorCode: settings.colorCode,
        carouselType: settings.carouselType,
        exceptKeyword: settings.exceptKeyword,
        examples: settings.examples,
        position: settings.position,
        mobilePosition: settings.mobilePosition,
        avatarId: settings.avatar?.avatarId || 'default',
        isFloatingVisible: settings.isFloatingVisible,
      },
      {
        params: {
          partnerId: partnerId,
          chatbotId: chatbotId,
        },
        headers: {},
      },
    );
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling updateChatbotInfo api: ${error}`);
    throw error;
  }
};

export const generateStartExample = async (partnerId, count = 3) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CHATBOT_ENDPOINT}/start-example/${partnerId}`,
      {
        count,
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling start-example api: ${error}`);
  }
};

export const fetchExperimentInfo = async (partnerId, chatbotId) => {
  const lang = localStorage.getItem('lang') || 'ko';
  const locale = lang === 'ko' ? 'ko_KR' : 'en_US';
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_EXPERIMENT_ENDPOINT}/${partnerId}/${chatbotId}`,
      {
        params: {
          partnerId: partnerId,
          chatbotId: chatbotId,
          locale: locale,
        },
        headers: {},
      },
    );
    return response.data.dataList || false;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling fetchExperimentInfo api: ${error}`);
  }
};

export const updateExperimentInfo = async (partnerId, chatbotId, settings) => {
  const updatedSettings = Object.keys(settings).reduce((acc, key) => {
    acc[key] = {
      value: settings[key].value,
      activated: settings[key].activated,
    };
    return acc;
  }, {});

  try {
    const response = await axios.put(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_EXPERIMENT_ENDPOINT}/${partnerId}/${chatbotId}`,
      updatedSettings,
      {
        params: {
          partnerId: partnerId,
          chatbotId: chatbotId,
        },
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling updateExperimentInfo api: ${error}`);
  }
};

export const fetchDesignModeSetting = async (shopId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_DESIGN_MODE_SETTING_ENDPOINT}/${shopId}`,
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling fetchDesignModeSetting api: ${error}`);
    throw error;
  }
};

export const fetchTrainType = async (dataId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}/data/${dataId}/type`,
      {
        params: { dataId },
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling fetchTrainType api: ${error}`);
    return null;
  }
};

export const fetchTrainCategoryName = async (dataId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}/data/${dataId}/category-name`,
      {
        params: { dataId },
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling fetchTrainCategoryName api: ${error}`);
    return null;
  }
};
