import { create } from 'zustand';

interface TrainingStore {
    chatbotTrainStatus: {
        status: string;
        categoryName: string;
    };
    setChatbotTrainStatus: (status: string, categoryName: string) => void;
}

export const useTrainingStore = create<TrainingStore>((set) => ({
    chatbotTrainStatus: {
        status: '',
        categoryName: '',
    },
    setChatbotTrainStatus: (status: string, categoryName: string) => set({ chatbotTrainStatus: { status, categoryName } }),
}));