import { convertImg } from './api.js';

export const uploadImg = (file, updateSetting) => {
    const formData = new FormData();
    formData.append('file', file);
    

    convertImg(formData)
        .then((res) => updateSetting('profileImg', res));
}