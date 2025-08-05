import { create } from "zustand";

interface QueryFlagsStore {
    redirect: {
        adminRedirect: boolean;
        shopifyRedirect: boolean;
    };
    experiment: {
        // 추후 AB 테스트 관련 플래그
    }
}

export const useQueryFlagsStore = create<QueryFlagsStore>((set) => ({
    redirect: {
        adminRedirect: false,
        setAdminRedirect: (adminRedirect: boolean) => set((state) => ({ redirect: { ...state.redirect, adminRedirect } })),
        shopifyRedirect: false,
        setShopifyRedirect: (shopifyRedirect: boolean) => set((state) => ({ redirect: { ...state.redirect, shopifyRedirect } })),
    },
    experiment: {
        // 추후 AB 테스트 관련 플래그
    }
}));