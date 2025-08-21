import axios from 'axios';

export const fetchFeatureFlags = async (shopId) => {
  const response = await axios.get(
    `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_FEATURE_FLAG_ENDPOINT}/${shopId}`,
  );

  console.log('[DEBUG] fetchFeatureFlags', response.data.plan.visibility);
  return response.data.plan.visibility;
};