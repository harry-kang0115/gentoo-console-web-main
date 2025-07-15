import axios from 'axios';

export const fetchGuildlines = async (shopId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CUSTOM_PROMPT_ENDPOINT}/${shopId}`,
      {
        headers: {},
      },
    );

    return response.data;
  } catch (error) {
    console.error(`Error while calling fetchGuildlines api: ${error}`);
  }
};

export const updateGuidelines = async (type, payload, prevIntroducton, prevPersona) => {
  const shopId = sessionStorage.getItem('sid');
  let basicPayload = {};
  if (payload.id === 'null' || payload.id.length === 0) {
    payload.id = null;
  }

  if (type === 'basicSettingData') {
    basicPayload = {
      id: payload.id || null,
      activated: Boolean(payload.activated),
      introduction: payload.type === 'company' ? payload.answer : prevIntroducton,
      persona: payload.type === 'persona' ? payload.answer : prevPersona,
    };
  }
  const url = `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CUSTOM_PROMPT_ENDPOINT}/${shopId}${type === 'basicSettingData' ? '/basic' : ''}`;
  try {
    const response = await axios.put(url, type === 'basicSettingData' ? basicPayload : payload, {
      headers: {},
    });
    return response.data;
  } catch (error) {
    console.error(`Error while calling updateGuildlines api: ${error}`);
  }
};

export const deleteGuildlines = async (id) => {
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
    console.error(`Error while calling deleteGuildlines api: ${error}`);
  }
};

export const fetchGuildlineTemplates = async () => {
  const lang = localStorage.getItem('lang') || 'ko';
  const locale = lang === 'ko' ? 'ko_KR' : 'en_US';
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_GUIDELINE_TEMPLATE_ENDPOINT_V2}?locale=${locale}`,
    );
    return response.data.templates;
  } catch (error) {
    console.error(`Error while calling fetchPromptTemplates api: ${error}`);
  }
};

export const fetchGuildlineTemplateDetail = async (templateCode) => {
  const lang = localStorage.getItem('lang') || 'ko';
  const locale = lang === 'ko' ? 'ko_KR' : 'en_US';
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_GUIDELINE_TEMPLATE_ENDPOINT_V2}/${templateCode}?locale=${locale}`,
    );
    return response.data;
  } catch (error) {
    console.error(`Error while calling fetchGuildlineTemplateDetail api: ${error}`);
  }
};

// export const deployGuildlines = async () => {
//   const shopId = sessionStorage.getItem('sid');
//   try {
//     const response = await axios.post(
//       `${import.meta.env.VITE_API_MAIN_BASE_URL}${import.meta.env.VITE_CUSTOM_PROMPT_ENDPOINT}/${shopId}`,
//       {},
//       {
//         headers: {},
//       },
//     );
//     return response.data;
//   } catch (error) {
//     console.error(`Error while calling deployGuildlines api: ${error}`);
//   }
// };
