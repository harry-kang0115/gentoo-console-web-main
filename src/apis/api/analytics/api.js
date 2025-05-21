import axios from 'axios';
import { toYMD } from '../utils.js';

export const fetchDialogueSummaries = async ({
    shopId,
    limit = 10,
    offset = 0,
    startDate,
    endDate,
    searchKeyword,
    isOnlyClickedItem,
    isOnlyPdp
}) => {
    try {
        const params = {
            shopId,
            limit,
            offset,
            startDate: toYMD(startDate),
            endDate: toYMD(endDate),
            searchKeyword,
            isOnlyClickedItem,
            isOnlyPdp
        };
        console.log('params', params);
        const response = await axios.get(
            process.env.REACT_APP_ANALYTICS_URL + '/dialogues',
            { params }
        );
        return {
          dialogues: response.data.dialogues,
          totalCount: response.data.totalCount,
      };
    } catch (error) {
        console.error('Error fetching dialogue summaries:', error);
        throw error;
    }
};

export const fetchDialogueDetails = async ({
    userId,
    shopId,
    limit = 10,
    offset = 0
}) => {
    const params = {
      userId,
      shopId,
      limit,
      offset,
    };
    try {
        const response = await axios.get(
            `${process.env.REACT_APP_ANALYTICS_URL}/dialogues/${userId}`,
            { params }
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching dialogue details:', error);
        throw error;
    }
};