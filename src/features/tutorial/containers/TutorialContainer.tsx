import { useState, useEffect } from 'react';
import style from '@/style/tutorial.module.scss';
import { tutorialDataShopify, tutorialDataCafe24 } from '../data/tutorialData';
import { useNavigate } from 'react-router-dom';
import {
  useTutorialData,
  useUpdateTutorialStatusMutation,
  useUpdateTutorialStepUpdateMutation,
} from '../queries/tutorialQueries';
import { updateTrainingToastShown } from '../apis/api';
import { usePartnerStore } from '@/shared/store/partnerStore';
import { useTutorialStore, useTutorialUIStore } from '../stores/tutorialStore';
import Tutorial from '../components/Tutorial';
import { TUTORIAL_PARTNER_TYPES } from '../constants/tutorialConfig';

export const TutorialContainer = () => {
    const { partnerType, partnerId, shopUrl } = usePartnerStore();
    const { completedStepIds, setCompletedStepIds, currentStepId, setCurrentStepId, progressBarStatus, setProgressBarStatus } = useTutorialStore();
    const { clickedStepId, setClickedStepId, clickedStepData, setClickedStepData, exploreButtonDisabled, setExploreButtonDisabled, isSkipButtonVisible, setIsSkipButtonVisible, isUpdateAnimationVisible, setIsUpdateAnimationVisible, isToastVisible, setIsToastVisible } = useTutorialUIStore();

    const { tutorialStatus, trainingStatus, shopifyTheme, isLoading, isError } = useTutorialData(
        partnerId,
        partnerType,
    );
    const navigate = useNavigate();
    const [dotLottieRef, setDotLottieRef] = useState<any>(null);
    const updateTutorialStatusMutation = useUpdateTutorialStatusMutation();
    const updateTutorialStepUpdateMutation = useUpdateTutorialStepUpdateMutation();


    useEffect(() => {
        if (tutorialStatus) {
            setClickedStepId(tutorialStatus.currentStep);
            setCurrentStepId(tutorialStatus.currentStep);
            setCompletedStepIds(
                tutorialStatus.steps
                    .filter((step: any) => step.status === 'completed')
                    .map((step: any) => step.stepSeq),
            );
            setIsUpdateAnimationVisible(tutorialStatus.stepUpdate);
        }
    }, [tutorialStatus]);

    useEffect(() => {
        if (trainingStatus) {
            setProgressBarStatus(trainingStatus.data.currentStep);
            if (
                trainingStatus.data.status === 'running' &&
                trainingStatus.data.restarted &&
                !trainingStatus.data.toastShown
            ) {
                setIsToastVisible(true);
            }
        }
    }, [trainingStatus]);

    useEffect(() => {
        if (isToastVisible) {
            updateTrainingToastShown(partnerId, true);
        }
    }, [isToastVisible]);

    useEffect(() => {
        if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
            setClickedStepData(tutorialDataShopify[clickedStepId - 1] as any);
        } else if (TUTORIAL_PARTNER_TYPES.includes(partnerType)) {
            setClickedStepData(tutorialDataCafe24[clickedStepId - 1] as any);
        }
    }, [clickedStepId]);

    useEffect(() => {
        if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
            if (currentStepId === 4) {
                setIsSkipButtonVisible(false);
                setExploreButtonDisabled(false);
            } else if (currentStepId > 1) {
                setIsSkipButtonVisible(true);
                setExploreButtonDisabled(false);
            } else {
                setIsSkipButtonVisible(false);
                if (clickedStepId === 1) {
                    setExploreButtonDisabled(false);
                } else {
                    setExploreButtonDisabled(true);
                }
            }
        } else if (TUTORIAL_PARTNER_TYPES.includes(partnerType)) {
            if (!completedStepIds.includes(1 as any)) {
                if (clickedStepId === 1) {
                    setIsSkipButtonVisible(false);
                    setExploreButtonDisabled(false);
                } else {
                    setIsSkipButtonVisible(false);
                    setExploreButtonDisabled(true);
                }
            } else if (!completedStepIds.includes(3 as any)) {
                if (clickedStepId === 4) {
                    setIsSkipButtonVisible(false);
                    setExploreButtonDisabled(true);
                } else if (clickedStepId === 2) {
                    setIsSkipButtonVisible(true);
                    setExploreButtonDisabled(false);
                } else {
                    setIsSkipButtonVisible(false);
                    setExploreButtonDisabled(false);
                }
            } else {
                setIsSkipButtonVisible(false);
                setExploreButtonDisabled(false);
            }
        }
    }, [currentStepId, clickedStepId]);

    useEffect(() => {
        const onComplete = () => {
            setIsUpdateAnimationVisible(false);
            updateTutorialStepUpdateMutation.mutate({ partnerId, value: false } as any);
        };

        if (dotLottieRef) {
            dotLottieRef.addEventListener('complete', onComplete as any);
        }

        return () => {
            if (dotLottieRef) {
                dotLottieRef.removeEventListener('complete', onComplete as any);
            }
        };
    }, [dotLottieRef]);

    const dotLottieRefCallback = (dotLottie: any) => {
        setDotLottieRef(dotLottie);
    };

    // Handle loading state (just in case)
    if (isLoading) {
        return (
            <div
                className={style.Tutorial__Container}
                style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '400px',
                }}
            >
                <div className={style.Tutorial__Board}>
                    <img
                        src='/img/units/loading-ani-L.gif'
                        width={839}
                        height={472}
                        style={{ objectFit: 'cover' }}
                        alt='loading-ani-L'
                    />
                </div>
            </div>
        );
    }

    if (isError) {
        console.log('isError');
        navigate('/home');
        return;
    }
    return (
        <div>
            <Tutorial
                tutorialStatus={tutorialStatus}
                partnerType={partnerType}
                partnerId={partnerId}
                shopUrl={shopUrl}
                shopifyTheme={shopifyTheme}
                currentStepId={currentStepId}
                progressBarStatus={progressBarStatus}
                completedStepIds={completedStepIds}
                clickedStepId={clickedStepId}
                setClickedStepId={setClickedStepId}
                clickedStepData={clickedStepData}
                setClickedStepData={setClickedStepData}
                exploreButtonDisabled={exploreButtonDisabled}
                setExploreButtonDisabled={setExploreButtonDisabled}
                isSkipButtonVisible={isSkipButtonVisible}
                setIsSkipButtonVisible={setIsSkipButtonVisible}
                isUpdateAnimationVisible={isUpdateAnimationVisible}
                setIsUpdateAnimationVisible={setIsUpdateAnimationVisible}
                isToastVisible={isToastVisible}
                setIsToastVisible={setIsToastVisible}
                updateTutorialStatusMutation={updateTutorialStatusMutation}
                navigate={navigate}
                dotLottieRefCallback={dotLottieRefCallback}
            />
        </div>
    );
};