import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';
import type { ShopData } from '@/shared/types/shared.types';

const BASE_URL = import.meta.env.VITE_API_CONSOLE_BASE_URL;

export const getShopInfo = async (shopId: string): Promise<ShopData | undefined> => {
  if (!shopId) {
    return;
  }

  try {
    const response = await axios.get(
      `${BASE_URL}${import.meta.env.VITE_SHOP_ENDPOINT_V1}/info`,
      {
        headers: {
          Authorization: `Bearer ${shopId}`,
        },
      },
    );
    return response?.data;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling getShopInfo API: ${error}`);
    throw error;
  }
};

export const updateShopInfo = async (shopId: string, paramsToUpdate: ShopData): Promise<boolean | undefined> => {
  if (!shopId || !paramsToUpdate) {
    return;
  }

  try {
    const response = await axios.put(
      `${BASE_URL}${import.meta.env.VITE_SHOP_ENDPOINT_V1}/info`,
      paramsToUpdate,
      {
        headers: {
          Authorization: `Bearer ${shopId}`,
        },
      },
    );
    return response?.data?.success;
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error(`Error while calling updateShopInfo API: ${error}`);
    throw error;
  }
};
