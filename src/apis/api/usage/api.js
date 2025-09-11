import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

export const getUsagePeriodList = async (shopId) => {
  try {
    console.log('[debug] shopId', shopId);
    const response = await axios.get(
      `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_USAGE_ENDPOINT}/log/list`,
      {
        params: {},
      },
      {
        headers: {
          Authorization: `Bearer ${shopId}`,
        },
      },
    );
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error('Error while calling getUsagePeriodList api:', error);
    throw error;
  }
};

export const getSelectedPeriodUsage = async (shopId, startDate, endDate) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_USAGE_ENDPOINT}/log/period`,
      {
        params: {
          startDate: startDate,
          endDate: endDate,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${shopId}`,
        },
      },
    );
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error('Error while calling getSelectedPeriodUsage api:', error);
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
