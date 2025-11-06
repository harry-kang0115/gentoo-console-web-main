import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  fetchDialogueSummaryBySession,
  fetchDialogueDetailsBySession,
} from '../../api/analytics/api';

const QUERY_LIMIT = 10;

export function useDialogueSummariesInfiniteQuery({
  shopId,
  startDate,
  endDate,
  searchKeyword,
  isOnlyClickedItem,
  isOnlyPdp,
  isOnlyCsInquiry,
  trackEvent,
}) {
  return useInfiniteQuery({
    queryKey: [
      'dialogueSummaries',
      startDate,
      endDate,
      searchKeyword,
      isOnlyClickedItem,
      isOnlyPdp,
      isOnlyCsInquiry,
    ],
    queryFn: ({ pageParam = 0 }) => {
      // API 호출 시점 로깅
      if (trackEvent) {
        trackEvent('analytics_dialogue_search', {
          search_keyword: searchKeyword || '',
          start_date: startDate,
          end_date: endDate,
          filter_type: isOnlyClickedItem ? 'clicked_item' : isOnlyPdp ? 'pdp_item' : 'all',
          is_pagination: pageParam > 0,
          page_offset: pageParam,
        });
      }
      
      return fetchDialogueSummaryBySession({
        shopId,
        limit: QUERY_LIMIT,
        offset: pageParam,
        startDate,
        endDate,
        searchKeyword,
        isOnlyClickedItem,
        isOnlyPdp,
        isOnlyCsInquiry,
      });
    },
    getNextPageParam: (lastPage, allPages) => {
      const lastPageLength = lastPage.dialogues.length;
      if (!lastPageLength || lastPageLength < QUERY_LIMIT) {
        return null;
      }
      const totalLoaded = allPages.reduce((acc, page) => acc + page.dialogues.length, 0);
      return totalLoaded;
    },
    select: (data) => ({
      dialogues: data.pages.flatMap((page) => page.dialogues),
      totalCount: data.pages[0]?.totalCount ?? 0,
    }),
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
    enabled: !!shopId && !!startDate && !!endDate,
  });
}

export function useDialogueDetailsQuery({ selectedDialogueId, shopId }) {
  return useQuery({
    queryKey: ['dialogueDetails', selectedDialogueId, shopId],
    queryFn: () =>
      fetchDialogueDetailsBySession({
        dialogueId: selectedDialogueId,
        shopId,
      }),
    select: (data) => {
      if (!data || !data.details) return data;
      return {
        ...data,
        details: [...data.details].sort(
          (a, b) => new Date(a.createdTimeUtc) - new Date(b.createdTimeUtc),
        ),
      };
    },
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
    enabled: !!shopId && !!selectedDialogueId,
  });
}
