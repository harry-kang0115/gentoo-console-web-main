import axios from 'axios';
import { getLocalDateRangeISO } from '../utils.js';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

export const fetchDialogueSummaryBySession = async ({
  shopId,
  limit = 10,
  offset = 0,
  startDate,
  endDate,
  searchKeyword,
  isOnlyClickedItem,
  isOnlyPdp,
  isOnlyCsInquiry,
}) => {
  try {
    if (!startDate || !endDate) {
      return;
    }

    let formattedStartTime;
    let formattedEndTime;
    try {
      const dateRange = getLocalDateRangeISO(startDate, endDate);
      formattedStartTime = dateRange.startTime;
      formattedEndTime = dateRange.endTime;
    } catch (dateError) {
      console.error('Date formatting error:', dateError);
      throw dateError;
    }
    const params = {
      shopId,
      limit,
      offset,
      startTime: formattedStartTime,
      endTime: formattedEndTime,
      searchKeyword,
      isOnlyClickedItem,
      isOnlyPdp,
      isOnlyCsInquiry,
    };
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT}/v3/dialogues/sessions`,
      {
        params,
      },
    );
    return {
      dialogues: response.data.dialogues,
      totalCount: response.data.totalCount,
    };
  } catch (error) {
    Sentry.captureException(error);
    console.error('Error fetching dialogue summaries:', error);
  }
};

export const fetchDialogueDetailsBySession = async ({ dialogueId, shopId }) => {
  const params = {
    dialogueId,
    shopId,
  };
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT}/v3/dialogues/sessions/${dialogueId}`,
      {
        params,
      },
    );
    return response.data;
  } catch (error) {
    Sentry.captureException(error);
    console.error('Error fetching dialogue details:', error);
  }
};

export const downloadDialogueData = async ({
  shopId,
  startDate,
  endDate,
  isOnlyClickedItem,
  isOnlyPdp,
  searchKeyword,
}) => {
  if (!startDate || !endDate) {
    return;
  }

  const { startTime: formattedStartTime, endTime: formattedEndTime } = getLocalDateRangeISO(
    startDate,
    endDate,
  );
  const url = `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT}/v3/dialogues/downloadData`;

  const params = {
    shopId,
    startTime: formattedStartTime,
    endTime: formattedEndTime,
    searchKeyword,
    isOnlyClickedItem,
    isOnlyPdp,
  };

  try {
    const response = await axios.get(url, { params, responseType: 'blob' });
    
    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const urlObj = window.URL.createObjectURL(blob);
  
    const disposition = response.headers['content-disposition'];
    const match = disposition?.match(/filename="?([^"]+)"?/);
    const fileName = `dialogue-download-${formattedStartTime}-${formattedEndTime}.xlsx`;
    const filename = match?.[1] || fileName;
  
    const link = document.createElement('a');
    link.href = urlObj;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(urlObj);
  } catch (error) {
    !is4xxError(error) && Sentry.captureException(error);
    console.error('Error downloading dialogue data:', error);
  }
};
