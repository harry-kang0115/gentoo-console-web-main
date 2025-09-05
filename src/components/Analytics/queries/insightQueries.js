import { useQuery } from '@tanstack/react-query';
import { getPdpInsightRanking, getPdpInsightSummary } from '../apis/insightApi';
import { usePartnerStore } from '@shared/store/partnerStore';

export function usePdpInsightRankingQuery(startDate, endDate) {
    const { shopId } = usePartnerStore();
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['pdpInsightRanking', startDate, endDate, shopId],
        queryFn: () => getPdpInsightRanking(startDate, endDate, shopId),
        enabled: !!shopId && !!startDate && !!endDate,
        staleTime: 1000 * 60 * 20,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        refetchInterval: false,
    });
    return { data: data?.data?.data, isLoading, isError, error };
}

export function usePdpInsightSummaryQuery(startDate, endDate, productId, enabled = true) {
    const { shopId } = usePartnerStore();
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['pdpInsightSummary', startDate, endDate, productId, shopId],
        queryFn: () => getPdpInsightSummary(startDate, endDate, productId, shopId),
        enabled: !!shopId && !!startDate && !!endDate && !!productId && enabled,
        staleTime: 1000 * 60 * 20,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        refetchInterval: false,
    });
    return { data: data?.data?.insights, isLoading, isError, error };
}