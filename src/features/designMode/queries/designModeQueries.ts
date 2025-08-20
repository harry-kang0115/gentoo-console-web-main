import { useQuery } from "@tanstack/react-query";
import { usePartnerStore } from "@shared/store/partnerStore";
import { fetchChatbotInfo, fetchDesignModeSetting } from "@/apis/services/create/api";
import { useChatbotStore } from "@/shared/store/chatbotStore";

export const useDesignModeSettingQuery = () => {
    const { shopId } = usePartnerStore();
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['designModeSetting'],
        queryFn: () => fetchDesignModeSetting(shopId),
        enabled: !!shopId,
    });
    return { data, isLoading, isError, error };
}

export const useChatbotInfoQuery = () => {
    const { partnerId } = usePartnerStore();
    const { chatbotId } = useChatbotStore();
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['chatbotInfo'],
        queryFn: () => fetchChatbotInfo(partnerId, chatbotId),
        enabled: !!partnerId && chatbotId !== '',
    });
    return { data, isLoading, isError, error };
}