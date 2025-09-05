import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../../apis/services/create/utils';

export const getPdpInsightRanking = async (startDate, endDate, shopId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_INSIGHT_ENDPOINT}/ranking`,
      {
        params: {
          startDate: startDate,
          endDate: endDate,
          analyticsType: 'PDPProduct',
        },
        headers: {
            Authorization: `Bearer ${shopId}`,
        },
      },
    );
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getPdpInsightRanking API: ${error}`);
    throw error;
  }
};

export const getPdpInsightSummary = async (startDate, endDate, productId, shopId) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_INSIGHT_ENDPOINT}/summary`,
        {
          params: {
            startDate: startDate,
            endDate: endDate,
            productId: productId,
            analyticsType: 'PDPProduct',
          },
          headers: {
              Authorization: `Bearer ${shopId}`,
          },
        },
      );
      return response;
    } catch (error) {
      !is4xxError(error) && Sentry.captureException(error);
      console.error(`Error while calling getPdpInsightSummary API: ${error}`);
      throw error;
    }
};