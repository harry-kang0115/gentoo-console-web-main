import { usePartnerStore } from "@shared/store/partnerStore";
import { useChatbotStore } from "@shared/store/chatbotStore";
import { useBillingStore } from "@shared/store/billingStore";
import { getAccessLevel } from "@/apis/services/init";

export const mapPartnerInfoToStore = (partnerInfo: any) => {
    usePartnerStore.getState().setPartnerInfo({
        partnerId: partnerInfo.partnerId,
        shopId: partnerInfo.shopId,
        partnerType: partnerInfo.partnerType,
        accessLevel: getAccessLevel(partnerInfo.partnerPlan),
        initializeState: partnerInfo.initializeState,
        isAnalyticsReady: partnerInfo.isAnalyticsReady,
        isDeployed: partnerInfo.isDeployed,
        shopUrl: partnerInfo.shopUrl,
        shopName: partnerInfo.shopName,
    });

    const chatbotStore = useChatbotStore.getState();
    // Convert chatBotId to string and handle undefined case
    const chatbotId = String(partnerInfo.chatBotList[0]?.chatBotId);
    const chatAgent = partnerInfo.chatBotList[0]?.chatAgent || '';
    
    chatbotStore.setChatbotInfo({
        chatbotId,
        chatAgent,
    });
    chatbotStore.setChatbotId(chatbotId);
    chatbotStore.setChatAgent(chatAgent);
    
    const billingStore = useBillingStore.getState();
    billingStore.setBillingInfo({
        planType: partnerInfo.planType,
        planExpirationTime: partnerInfo.planExpirationTime,
        planBillingType: partnerInfo.planBillingType,
        planVisibility: partnerInfo.planVisibility,
    });
    billingStore.setPlanType(partnerInfo.planType);
    billingStore.setPlanExpirationTime(partnerInfo.planExpirationTime);
    billingStore.setPlanBillingType(partnerInfo.planBillingType);
    billingStore.setPlanVisibility(partnerInfo.planVisibility);
};