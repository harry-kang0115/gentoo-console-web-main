import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getTutorialStatus,
  getTrainingStatus,
  getShopifyTheme,
  updateTutorialStatus,
  updateTutorialStepUpdate,
} from '../../api/tutorial/api';
import { useEffect } from 'react';
import { TUTORIAL_PARTNER_TYPES } from '../../../components/Tutorial/constants/tutorialConfig';

export function useTutorialStatusQuery(
  partnerId,
  enabled = true,
  modalType = null,
  setModalType = null,
  setIsModalVisible = null,
  currentPath = null,
) {
  const query = useQuery({
    queryKey: ['tutorialStatus', partnerId],
    queryFn: () => getTutorialStatus(partnerId),
    enabled: !!partnerId && enabled,
    staleTime: 1000 * 60 * 1, // 1 minute
    gcTime: 1000 * 60 * 2, // 2 minutes
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    select: (data) => {
      if (!data) return data;

      // Convert steps object to array
      const stepsArray = Object.values(data.steps || {});

      const progress = Math.round(
        (stepsArray.filter((step) => step.status === 'completed').length / stepsArray.length) * 100,
      );
      const uncompletedSteps = stepsArray.filter((step) => step.status !== 'completed');

      // check if training is finished and update initState if needed
      if (
        stepsArray[0].status === 'completed' &&
        sessionStorage.getItem('initializeState') !== null &&
        Number(sessionStorage.getItem('initializeState')) !== 2
      ) {
        sessionStorage.setItem('initializeState', 2);
      } else if (
        stepsArray[0].status === 'inProgress' &&
        sessionStorage.getItem('initializeState') !== null &&
        Number(sessionStorage.getItem('initializeState')) === 0
      ) {
        sessionStorage.setItem('initializeState', 1);
      }

      if (uncompletedSteps.length > 0) {
        const currentStep = uncompletedSteps[0].stepSeq;
        return { ...data, steps: stepsArray, progress, currentStep, stepUpdate: data.stepUpdate };
      }
      return {
        ...data,
        steps: stepsArray,
        progress,
        currentStep: stepsArray.length,
        stepUpdate: data.stepUpdate,
      };
    },
  });

  useEffect(() => {
    // if stepUpdate is true, show 'fixed' modal
    if (
      query.data?.stepUpdate &&
      setModalType &&
      setIsModalVisible &&
      currentPath &&
      !currentPath.includes('tutorial')
    ) {
      setModalType('fixed');
      setIsModalVisible(true);
    } else if (!query.data?.stepUpdate && modalType === 'fixed') {
      setModalType('hover');
      setIsModalVisible(false);
    }
  }, [query.data, currentPath, modalType]);

  return query;
}

export function useTrainingStatusQuery(partnerId, enabled = true) {
  return useQuery({
    queryKey: ['trainingStatus', partnerId],
    queryFn: () => getTrainingStatus(partnerId),
    enabled: !!partnerId && enabled,
    staleTime: 1000 * 60 * 1, // 1 minute cache
    gcTime: 1000 * 60 * 2, // 2 minutes cache
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchInterval: 1000 * 60 * 1, // 1 minute refetch
  });
}

export function useShopifyThemeQuery(partnerId, enabled = true) {
  return useQuery({
    queryKey: ['shopifyTheme', partnerId],
    queryFn: () => getShopifyTheme(partnerId),
    enabled: !!partnerId && enabled,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });
}

export function useUpdateTutorialStatusMutation() {
  const queryClient = useQueryClient();
  const updateTutorialStepUpdateMutation = useUpdateTutorialStepUpdateMutation();

  return useMutation({
    mutationFn: ({ partnerId, stepTitle, stepSeq, binaryStatus, statusValue, required }) =>
      updateTutorialStatus(partnerId, stepTitle, stepSeq, binaryStatus, statusValue, required),
    onSuccess: (data, variables) => {
      if (variables.stepSeq === 1 && variables.statusValue !== 'completed') {
        // Invalidate and refetch tutorial status query for this partner
        queryClient.invalidateQueries({
          queryKey: ['tutorialStatus', variables.partnerId],
        });
      } else {
        updateTutorialStepUpdateMutation.mutate({
          partnerId: variables.partnerId,
          value: true,
        });
      }
    },
    onError: (error) => {
      console.error('Error updating tutorial status:', error);
    },
  });
}

export function useUpdateTutorialStepUpdateMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partnerId, value }) => updateTutorialStepUpdate(partnerId, value),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['tutorialStatus', variables.partnerId],
      });
    },
    onError: (error) => {
      console.error('Error updating tutorial step update:', error);
    },
  });
}

// Combined hook for tutorial page that fetches all necessary data
export function useTutorialData(partnerId, partnerType) {
  const updateTutorialStatusMutation = useUpdateTutorialStatusMutation();
  const shouldFetchTutorial = TUTORIAL_PARTNER_TYPES.includes(partnerType) && !!partnerId;

  const tutorialQuery = useTutorialStatusQuery(partnerId, shouldFetchTutorial);
  const trainingQuery = useTrainingStatusQuery(partnerId, shouldFetchTutorial);

  useEffect(() => {
    // update training status to tutorial status
    if (tutorialQuery.data && trainingQuery.data && tutorialQuery.data.steps[0]) {
      const trainQstatus = trainingQuery.data.data?.status; // pending, running, success, failed
      const tutQstatus = tutorialQuery.data.steps[0]?.status; // notStarted, inProgress, completed
      const firstStep = tutorialQuery.data.steps[0];

      if (firstStep.stepTitle && firstStep.stepSeq === 1) {
        if (trainQstatus === 'pending' && tutQstatus !== 'notStarted') {
          updateTutorialStatusMutation.mutate({
            partnerId: partnerId,
            stepTitle: firstStep.stepTitle,
            stepSeq: firstStep.stepSeq,
            binaryStatus: false,
            statusValue: 'notStarted',
            required: true,
          });
        } else if (trainQstatus === 'running' && tutQstatus !== 'inProgress') {
          updateTutorialStatusMutation.mutate({
            partnerId: partnerId,
            stepTitle: firstStep.stepTitle,
            stepSeq: firstStep.stepSeq,
            binaryStatus: false,
            statusValue: 'inProgress',
            required: true,
          });
        } else if (trainQstatus === 'success' && tutQstatus !== 'completed') {
          updateTutorialStatusMutation.mutate({
            partnerId: partnerId,
            stepTitle: firstStep.stepTitle,
            stepSeq: firstStep.stepSeq,
            binaryStatus: false,
            statusValue: 'completed',
            required: true,
          });
        }
      }
    }
  }, [tutorialQuery.data, trainingQuery.data]);

  // Only fetch shopify theme for shopify partners
  const shouldFetchShopifyTheme = partnerType === 'shopify' && !!partnerId;
  const shopifyThemeQuery = useShopifyThemeQuery(partnerId, shouldFetchShopifyTheme);

  return {
    tutorialStatus: tutorialQuery.data,
    trainingStatus: trainingQuery.data,
    shopifyTheme: shopifyThemeQuery.data,
    isLoading:
      tutorialQuery.isLoading ||
      trainingQuery.isLoading ||
      (shouldFetchShopifyTheme && shopifyThemeQuery.isLoading),
    isError: tutorialQuery.isError || trainingQuery.isError || shopifyThemeQuery.isError,
    error: tutorialQuery.error || trainingQuery.error || shopifyThemeQuery.error,
  };
}

export const fetchTutorialStatus = async ({
  queryClient,
  partnerId,
  staleTimeMs = 1000 * 60 * 1,
  gcTimeMs = 1000 * 60 * 2,
}) => {
  if (!queryClient || !partnerId) return null;

  const data = await queryClient.fetchQuery({
    queryKey: ['tutorialStatus', partnerId],
    queryFn: () => getTutorialStatus(partnerId),
    staleTime: staleTimeMs,
    gcTime: gcTimeMs,
  });

  const stepsArray = Object.values(data?.steps || {});
  const progress = stepsArray.length
    ? Math.round(
        (stepsArray.filter((step) => step.status === 'completed').length / stepsArray.length) * 100,
      )
    : 0;

  return { data, stepsArray, progress };
};
