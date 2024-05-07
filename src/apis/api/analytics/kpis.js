import axios from 'axios';

export const getRate = async (userId, entity = '') => {
    try {
        const response = await axios.get(process.env.REACT_APP_DEMO_CONSOLE_DATA_URL + '/console/rate', {
            params: {
                randomId: userId,
                from: '2024-04-01',
                to: '2024-04-29',
                entity: entity,
                email: '',
                chatbotId: '',
            },
            headers: {}
        })
        return response.data.data;
    } catch (error) {
        console.error(`Error while calling getRate API: ${error}`);
    }
}

export const getKeyword10 = async (userId) => {
    try {
        const response = await axios.post(process.env.REACT_APP_DEMO_CONSOLE_DATA_URL + '/console/keyword',
            {
                randomId: userId,
                from: '2024-04-01',
                to: '2024-04-29',
                email: '',
                chatbotId: '',  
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

export const getModalProduct = async (userId, from, to, keyword, entity, email = '', chatbotId = '') => {
    try {
        const response = await axios.get(process.env.REACT_APP_DEMO_CONSOLE_DATA_URL + '/console/keyword/product', {
            params: {
                randomId: userId,
                from: '2024-04-01',
                to: '2024-04-29',
                keyword: keyword,
                entity: entity,
                email: email,
                chatbotId: chatbotId,
            },
            headers: {},
        })
        return response.data.data;
    } catch (error) {
        console.error(`Error while calling getModalProduct API: ${error}`)
    }
}

export const getModalKeyword = async (userId, from, to, keyword, entity, email = '', chatbotId = '') => {
    try {
        const response = await axios.get(process.env.REACT_APP_DEMO_CONSOLE_DATA_URL + '/console/keyword/related', {
            params: {
                randomId: userId,
                from: '2024-04-01',
                to: '2024-04-29',
                keyword: keyword,
                entity: entity,
                email: email,
                chatbotId: chatbotId,
            },
            headers: {},
        })
        return response.data.data;
    } catch (error) {
        console.error(`Error while calling getKeywordRelated API: ${error}`)
    }
}

export const getModalGraphData = async (userId, from, to, keyword, entity, email = '', chatbotId = '') => {
    try {
        const response = await axios.get(process.env.REACT_APP_DEMO_CONSOLE_DATA_URL + '/console/keyword/count', {
            params: {
                randomId: userId,
                from: '2024-04-01',
                to: '2024-04-29',
                keyword: keyword,
                entity: entity,
                email: email,
                chatbotId: chatbotId,
            },
            headers: {},
        })

        console.log('getModalGraphData res', response.data.data);
        return response.data.data;
    } catch (error) {
        console.error(`Error while calling getModalGraphData API: ${error}`)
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
        const response = await axios.post('https://0x95i6wwoj.execute-api.ap-northeast-2.amazonaws.com/dev/console/bookmark', 
            {
                randomId: randomId,
                itemId: itemId,
                bookmark: bookmarkBool,
            },
            {
                headers: {}
            }
        )
    } catch (error) {
        console.error(`Error while calling postBookmark API: ${error}`)
    }
}

export const getBookmark = async (randomId) => {
    try {
        const response = await axios.get('https://0x95i6wwoj.execute-api.ap-northeast-2.amazonaws.com/dev/console/bookmark', {
            params: {
                randomId: randomId,
            },
            headers: {},
        })

        console.log('getBookmark res, ', response.data.data);
        return response.data.data;
    } catch (error) {
        console.error(`Error while calling getBookmark API: ${error}`)
    }
}