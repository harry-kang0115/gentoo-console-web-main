import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { usePartnerStore } from "@shared/store/partnerStore";
import { getAccountInfo } from "@/apis/api/auth/api";
import { storeInitData } from "@/apis/services/init";
import { mapPartnerInfoToStore } from "@/shared/utils/mapPartnerInfoToStore";

export const usePartnerInfoQuery = (options = {}) => {
  const { partnerId } = usePartnerStore();

  const query = useQuery({
    queryKey: ['partnerInfo', partnerId],
    queryFn: () => getAccountInfo(partnerId),
    enabled: !!partnerId,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    ...options
  });

  useEffect(() => {
    if (query?.data && query?.isSuccess) {
      storeInitData(query.data);
      mapPartnerInfoToStore(query.data);
    }
  }, [query?.data, query?.isSuccess]);

  return {
    data: query?.data,
    isLoading: query?.isLoading,
    isError: query?.isError,
    error: query?.error,
    refetch: query?.refetch
  };
}
