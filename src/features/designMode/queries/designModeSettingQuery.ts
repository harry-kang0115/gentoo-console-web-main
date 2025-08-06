import { useQuery } from "@tanstack/react-query";
import { usePartnerStore } from "@shared/store/partnerStore";
import { fetchDesignModeSetting } from "@/apis/services/create/api";

export const useDesignModeSettingQuery = () => {
    const { shopId } = usePartnerStore();
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['designModeSetting'],
        queryFn: () => fetchDesignModeSetting(shopId),
        enabled: !!shopId,
    });
    return { data, isLoading, isError, error };
}