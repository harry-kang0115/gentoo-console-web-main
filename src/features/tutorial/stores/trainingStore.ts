import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';


export type ChatbotTrainStatusType = 'ALL' | 'PREVIEW' | 'NONE';

export interface ChatbotTrainStatus {
    status: ChatbotTrainStatusType;
    categoryName: string;
}

export interface TrainingStore {
    chatbotTrainStatus: ChatbotTrainStatus;
    setChatbotTrainStatus: (chatbotTrainStatus: ChatbotTrainStatus) => void;
}

export const useTrainingStore = create<TrainingStore>()(
    devtools(
        persist(
        (set) => ({
            chatbotTrainStatus: {
                status: 'NONE',
                categoryName: '',
            },
            setChatbotTrainStatus: (chatbotTrainStatus: ChatbotTrainStatus) => set({ chatbotTrainStatus }),
        }),
        {
            name: 'trainingStore',
            storage: createJSONStorage(() => sessionStorage),
        }
    ))
);