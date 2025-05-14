import axios from 'axios';

export const fetchUsagePeriods = async (shopId) => {
    try {
        const response = await axios.get(
            process.env.REACT_APP_ANALYTICS_URL + '/usage/paymentDate',
            {
                params: {
                    shopId: shopId
                }
            },
            {
                headers: {}
            }
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching usage periods:', error);
        throw error;
    }
}

export const fetchUsageData = async (shopId, startTime, endTime) => {
    try {
        const response = await axios.get(
            process.env.REACT_APP_ANALYTICS_URL + '/usage',
            {
                params: {
                    shopId: shopId,
                    startTime: startTime,
                    endTime: endTime,
                    channel: '-'
                }
            },
            {
                headers: {}
            }
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching usage data:', error);
        throw error;
    }
}