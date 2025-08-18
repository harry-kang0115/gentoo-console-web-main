import { create } from 'zustand';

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
}

interface TutorialStore {
    currentStepId: number;
    setCurrentStepId: (currentStepId: number) => void;
    completedStepIds: number[];
    setCompletedStepIds: (completedStepIds: number[]) => void;
    progressBarStatus: number;
    setProgressBarStatus: (progressBarStatus: number) => void;
}

export const useTourStore = create<TourStore>((set) => ({
    shouldStartTour: false,
    setShouldStartTour: (shouldStartTour) => set({ shouldStartTour }),
}));

export const useTutorialStore = create<TutorialStore>((set) => ({
    currentStepId: 1,
    setCurrentStepId: (currentStepId) => set({ currentStepId }),
    completedStepIds: [],
    setCompletedStepIds: (completedStepIds) => set({ completedStepIds }),
    progressBarStatus: 1,
    setProgressBarStatus: (progressBarStatus) => set({ progressBarStatus }),
}));

export const useTutorialUIStore = create<TutorialUIStore>((set) => ({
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
}));

export const useTutorialModalUIStore = create<TutorialModalUIStore>((set) => ({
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
}));