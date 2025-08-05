import { create, StateCreator } from "zustand";
import { devtools } from "zustand/middleware";

interface LayoutStore {
    currentPage: string;
    setCurrentPage: (currentPage: string) => void;
    // 추후 사이드바 열림 여부 추가 예정
    // isSideNavOpen: boolean;
    // setIsSideNavOpen: (isSideNavOpen: boolean) => void;
}

type LayoutStoreStateCreator = StateCreator<LayoutStore, [['zustand/devtools', never]], [], LayoutStore>;

export const useLayoutStore = create<LayoutStore, [['zustand/devtools', never]]>(
    devtools(
        ((set) => ({
            currentPage: '',
            setCurrentPage: (currentPage: string) => set({ currentPage }),
            // isSideNavOpen: false,
            // setIsSideNavOpen: (isSideNavOpen: boolean) => set({ isSideNavOpen }),
        })) as LayoutStoreStateCreator,
        {
            name: 'layout-store',
        },
    )
);