import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

interface ChatbotStore {
    chatbotInfo: any;
    chatbotId: string;
    chatAgent: string;
    setChatbotInfo: (chatbotInfo: any) => void;
    setChatbotId: (chatbotId: string) => void;
    setChatAgent: (chatAgent: string) => void;
}

export const useChatbotStore = create<ChatbotStore>()(
    devtools(
        persist(
            (set) => ({
                chatbotInfo: {},
                setChatbotInfo: (chatbotInfo: any) => set({ chatbotInfo }),
                chatbotId: '',
                setChatbotId: (chatbotId: string) => set({ chatbotId }),
                chatAgent: '',
                setChatAgent: (chatAgent: string) => set({ chatAgent }),
            }),
            {
                name: 'chatbot-store',
                storage: createJSONStorage(() => sessionStorage),
            }
        )
    )
);