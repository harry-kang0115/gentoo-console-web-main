import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePartnerStore } from "@shared/store/partnerStore";
import { fetchChatbotInfo, updateChatbotInfo } from "@/apis/services/create/api";
import { useChatbotStore } from "../store/chatbotStore";

export const useChatbotInfoQuery = () => {
    const { partnerId } = usePartnerStore();
    const { chatbotId } = useChatbotStore();
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['chatbotInfo'],
        queryFn: () => fetchChatbotInfo(partnerId, chatbotId),
        enabled: !!partnerId && !!chatbotId,
    });
    return { data, isLoading, isError, error };
}

export const useChatbotInfoMutation = () => {
    const queryClient = useQueryClient();
    const { partnerId } = usePartnerStore();
    const { chatbotId } = useChatbotStore();

    return useMutation({
        mutationFn: (settings) => updateChatbotInfo(partnerId, settings, chatbotId),
        onSuccess: () => {
            // Invalidate and refetch chatbot info after successful update
            queryClient.invalidateQueries({ queryKey: ['chatbotInfo'] });
        },
        onError: (error) => {
            console.error('Error updating chatbot info:', error);
        }
    });
}