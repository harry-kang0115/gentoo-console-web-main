import axios from 'axios';

export const fetchFeatureFlags = async (shopId) => {
  const response = await axios.get(
    `${import.meta.env.VITE_API_CONSOLE_BASE_URL}${import.meta.env.VITE_FEATURE_FLAG_ENDPOINT}`,
    {
      headers: {
        Authorization: `Bearer ${shopId}`,
      },
    },
  );

  return response.data.plan.visibility;
};