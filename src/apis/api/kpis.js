import axios from "axios";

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

export const getWAU = async () => {
    try {
        const response = await axios.post("https://9cptwlkebc.execute-api.ap-northeast-2.amazonaws.com/dev/data/wau", {});

        // console.log('wau API res: ', response.data);
        return response.data.body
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