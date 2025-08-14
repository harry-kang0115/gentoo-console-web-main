import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

interface AuthStore {
    isLogin: boolean;
    setIsLogin: (isLogin: boolean) => void;
}

export const useAuthStore = create<AuthStore>()(
    devtools(
        persist(
            (set) => ({
                isLogin: false,
                setIsLogin: (isLogin: boolean) => set({ isLogin }),
            }), 
            {
                name: 'auth-store',
                storage: createJSONStorage(() => sessionStorage),
            }
        )
    )
);