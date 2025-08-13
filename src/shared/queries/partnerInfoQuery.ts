import { useQuery } from "@tanstack/react-query";
import { usePartnerStore } from "@shared/store/partnerStore";
import { getAccountInfo } from "@/apis/api/auth/api";

export const usePartnerInfoQuery = () => {
    const { partnerId } = usePartnerStore();
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['partnerInfo'],
        queryFn: () => getAccountInfo(partnerId),
        enabled: !!partnerId,
    });
    return { data, isLoading, isError, error };
}