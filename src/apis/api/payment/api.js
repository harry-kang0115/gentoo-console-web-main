import axios from "axios";

export const requestPayment = async (amount, shopId, itemName) => {
    try {
        const response = await axios.post(
            process.env.REACT_APP_PAYMENT_URL + '/request',
            {
                amount: amount,
                shopId: shopId,
                itemName: itemName,
            },
            {
                headers: {}
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling requestPayment api: ${error}`);
    }
}

export const postPaymentConfirm = async (shopId, paymentKey, orderId, amount) => {
    try {
        const response = await axios.post(
            process.env.REACT_APP_PAYMENT_URL + '/confirm',
            {
                shopId: shopId,
                paymentKey: paymentKey,
                orderId: orderId,
                amount: amount,
            },
            {
                headers: {}
            }
        )
        return response;
    } catch (error) {
        console.error(`Error while calling postPaymentConfirm api: ${error}`);
    }
}

export const requestBillingCustomerKey = async (shopId) => {
    try {
        const response = await axios.post(
            process.env.REACT_APP_BILLING_URL + '/customer-key',
            {
                shopId: shopId,
            },
            {
                headers: {}
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling requestBillingCustomerKey api: ${error}`);
    }
}

export const requestBillingKey = async (shopId, authKey, customerKey, planType, billingType) => {
    try {
        const response = await axios.post(
            process.env.REACT_APP_BILLING_URL + '/billing-key/' + billingType,
            {
                shopId: shopId,
                authKey: authKey,
                customerKey: customerKey,
                planType: planType,
            },
            {
                headers: {}
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling requestBillingKey api: ${error}`);
    }
}   

export const requestBillingKeyReplace = async (shopId, authKey,customerKey) => {
    try {
        const response = await axios.post(
            process.env.REACT_APP_BILLING_URL + '/billing-key/replace',
            {
                shopId: shopId,
                authKey: authKey,
                customerKey: customerKey,
            },
            {
                headers: {}
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling requestBillingKeyReplace api: ${error}`);
    }
}

export const getBillingHistory = async (shopId) => {
    try {
        const response = await axios.get(
            process.env.REACT_APP_PAYMENT_URL + '/info/' + shopId,
            {
                headers: {}
            }
        )
        return response.data;
    } catch (error) {
        console.error(`Error while calling getBillingHistory api: ${error}`);
    }
}