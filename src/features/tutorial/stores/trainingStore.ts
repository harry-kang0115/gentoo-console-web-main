import { create } from 'zustand';

export type ChatbotTrainStatusType = 'ALL' | 'PREVIEW' | 'NONE';

export interface ChatbotTrainStatus {
    status: ChatbotTrainStatusType;
    categoryName: string;
}

export interface TrainingStore {
    chatbotTrainStatus: ChatbotTrainStatus;
    setChatbotTrainStatus: (chatbotTrainStatus: ChatbotTrainStatus) => void;
}

export const useTrainingStore = create<TrainingStore>((set) => ({
    chatbotTrainStatus: {
        status: 'NONE',
        categoryName: '',
    },
    setChatbotTrainStatus: (chatbotTrainStatus: ChatbotTrainStatus) => set({ chatbotTrainStatus }),
}));