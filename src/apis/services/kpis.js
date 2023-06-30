
export const getKeywordsList = (rawKeywordData) => {
    // console.log('rawKeywordData: ', rawKeywordData);
    let topKeywordsArr = [];
    rawKeywordData.top_keywords.map((keyword) => {topKeywordsArr.push(keyword.keyword)});
    return {
        dialogues: rawKeywordData.dialogues,
        topKeywordsObj: rawKeywordData.top_keywords,
        topKeywordsArr: topKeywordsArr,
    }
}

export const getWAUList = (rawWAUData) => {
    // console.log('rawWAUData: ', rawWAUData);

    return {
        WAUdata: [rawWAUData.three_weeks_ago, rawWAUData.two_weeks_ago, rawWAUData.one_week_ago, rawWAUData.this_week],
        revisit: rawWAUData.revisit,
    }
}

export const getClickRateList = (rawClickRateData) => {
    // console.log('rawClickRateData: ', rawClickRateData);

    return {
        recommendCount: [
            rawClickRateData.recommend_count.three_weeks_ago, 
            rawClickRateData.recommend_count.two_weeks_ago, 
            rawClickRateData.recommend_count.one_week_ago, 
            rawClickRateData.recommend_count.this_week,
        ],
        clickRate: [
            rawClickRateData.click_rate.three_weeks_ago?.toFixed(1),
            rawClickRateData.click_rate.two_weeks_ago?.toFixed(1),
            rawClickRateData.click_rate.one_week_ago?.toFixed(1),
            rawClickRateData.click_rate.this_week?.toFixed(1),
        ],
    }
}

export const getProdRateList = (rawProdRateData) => {
    // console.log('rawProdRateData: ', rawProdRateData);

    return {
        impression: rawProdRateData.impressios,
        rate: rawProdRateData.rate,
        total: (rawProdRateData.impressios / rawProdRateData.rate) * 100,
    }
}