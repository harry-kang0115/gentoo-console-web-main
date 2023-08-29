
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

export const getInsightList = (rawInsightData) => {
    // user numbers converted to ratio(%)
    const totalUserNums = Object.entries(rawInsightData.user_num).reduce((acc, [key, value]) => {
        return acc + value;
    }, 0);
    const userNumsRatio = Object.entries(rawInsightData.user_num).reduce((userNumsRatio, [key, value]) => {
        userNumsRatio[key] = ((value / totalUserNums) * 100).toFixed(0);
        return userNumsRatio;
    }, {'totalUserNums': totalUserNums}); 

    // scatter coordinates conversion
    const coordinates = {
        recommend: [],
        information: [],
    };
    Object.values(rawInsightData.coordinate.recommend).map(val => coordinates.recommend.push({x: val[0], y: val[1]}));
    Object.values(rawInsightData.coordinate.information).map(val => coordinates.information.push({x: val[0], y: val[1]}));
    
    const areaTitle = ['구체적-많은 대화', '추상적-많은 대화', '추상적-적은 대화', '구체적-적은 대화'];
    const areaTitleKey = ['first', 'second', 'third', 'fourth'];
    const tableData = [];

    areaTitleKey.map((data, idx) => {
        tableData.push({
            'title': areaTitle[idx],
            'contents': rawInsightData.keywords[data],
        })
    })
    
    console.log('tableData: ', tableData);

    return {
        userNums: userNumsRatio,
        coordinates: coordinates,
        tableData: tableData,
    }
}