import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { fetchDialogueSummaries, fetchDialogueDetails } from '../../api/analytics/api';

const QUERY_LIMIT = 10;

export function useDialogueSummariesInfiniteQuery({
  shopId,
  startDate,
  endDate,
  searchKeyword,
  isOnlyClickedItem,
  isOnlyPdp,
}) {
  return useInfiniteQuery({
    queryKey: [
      'dialogueSummaries',
      startDate,
      endDate,
      searchKeyword,
      isOnlyClickedItem,
      isOnlyPdp,
    ],
    queryFn: ({ pageParam = 0 }) =>
      fetchDialogueSummaries({
        shopId,
        limit: QUERY_LIMIT,
        offset: pageParam,
        startDate,
        endDate,
        searchKeyword,
        isOnlyClickedItem,
        isOnlyPdp,
      }),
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

export function useDialogueDetailsQuery({ selectedUserId, shopId }) {
  return useQuery({
    queryKey: ['dialogueDetails', selectedUserId, shopId],
    queryFn: () =>
      fetchDialogueDetails({
        userId: selectedUserId,
        shopId,
        limit: 1000,
        offset: 0,
      }),
    select: (d) =>
      d.data.map((item) => {
        const isClicked = Array.isArray(item.items) && item.items.some((i) => i.clicked === 1);
        let content = item.content;
        if (item.role === 'user' && (content == null || content === '')) {
          content = '@pdp';
        }
        return { ...item, isClicked, content };
      }),
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
    enabled: !!shopId && !!selectedUserId,
  });
}
