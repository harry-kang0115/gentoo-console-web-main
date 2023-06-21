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
        console.error(`Error while calling chat API: ${error.message}`);
        throw error;
    }
}