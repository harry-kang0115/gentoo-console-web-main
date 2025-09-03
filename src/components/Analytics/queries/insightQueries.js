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
    console.log('[DEBUG] ranking data', data);
    return { data: data?.data?.data, isLoading, isError, error };
}

export function usePdpInsightSummaryQuery(startDate, endDate, productId) {
    const { shopId } = usePartnerStore();
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['pdpInsightSummary', startDate, endDate, productId, shopId],
        queryFn: () => getPdpInsightSummary(startDate, endDate, productId, shopId),
        enabled: !!shopId && !!startDate && !!endDate && !!productId,
        staleTime: 1000 * 60 * 20,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        refetchInterval: false,
    });
    console.log('[DEBUG] summary data', data);
    return { data: data?.data?.insights, isLoading, isError, error };
}