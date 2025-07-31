import { convertImg } from './api.js';

export const uploadImg = (file, updateSetting) => {
  const formData = new FormData();
  formData.append('file', file);

  convertImg(formData).then((res) => updateSetting('profileImg', res));
};

export const is4xxError = (error) => {
  console.log('error', error, Number(error.response.status) >= 400 && Number(error.response.status) < 500);
  return Number(error.response.status) >= 400 && Number(error.response.status) < 500;
};