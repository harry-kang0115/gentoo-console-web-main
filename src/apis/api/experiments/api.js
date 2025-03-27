import axios from "axios";

export const fetchCustomPrompt = async () => {
    const shopId = sessionStorage.getItem('sid');
    try {
        const response = await axios.get(
            process.env.REACT_APP_CUSTOM_PROMPT_URL + `/${shopId}`,
            {
                headers: {}
            }
        )
        console.log("fetchCustomPrompt response", response.data);
        return response.data;
    } catch (error) {
        console.error(`Error while calling fetchCustomPrompt api: ${error}`);
    }
}

export const updateCustomPrompt = async (type, payload) => {
    console.log('updateCustomPrompt', type, payload);
    const shopId = sessionStorage.getItem('sid');
    const promptDataDeployed = JSON.parse(sessionStorage.getItem('prompt-data-deployed'));
    let basicPayload = {};
    // const payload = {
    //     id: null,
    //     type: 'cs',
    //     activated: true,
    //     condition: '고객이 배송 정보를 물어볼 때',
    //     answer: '배송 정보는 1111-2222로 문의하라고 답한다'
    // }
    // const basicPayload = {
    //     id: null,
    //     activated: true,
    //     introduction: "자전거를 렌탈, 구매할 수 있는 쇼핑몰입니다.",
    //     persona: "일목요연하게 설명을 잘 해주는 점원"
          
    // }

    if (type === 'basicSettingData') {
        basicPayload = {
            id: payload.id,
            activated: payload.activated,
            introduction: payload.type === 'company' ? payload.condition : promptDataDeployed?.basicSettingData[0].condition,
            persona: payload.type === 'persona' ? payload.condition : promptDataDeployed?.basicSettingData[1].condition
        };
        console.log('basicPayload @ updateCustomPrompt', basicPayload);
    }
    console.log('basicPayload2 @ updateCustomPrompt', basicPayload);
    const url = process.env.REACT_APP_CUSTOM_PROMPT_URL + `/${shopId}${type === 'basicSettingData' ? '/basic' : ''}`;
    try {
        const response = await axios.put(
            url,
            type === 'basicSettingData' ? basicPayload : payload,
            {
                headers: {}
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling updateCustomPrompt api: ${error}`);
    }
}

export const deleteCustomPrompt = async (id) => {
    const shopId = sessionStorage.getItem('sid');
    try {
        const response = await axios.delete(
            process.env.REACT_APP_CUSTOM_PROMPT_URL + `/${shopId}/${id}`,
            {
                headers : {
                    'Cache-Control' : 'no-cache, no-store, must-revalidate' ,
                    'Pragma' : 'no-cache' ,
                    'Expires' : '0'
                }     
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling deleteCustomPrompt api: ${error}`);
    }
}

export const deployCustomPrompt = async () => {
    const shopId = sessionStorage.getItem('sid');
    try {
        const response = await axios.post(
            process.env.REACT_APP_CUSTOM_PROMPT_URL + `/${shopId}`,
            {},
            {
                headers: {}
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling deployCustomPrompt api: ${error}`);
    }
}