
export const getKeywordsList = (rawKeywordData) => {
    console.log('rawKeywordData: ', rawKeywordData);
    let topKeywordsArr = [];
    rawKeywordData.top_keywords.map((keyword) => {topKeywordsArr.push(keyword.keyword)});
    return {
        dialogues: rawKeywordData.dialogues,
        topKeywordsObj: rawKeywordData.top_keywords,
        topKeywordsArr: topKeywordsArr,
    }
}