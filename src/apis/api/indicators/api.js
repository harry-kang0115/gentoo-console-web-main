import axios from "axios";

export const fetchDashboardData = async (startDate, endDate, channel, sid, cartPurchaseToggleParameter, funnelToggleParameter) => {
    const dbResponses = [null, null, null];

    try {
        const lineSresponse = await axios.get(
            process.env.REACT_APP_INDICATOR_URL + '/line/small', {
                params: {
                    startDate: startDate,
                    endDate: endDate,
                    channel: channel,
                    shopId: sid,
                },
                headers: {}
            }
        )
        dbResponses[0] = lineSresponse.data.data;

        const lineLresponse = await axios.get(
            process.env.REACT_APP_INDICATOR_URL + '/line/large', {
                params: {
                    startDate: startDate,
                    endDate: endDate,
                    channel: channel,
                    shopId: sid,
                    tab: cartPurchaseToggleParameter,
                },
                headers: {}
            }
        )
        dbResponses[1] = lineLresponse.data.data;

        const barLresponse = await axios.get(
            process.env.REACT_APP_INDICATOR_URL + '/bar/large', {
                params: {
                    startDate: startDate,
                    endDate: endDate,
                    channel: channel,
                    shopId: sid,
                    tab: funnelToggleParameter,
                },
                headers: {}
            }
        )
        dbResponses[2] = barLresponse.data.data;

        return dbResponses;
    } catch (error) {
        console.error(`Error while calling getIndicator API: ${error}`);
    }
}

export const fetchCartPurchaseData = async (startDate, endDate, channel, sid, cartPurchaseToggleParameter) => {
    try {
        const lineLresponse = await axios.get(
            process.env.REACT_APP_INDICATOR_URL + '/line/large', {
                params: {
                startDate: startDate,
                endDate: endDate,
                channel: channel,
                shopId: sid,
                tab: cartPurchaseToggleParameter,
            },
            headers: {}
        }
    )
        return lineLresponse.data.data;
    } catch (error) {
        console.error(`Error while calling getIndicator API: ${error}`);
    }
}

export const fetchFunnelData = async (startDate, endDate, channel, sid, funnelToggleParameter) => {
    try {
        const barLresponse = await axios.get(
            process.env.REACT_APP_INDICATOR_URL + '/bar/large', {
                params: {
                    startDate: startDate,
                    endDate: endDate,
                    channel: channel,
                    shopId: sid,
                    tab: funnelToggleParameter,
                },
                headers: {}
            }
        )
        return barLresponse.data.data;
    } catch (error) {
        console.error(`Error while calling getIndicator API: ${error}`);
    }
}

export const fetchDownloadData = async (startDate, endDate, shopId) => {
    try {
        const response = await axios.get(
            process.env.REACT_APP_INDICATOR_URL + '/download/' + shopId, {
                params: {
                    startDate: startDate,
                    endDate: endDate,
                },
                headers: {},
                responseType: 'blob'
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling downloadData API: ${error}`);
    }
}