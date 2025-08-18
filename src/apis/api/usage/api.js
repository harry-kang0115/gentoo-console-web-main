import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

export const fetchUsagePeriods = async (shopId, order = 'DESC') => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT}/v1/usage/subscription-log`,
      {
        params: {
          shopId: shopId,
          order,
        },
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error('Error fetching usage periods:', error);
    throw error;
  }
};

export const fetchUsageData = async (shopId, subscriptionLogId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT}/v1/usage/log/${shopId}`,
      {
        params: {
          shopId: shopId,
          subscriptionLogId,
        },
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error('Error fetching usage data:', error);
    throw error;
  }
};

export const fetchCurrentPlanStatus = async (shopId) => {
  try {
    const params = { shopId };
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT}/v1/usage/remain/${shopId}`,
      { params },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error('Error fetching remain usage:', error);
  }
};
