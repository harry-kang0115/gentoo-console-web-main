import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

export const requestBillingCustomerKey = async (shopId) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_BILLING_ENDPOINT}/customer-key`,
      {
        shopId: shopId,
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling requestBillingCustomerKey api: ${error}`);
    throw error;
  }
};

export const requestBillingKey = async (shopId, authKey, customerKey, billingType) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_BILLING_ENDPOINT}/billing-key`,
      {
        shopId: shopId,
        authKey: authKey,
        customerKey: customerKey,
        billingCycle: billingType,
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling requestBillingKey api: ${error}`);
  }
};

export const requestOrder = async (
  shopId,
  planType,
  billingCycle,
  ignoreRefundableAmount = false,
) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_BILLING_ENDPOINT}/order`,
      {
        shopId,
        planType,
        billingCycle,
        ignoreRefundableAmount,
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling requestOrder api: ${error}`);
    throw error;
  }
};

export const getPaymentInfoAndBillingRecord = async (shopId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT}/info`,
      {
        headers: {
          Authorization: `Bearer ${shopId}`,
        },
      },
    );
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getPaymentInfoAndBillingRecord api: ${error}`);
    throw error;
  }
};

export const getRefundAmount = async (shopId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_BILLING_ENDPOINT}/order/refund-amount/${shopId}`,
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getRefundAmount api: ${error}`);
  }
};

export const getCalculatedOrderInfo = async (shopId, planType, billingCycle) => {
  try {
    const params = {
      shopId,
      planType,
      billingCycle,
    };
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_BILLING_ENDPOINT}/order/calculate/${shopId}`,
      {
        params,
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getCalculatedOrderInfo api: ${error}`);
    throw error;
  }
};
