
export const getAccessLevel = (partnerPlan) => {
    switch (partnerPlan) {
        case 'Enterprise':
            return 4;
        case 'Expert':
            return 3;
        case 'Advanced':
            return 2;
        case 'Pro':
            return 1;
        default:
            return 0;
    }
}

export const storeInitData = (obj) => {
    console.log('obj', obj);
    const partnerId = sessionStorage.getItem('ptid');
    sessionStorage.setItem('ptid', partnerId || obj.partnerId);
    sessionStorage.setItem('ptt', obj.partnerType);
    sessionStorage.setItem('l', getAccessLevel(obj.partnerPlan));
    sessionStorage.setItem('cbid', obj.chatBotList[0]?.chatBotId || 1);
    sessionStorage.setItem('initializeState', obj.initializeState);
    sessionStorage.setItem('isAnalyticsReady', obj.isAnalyticsReady);
    sessionStorage.setItem('durl', obj.dashboardURL);
    sessionStorage.setItem('at', obj.activatedTime);
}