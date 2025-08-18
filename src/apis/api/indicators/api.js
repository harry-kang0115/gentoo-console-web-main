import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

export const fetchDashboardData = async (
  startDate,
  endDate,
  channel,
  sid,
  cartPurchaseToggleParameter,
  funnelToggleParameter,
) => {
  const dbResponses = [null, null, null];

  try {
    const lineSresponse = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_INDICATOR_ENDPOINT}/line/small`,
      {
        params: {
          startDate: startDate,
          endDate: endDate,
          channel: channel,
          shopId: sid,
        },
        headers: {},
      },
    );
    dbResponses[0] = lineSresponse.data.data;

    const lineLresponse = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_INDICATOR_ENDPOINT}/line/large`,
      {
        params: {
          startDate: startDate,
          endDate: endDate,
          channel: channel,
          shopId: sid,
          tab: cartPurchaseToggleParameter,
        },
        headers: {},
      },
    );
    dbResponses[1] = lineLresponse.data.data;

    const barLresponse = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_INDICATOR_ENDPOINT}/bar/large`,
      {
        params: {
          startDate: startDate,
          endDate: endDate,
          channel: channel,
          shopId: sid,
          tab: funnelToggleParameter,
        },
        headers: {},
      },
    );
    dbResponses[2] = barLresponse.data.data;

    return dbResponses;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getIndicator API: ${error}`);
    throw error;
  }
};

export const fetchCartPurchaseData = async (
  startDate,
  endDate,
  channel,
  sid,
  cartPurchaseToggleParameter,
) => {
  try {
    const lineLresponse = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_INDICATOR_ENDPOINT}/line/large`,
      {
        params: {
          startDate: startDate,
          endDate: endDate,
          channel: channel,
          shopId: sid,
          tab: cartPurchaseToggleParameter,
        },
        headers: {},
      },
    );
    return lineLresponse.data.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getIndicator API: ${error}`);
    throw error;
  }
};

export const fetchFunnelData = async (startDate, endDate, channel, sid, funnelToggleParameter) => {
  try {
    const barLresponse = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_INDICATOR_ENDPOINT}/bar/large`,
      {
        params: {
          startDate: startDate,
          endDate: endDate,
          channel: channel,
          shopId: sid,
          tab: funnelToggleParameter,
        },
        headers: {},
      },
    );
    return barLresponse.data.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getIndicator API: ${error}`);
    throw error;
  }
};

export const fetchDownloadData = async (startDate, endDate, shopId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_INDICATOR_ENDPOINT}/download/${shopId}`,
      {
        params: {
          startDate: startDate,
          endDate: endDate,
        },
        headers: {},
        responseType: 'blob',
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling downloadData API: ${error}`);
    throw error;
  }
};
