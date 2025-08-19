import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

interface TourStore {
    shouldStartTour: boolean;
    setShouldStartTour: (shouldStartTour: boolean) => void;
}

interface TutorialUIStore {
    clickedStepId: number;
    setClickedStepId: (clickedStepId: number) => void;
    clickedStepData: any;
    setClickedStepData: (clickedStepData: any) => void;
    exploreButtonDisabled: boolean;
    setExploreButtonDisabled: (exploreButtonDisabled: boolean) => void;
    isSkipButtonVisible: boolean;
    setIsSkipButtonVisible: (isSkipButtonVisible: boolean) => void;
    isUpdateAnimationVisible: boolean;
    setIsUpdateAnimationVisible: (isUpdateAnimationVisible: boolean) => void;
    isToastVisible: boolean;
    setIsToastVisible: (isToastVisible: boolean) => void;
}

interface TutorialModalUIStore {
    isTutorialModalVisible: boolean;
    setIsTutorialModalVisible: (isTutorialModalVisible: boolean) => void;
    tutorialModalType: string;
    setTutorialModalType: (tutorialModalType: string) => void;
    tutorialProgressVisible: boolean;
    setTutorialProgressVisible: (tutorialProgressVisible: boolean) => void;
    isHoveringTutorialMenu: boolean;
    setIsHoveringTutorialMenu: (isHoveringTutorialMenu: boolean) => void;
    isHoveringTutorialModal: boolean;
    setIsHoveringTutorialModal: (isHoveringTutorialModal: boolean) => void;
    modalPosition: {
        bottom: number;
        left: number;
    };
    setModalPosition: (modalPosition: { bottom: number; left: number; }) => void;
}

interface TutorialStore {
    currentStepId: number;
    setCurrentStepId: (currentStepId: number) => void;
    completedStepIds: number[];
    setCompletedStepIds: (completedStepIds: number[]) => void;
    progressBarStatus: number;
    setProgressBarStatus: (progressBarStatus: number) => void;
}


export const useTourStore = create<TourStore>()(
    devtools(
        persist(
        (set) => ({
            shouldStartTour: false,
            setShouldStartTour: (shouldStartTour) => set({ shouldStartTour }),
        }),
        {
            name: 'tourStore',
            storage: createJSONStorage(() => sessionStorage),
        }
    ))
);

export const useTutorialStore = create<TutorialStore>()(
    devtools(
        persist(
            (set) => ({
                currentStepId: 1,
                setCurrentStepId: (currentStepId) => set({ currentStepId }),
                completedStepIds: [],
                setCompletedStepIds: (completedStepIds) => set({ completedStepIds }),
                progressBarStatus: 1,
                setProgressBarStatus: (progressBarStatus) => set({ progressBarStatus }),
        }),
        {
            name: 'tutorialStore',
            storage: createJSONStorage(() => sessionStorage),
        }
    ))
);

export const useTutorialUIStore = create<TutorialUIStore>()(
    devtools(
        (set) => ({
            clickedStepId: 1,
            setClickedStepId: (clickedStepId) => set({ clickedStepId }),
            clickedStepData: null,
            setClickedStepData: (clickedStepData) => set({ clickedStepData }),
            exploreButtonDisabled: false,
            setExploreButtonDisabled: (exploreButtonDisabled) => set({ exploreButtonDisabled }),
            isSkipButtonVisible: false,
            setIsSkipButtonVisible: (isSkipButtonVisible) => set({ isSkipButtonVisible }),
            isUpdateAnimationVisible: false,
            setIsUpdateAnimationVisible: (isUpdateAnimationVisible) => set({ isUpdateAnimationVisible }),
            isToastVisible: false,
            setIsToastVisible: (isToastVisible) => set({ isToastVisible }),
        }),
        {
            name: 'tutorialUIStore',
        }
    ));

export const useTutorialModalUIStore = create<TutorialModalUIStore>()(
    devtools(
        persist(
            (set) => ({
                isTutorialModalVisible: false,
                setIsTutorialModalVisible: (isTutorialModalVisible) => set({ isTutorialModalVisible }),
                tutorialModalType: 'hover',
                setTutorialModalType: (tutorialModalType) => set({ tutorialModalType }),
                tutorialProgressVisible: false,
                setTutorialProgressVisible: (tutorialProgressVisible) => set({ tutorialProgressVisible }),
                isHoveringTutorialMenu: false,
                setIsHoveringTutorialMenu: (isHoveringTutorialMenu) => set({ isHoveringTutorialMenu }),
                isHoveringTutorialModal: false,
                setIsHoveringTutorialModal: (isHoveringTutorialModal) => set({ isHoveringTutorialModal }),
                modalPosition: {
                    bottom: 0,
                    left: 0,
                },
                setModalPosition: (modalPosition) => set({ modalPosition }),
            }),
            {
                name: 'tutorialModalUIStore',
                storage: createJSONStorage(() => sessionStorage),
            }
    ))
);