import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '@/apis/services/create/utils';

export const getTutorialStatus = async (partnerId) => {
    try {
        const response = await axios.get(`${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_TUTORIAL_ENDPOINT}/status/${partnerId}`);
        return response.data;
    } catch (error) {
        !is4xxError(error) && Sentry.captureException(error);
        console.error(`Error while calling getTutorialStatus api: ${error}`);
    }
}

export const getTrainingStatus = async (externalKey) => {
    try {
        const response = await axios.get(`${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SHOP_ENDPOINT}/check/progress/${externalKey}`);
        return response.data;
    } catch (error) {
        !is4xxError(error) && Sentry.captureException(error);
        console.error(`Error while calling getTrainingStatus api: ${error}`);
    }
}

export const getShopifyTheme = async (partnerId) => {
    try {
        const response = await axios.get(`${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SHOPIFY_THEME_ENDPOINT}/info/${partnerId}`);
        return response.data;
    } catch (error) {
        !is4xxError(error) && Sentry.captureException(error);
        console.error(`Error while calling getShopifyTheme api: ${error}`);
    }
}

export const updateTutorialStatus = async (partnerId, stepTitle, stepSeq, binaryStatus, statusValue, required) => {
    try {
        const response = await axios.patch(`${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_TUTORIAL_ENDPOINT}/status/${partnerId}/${stepTitle}`, {
            stepSeq: stepSeq,
            binaryStatus: binaryStatus,
            status: statusValue,
            required: required,
        });
        return response.status;
    } catch (error) {
        !is4xxError(error) && Sentry.captureException(error);
        console.error(`Error while calling updateTutorialStatus api: ${error}`);
    }
}

export const updateTutorialStepUpdate = async (partnerId, value) => {
    try {
        const stepUpdate = typeof value === 'boolean' ? value : Boolean(value);
        const response = await axios.patch(`${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_TUTORIAL_ENDPOINT}/status/step-update/${partnerId}`, {
            stepUpdate: stepUpdate,
        });
        return response.status;
    } catch (error) {
        !is4xxError(error) && Sentry.captureException(error);
        console.error(`Error while calling updateTutorialStepUpdate api: ${error}`);
    }
}

export const updateTrainingToastShown = async (partnerId, toastShown) => {
    try {
        const response = await axios.put(`${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_SHOP_ENDPOINT}/progress/toast?externalKey=${partnerId}&toastShown=${toastShown}`);
        return response.status;
    } catch (error) {
        !is4xxError(error) && Sentry.captureException(error);
        console.error(`Error while calling updateTrainingToastShown api: ${error}`);
    }
}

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
