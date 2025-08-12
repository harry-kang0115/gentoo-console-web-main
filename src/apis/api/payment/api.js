import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

export const requestPayment = async (amount, shopId, itemName) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT}/request`,
      {
        amount: amount,
        shopId: shopId,
        itemName: itemName,
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling requestPayment api: ${error}`);
  }
};

export const postPaymentConfirm = async (shopId, paymentKey, orderId, amount) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT}/confirm`,
      {
        shopId: shopId,
        paymentKey: paymentKey,
        orderId: orderId,
        amount: amount,
      },
      {
        headers: {},
      },
    );
    return response;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling postPaymentConfirm api: ${error}`);
  }
};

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

export const getBillingHistory = async (shopId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_PAYMENT_ENDPOINT}/info/${shopId}`,
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getBillingHistory api: ${error}`);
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
