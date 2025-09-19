import { useQuery } from "@tanstack/react-query";
import { usePartnerStore } from "@shared/store/partnerStore";
import { getShopInfo } from "@/apis/api/shop/api";

export const useShopInfoQuery = (options = {}) => {
  const { shopId } = usePartnerStore();
  const query = useQuery({
    queryKey: ['shopInfo', shopId],
    queryFn: () => getShopInfo(shopId),
    enabled: !!shopId,
    ...options
  });

  return { data: query.data, isLoading: query.isLoading, isError: query.isError, error: query.error, refetch: query.refetch };
}
