import axios from 'axios';
import { format, parseISO, isValid } from 'date-fns';

function toYMD(input) {
  if (!input) {
    return undefined;
  }

  if (input instanceof Date && isValid(input)) {
    return format(input, 'yyyy-MM-dd');
  }

  if (typeof input === 'string') {
    const parsed = parseISO(input);
    if (isValid(parsed)) {
      return format(parsed, 'yyyy-MM-dd');
    }
  }

  return undefined;
}

export const fetchDialogueSummaries = async ({
    shopId,
    limit = 10,
    offset = 0,
    startDate,
    endDate,
    searchKeyword,
    onlyClickedItem
}) => {
    try {
        const params = {
            shopId,
            limit,
            offset,
            startDate: toYMD(startDate),
            endDate: toYMD(endDate),
            searchKeyword,
            onlyClickedItem
        };
        const response = await axios.get(
            'http://localhost:3000/api/analytics/dialogues',
            // process.env.REACT_APP_ANALYTICS_URL + '/api/analytics/dialogues',
            { params }
        );
        return response.data;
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
            `http://localhost:3000/api/analytics/dialogues/${userId}`,
            // `${process.env.REACT_APP_ANALYTICS_URL}/api/analytics/dialogues/${userId}`,
            { params }
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching dialogue details:', error);
        throw error;
    }
};