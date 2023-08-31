import axios from "axios";
import { getFormattedDate } from "./utils";

export const getKeywords = async (startDate, endDate) => {
    try {
        const response = await axios.post("https://9cptwlkebc.execute-api.ap-northeast-2.amazonaws.com/dev/data/keyword", {
            "start_date": startDate,
            "end_date": endDate,
        },
            {
                headers: {
                    "Content-Type": "application/json"
                }
            });

        // response.data.body.top_keywords.map((keyword) => {console.log('key: ', keyword.keyword)});

        return response.data.body

    } catch (error) {
        console.error(`Error while calling keyword API: ${error.message}`);
        throw error;
    }
}

export const getInsight = async (date) => {
    let startDate = date;
    let endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    endDate = getFormattedDate(endDate);
    try {
        const response = await axios.get("https://0x95i6wwoj.execute-api.ap-northeast-2.amazonaws.com/dev/console/insight", {
            params: {
                "from": startDate,
                "to": endDate,
            },
            headers: {
                "Content-Type": "application/json;charset=UTF-8"
            }
        });
        return response.data;
    } catch (error) {
        console.error(`Error while calling insight API: ${error.message}`);
        throw error;
    }
}

export const getWAU = async (date) => {
    let toDate = new Date(date);
    toDate.setDate(toDate.getDate() + 6);
    toDate = getFormattedDate(toDate);
    try {
        const response = await axios.get("https://0x95i6wwoj.execute-api.ap-northeast-2.amazonaws.com/dev/console/wau", {
            params: {
                "to": toDate,
            },
            headers: {
                "Content-Type": "application/json"
            }
        });

        return response.data
    } catch (error) {
        console.error(`Error while calling wau API: ${error.message}`);
        throw error;
    }
}

export const getClickRate = async () => {
    try {
        const response = await axios.post("https://9cptwlkebc.execute-api.ap-northeast-2.amazonaws.com/dev/data/click", {});

        // console.log('click rate API res: ', response.data);
        return response.data.body
    } catch (error) {
        console.error(`Error while calling click API: ${error.message}`);
        throw error;
    }
}

export const getProdRate = async () => {
    try {
        const response = await axios.post("https://9cptwlkebc.execute-api.ap-northeast-2.amazonaws.com/dev/data/imp", {});

        // console.log('ProdRate API res: ', response.data);
        return response.data.body
    } catch (error) {
        console.error(`Error while calling imp API: ${error.message}`);
        throw error;
    }
}

export const getCardData = async (date) => {
    console.log('getCard date: ', date);
    let startDate = date;
    let endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    endDate = getFormattedDate(endDate);

    try {
        const response1 = await axios.get("https://0x95i6wwoj.execute-api.ap-northeast-2.amazonaws.com/dev/console/error", {
            params: {
                "from": startDate,
                "to": endDate,
            },
            headers: {
                "Content-Type": "application/json;charset=UTF-8"
            }
        });

        const response2 = await axios.get("https://0x95i6wwoj.execute-api.ap-northeast-2.amazonaws.com/dev/console/impression", {
            params: {
                "from": startDate,
                "to": endDate,
            },
            headers: {
                "Content-Type": "application/json;charset=UTF-8"
            }
        });

        return {
            errorRate: response1.data.rate,
            impression: response2.data.rate,
        };
    } catch (error) {
        console.error(`Error while calling error API: ${error.message}`);
        throw error;
    }
}