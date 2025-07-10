import axios from 'axios';
import { getFormattedDate, toYMD } from '../utils.js';

export const fetchDialogueSummaryBySession = async ({
  shopId,
  limit = 10,
  offset = 0,
  startDate,
  endDate,
  searchKeyword,
  isOnlyClickedItem,
  isOnlyPdp,
}) => {
  try {
    const params = {
      shopId,
      limit,
      offset,
      startDate: toYMD(startDate),
      endDate: toYMD(endDate),
      searchKeyword,
      isOnlyClickedItem,
      isOnlyPdp,
    };
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT_V2}/dialogues/sessions`,
      {
        params,
      },
    );
    return {
      dialogues: response.data.dialogues,
      totalCount: response.data.totalCount,
    };
  } catch (error) {
    console.error('Error fetching dialogue summaries:', error);
    throw error;
  }
};

export const fetchDialogueDetailsBySession = async ({ dialogueId, shopId }) => {
  const params = {
    dialogueId,
    shopId,
  };
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT_V2}/dialogues/sessions/${dialogueId}`,
      {
        params,
      },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching dialogue details:', error);
    throw error;
  }
};

export const fetchDialogueSummaries = async ({
  shopId,
  limit = 10,
  offset = 0,
  startDate,
  endDate,
  searchKeyword,
  isOnlyClickedItem,
  isOnlyPdp,
}) => {
  try {
    const params = {
      shopId,
      limit,
      offset,
      startDate: toYMD(startDate),
      endDate: toYMD(endDate),
      searchKeyword,
      isOnlyClickedItem,
      isOnlyPdp,
    };
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT_V2}/dialogues`,
      {
        params,
      },
    );
    return {
      dialogues: response.data.dialogues,
      totalCount: response.data.totalCount,
    };
  } catch (error) {
    console.error('Error fetching dialogue summaries:', error);
    throw error;
  }
};

export const fetchDialogueDetails = async ({ userId, shopId, limit = 10, offset = 0 }) => {
  const params = {
    userId,
    shopId,
    limit,
    offset,
  };
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT_V2}/dialogues/${userId}`,
      {
        params,
      },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching dialogue details:', error);
    throw error;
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
  const formattedStartDate = getFormattedDate(startDate);
  if (!endDate) {
    return;
  }
  const formattedEndDate = getFormattedDate(endDate);
  const url = `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT_V2}/dialogues/downloadData`;

  const params = {
    shopId,
    startDate,
    endDate,
    searchKeyword,
    isOnlyClickedItem,
    isOnlyPdp,
  };

  const response = await axios.get(url, { params, responseType: 'blob' });

  const blob = new Blob([response.data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const urlObj = window.URL.createObjectURL(blob);

  const disposition = response.headers['content-disposition'];
  const match = disposition?.match(/filename="?([^"]+)"?/);
  const fileName = `dialogue-download-${formattedStartDate}-${formattedEndDate}.xlsx`;
  const filename = match?.[1] || fileName;

  const link = document.createElement('a');
  link.href = urlObj;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(urlObj);
};
