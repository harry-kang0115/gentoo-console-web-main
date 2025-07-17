import axios from 'axios';

export const fetchUsagePeriods = async (shopId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT}/v1/usage/paymentDate`,
      {
        params: {
          shopId: shopId,
        },
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching usage periods:', error);
    throw error;
  }
};

export const fetchUsageData = async (shopId, startTime, endTime) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_ANALYTICS_ENDPOINT}/v1/usage`,
      {
        params: {
          shopId: shopId,
          startTime: startTime,
          endTime: endTime,
        },
      },
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching usage data:', error);
    throw error;
  }
};
