import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

export const postRequestBillingCustomerKey = async (shopId) => {
  try {
    /* const response = await axios.post(
      `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT}/billing/customer-key`,
      {},
      {
        headers: {
          Authorization: `Bearer ${shopId}`,
        }
      },
    );
    return response; */
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT_DEPRECATED}/customer-key`,
      {
        shopId: shopId,
      },
      {
        headers: {},
      },
    );
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling postRequestBillingCustomerKey api: ${error}`);
    throw error;
  }
};

export const postRequestBillingKey = async (shopId, authKey, customerKey, billingType) => {
  try {
    /* const response = await axios.post(
      `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT}/billing/billing-key`,
      {
        authKey: authKey,
        customerKey: customerKey,
        billingCycle: billingType,
      },
      {
        headers: {
          Authorization: `Bearer ${shopId}`,
        },
      },
    );
    return response; */
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT_DEPRECATED}/billing-key`,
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
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling postRequestBillingKey api: ${error}`);
  }
};

export const postRequestOrder = async (
  shopId,
  planType,
  billingCycle,
  ignoreRefundableAmount = false,
) => {
  try {
    /* const response = await axios.post(
      `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT}/billing/order`,
      {
        planType,
        billingCycle,
        ignoreRefundableAmount,
      },
      {
        headers: {
          Authorization: `Bearer ${shopId}`,
        },
      },
    );
    return response; */
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT_DEPRECATED}/order`,
      {
        shopId,
        planType,
        billingCycle,
        ignoreRefundableAmount,
      },
    );
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling postRequestOrder api: ${error}`);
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

export const getPlanChangeCalculation = async (shopId, planType, billingCycle) => {
  try {
    const params = {
      planType,
      billingCycle,
    };
    const response = await axios.get(
      `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT}/billing/order/preview`,
      {
        params,
        headers: {
          Authorization: `Bearer ${shopId}`,
        },
      },
    );
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getPlanChangeCalculation api: ${error}`);
    throw error;
  }
};
