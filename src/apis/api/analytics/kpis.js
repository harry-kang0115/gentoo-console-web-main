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

        console.log('getKeyword10 res, ', response.data.data);
        return response.data.data;
    } catch (error) {
        console.error(`Error while calling getKeyword10 API: ${error.message}`);
    }
}