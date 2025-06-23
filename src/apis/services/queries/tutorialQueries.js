import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTutorialStatus, getTrainingStatus, getShopifyTheme, updateTutorialStatus } from '../../api/tutorial/api';

export function useTutorialStatusQuery(partnerId, enabled = true) {
  return useQuery({
    queryKey: ['tutorialStatus', partnerId],
    queryFn: () => getTutorialStatus(partnerId),
    enabled: !!partnerId && enabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    refetchOnWindowFocus: false,
    select: (data) => {
      if (!data) return data;
      const progress = Math.round(
        data.steps.filter((step) => step.status === 'completed').length / data.steps.length * 100
      );
      const uncompletedSteps = data.steps.filter((step) => step.status !== 'completed');
      if (uncompletedSteps.length > 0) {
        const currentStep = uncompletedSteps[0].stepSeq;
        return { ...data, progress, currentStep };
      } else {
        return { ...data, progress, currentStep: data.steps.length };
      }
    },
  });
}

export function useTrainingStatusQuery(partnerId, enabled = true) {
  return useQuery({
    queryKey: ['trainingStatus', partnerId],
    queryFn: () => getTrainingStatus(partnerId),
    enabled: !!partnerId && enabled,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });
}

export function useShopifyThemeQuery(partnerId, enabled = true) {
  return useQuery({
    queryKey: ['shopifyTheme', partnerId],
    queryFn: () => getShopifyTheme(partnerId),
    enabled: !!partnerId && enabled,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });
}

export function useUpdateTutorialStatusMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ partnerId, stepTitle, stepSeq, binaryStatus, statusValue, required }) =>
      updateTutorialStatus(partnerId, stepTitle, stepSeq, binaryStatus, statusValue, required),
    onSuccess: (data, variables) => {
      // Invalidate and refetch tutorial status query for this partner
      queryClient.invalidateQueries({
        queryKey: ['tutorialStatus', variables.partnerId]
      });
    },
    onError: (error) => {
      console.error('Error updating tutorial status:', error);
    },
  });
}

// Combined hook for tutorial page that fetches all necessary data
export function useTutorialData(partnerId, partnerType) {
  const shouldFetchTutorial = (partnerType === 'shopify' || partnerType === 'cafe24') && !!partnerId;
  
  const tutorialQuery = useTutorialStatusQuery(partnerId, shouldFetchTutorial);
  
  // Only fetch training status if tutorial is not completed
  const shouldFetchTraining = shouldFetchTutorial && 
    tutorialQuery.data && 
    tutorialQuery.data.steps?.[0]?.status !== 'completed';
  
  const trainingQuery = useTrainingStatusQuery(partnerId, shouldFetchTraining);
  
  // Only fetch shopify theme for shopify partners
  const shouldFetchShopifyTheme = partnerType === 'shopify' && !!partnerId;
  const shopifyThemeQuery = useShopifyThemeQuery(partnerId, shouldFetchShopifyTheme);

  console.log(tutorialQuery.data);
  console.log(trainingQuery.data);
  console.log(shopifyThemeQuery.data);

  return {
    tutorialStatus: tutorialQuery.data,
    trainingStatus: trainingQuery.data,
    shopifyTheme: shopifyThemeQuery.data,
    isLoading: tutorialQuery.isLoading || 
               (shouldFetchTraining && trainingQuery.isLoading) ||
               (shouldFetchShopifyTheme && shopifyThemeQuery.isLoading),
    isError: tutorialQuery.isError || trainingQuery.isError || shopifyThemeQuery.isError,
    error: tutorialQuery.error || trainingQuery.error || shopifyThemeQuery.error,
  };
} 