import { create, StateCreator } from 'zustand';
import { devtools } from 'zustand/middleware';

interface ChatbotStore {
    chatbotInfo: any;
    chatbotId: string;
    chatAgent: string;
    setChatbotInfo: (chatbotInfo: any) => void;
    setChatbotId: (chatbotId: string) => void;
    setChatAgent: (chatAgent: string) => void;
}

type ChatbotStoreStateCreator = StateCreator<ChatbotStore, [['zustand/devtools', never]], [], ChatbotStore>;

export const useChatbotStore = create<ChatbotStore, [['zustand/devtools', never]]>(
    devtools(
        ((set) => ({
            chatbotInfo: {},
            setChatbotInfo: (chatbotInfo: any) => set({ chatbotInfo }),
            chatbotId: '',
            setChatbotId: (chatbotId: string) => set({ chatbotId }),
            chatAgent: '',
            setChatAgent: (chatAgent: string) => set({ chatAgent }),
        })) as ChatbotStoreStateCreator,
        {
            name: 'chatbotStore',
        },
    )
);