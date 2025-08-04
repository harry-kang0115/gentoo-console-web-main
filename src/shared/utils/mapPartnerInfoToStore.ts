import { usePartnerStore } from "@shared/store/partnerStore";
import { useChatbotStore } from "@shared/store/chatbotStore";
import { useBillingStore } from "@shared/store/billingStore";

export const mapPartnerInfoToStore = (partnerInfo: any) => {
    console.log('[DEBUG] mapPartnerInfoToStore partnerInfo: ', partnerInfo);
    usePartnerStore.getState().setPartnerInfo({
        partnerId: partnerInfo.partnerId,
        shopId: partnerInfo.shopId,
        partnerType: partnerInfo.partnerType,
        accessLevel: partnerInfo.accessLevel,
        initializeState: partnerInfo.initializeState,
        isAnalyticsReady: partnerInfo.isAnalyticsReady,
        isDeployed: partnerInfo.isDeployed,
        shopUrl: partnerInfo.shopUrl,
        shopName: partnerInfo.shopName,
    });

    useChatbotStore.getState().setChatbotInfo({
        chatbotId: partnerInfo[0]?.chatBotId,
        chatAgent: partnerInfo[0]?.chatAgent,
    });

    useBillingStore.getState().setBillingInfo({
        planType: partnerInfo.planType,
        planExpirationTime: partnerInfo.planExpirationTime,
        planBillingType: partnerInfo.planBillingType,
        planVisibility: partnerInfo.planVisibility,
    });
};