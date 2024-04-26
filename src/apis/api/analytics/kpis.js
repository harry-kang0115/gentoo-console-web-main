import axios from 'axios';

export const getKeyword10 = async () => {
    try {
        const response = await axios.post(process.env.REACT_APP_DEMO_CONSOLE_DATA_URL + '/console/keyword',
            {
                "userId": 'demo',
                "from": '2024-02-01',
                "to": '2024-02-29',
                "email": 'gentoo@test.com',
                "chatbotId": '6',  
            },
            {
                headers: {
                    "Content-Type": "application/json;charset=UTF-8"
                }
            }
        )

        return response.data.data;
    } catch (error) {
        console.error(`Error while calling getKeyword10 API: ${error.message}`);
    }
}

export const searchProduct = async (randomId, keyword) => {
    try {
        const response = await axios.get('https://0x95i6wwoj.execute-api.ap-northeast-2.amazonaws.com/dev/console/search', {
                params: {
                    randomId: randomId,
                    keyword: keyword,
                },
                headers: {},
        })

        return response.data.data;
    } catch (error) {
        console.error(`Error while calling searchProduct API: ${error}`)
    }
}

export const postBookmark = async (randomId, itemId, bookmarkBool) => {
    try {
        const response = await axios.post('https://0x95i6wwoj.execute-api.ap-northeast-2.amazonaws.com/dev/console/search', 
            {
                randomId: randomId,
                itemId: itemId,
                bookmark: bookmarkBool,
            },
            {
                headers: {}
            }
        )
        console.log('postBookmark res, ', response)
    } catch (error) {
        console.error(`Error while calling postBookmark API: ${error}`)
    }
}