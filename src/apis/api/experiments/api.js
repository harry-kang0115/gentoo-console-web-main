import axios from 'axios';

export const fetchCustomPrompt = async () => {
  const shopId = sessionStorage.getItem('sid');
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CUSTOM_PROMPT_ENDPOINT}/${shopId}`,
      {
        headers: {},
      },
    );

    return response.data;
  } catch (error) {
    console.error(`Error while calling fetchCustomPrompt api: ${error}`);
  }
};

export const updateCustomPrompt = async (type, payload) => {
  const shopId = sessionStorage.getItem('sid');
  const promptDataDeployed = JSON.parse(sessionStorage.getItem('prompt-data-deployed'));
  let basicPayload = {};
  if (payload.id === 'null') {
    payload.id = null;
  }

  if (type === 'basicSettingData') {
    basicPayload = {
      id: payload.id || null,
      activated: Boolean(payload.activated),
      introduction:
        payload.type === 'company'
          ? payload.answer
          : promptDataDeployed?.basicSettingData[0]?.condition,
      persona:
        payload.type === 'persona'
          ? payload.answer
          : promptDataDeployed?.basicSettingData[1]?.condition,
    };
  }
  const url = `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CUSTOM_PROMPT_ENDPOINT}/${shopId}${type === 'basicSettingData' ? '/basic' : ''}`;
  try {
    const response = await axios.put(url, type === 'basicSettingData' ? basicPayload : payload, {
      headers: {},
    });
    return response.data;
  } catch (error) {
    console.error(`Error while calling updateCustomPrompt api: ${error}`);
  }
};

export const deleteCustomPrompt = async (id) => {
  const shopId = sessionStorage.getItem('sid');
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CUSTOM_PROMPT_ENDPOINT}/${shopId}/${String(id)}`,
      {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      },
    );
    return response.data;
  } catch (error) {
    console.error(`Error while calling deleteCustomPrompt api: ${error}`);
  }
};

export const deployCustomPrompt = async () => {
  const shopId = sessionStorage.getItem('sid');
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CUSTOM_PROMPT_ENDPOINT}/${shopId}`,
      {},
      {
        headers: {},
      },
    );
    return response.data;
  } catch (error) {
    console.error(`Error while calling deployCustomPrompt api: ${error}`);
  }
};
