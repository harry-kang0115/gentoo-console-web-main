import { create } from 'zustand';

export type ChatbotTrainStatusType = 'ALL' | 'PREVIEW' | 'NONE';

export interface TrainingStore {
    chatbotTrainStatus: {
        status: ChatbotTrainStatusType;
        categoryName: string;
    };
    setChatbotTrainStatus: (status: ChatbotTrainStatusType, categoryName: string) => void;
}

export const useTrainingStore = create<TrainingStore>((set) => ({
    chatbotTrainStatus: {
        status: 'NONE',
        categoryName: '',
    },
    setChatbotTrainStatus: (status: ChatbotTrainStatusType, categoryName: string) => set({ chatbotTrainStatus: { status, categoryName } }),
}));