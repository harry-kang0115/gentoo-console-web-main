import { create, type StateCreator } from "zustand";
import { devtools } from "zustand/middleware";

type ColorCode = {
    hex: string;
    rgb: {
        r: number;
        g: number;
        b: number;
        a: number;
    };
    red: number;
    green: number;
    blue: number;
    alpha: number;
}   

type CarouselType = "single" | "carousel-horizontal" | "carousel-vertical";

type Position = {
    top: number | null;
    bottom: number | null;
    left: number | null;
    right: number | null;
}

type Avatar = {
    profileAsset: string;
    floatingAsset: string;
    loadingAsset: {
        expand: string;
        shrink: string;
    };
    avatarId: string;
    ownerShopId: string | null;
    type: string;
}

interface DesignModeStore {
    profileImg: string;
    name: string;
    colorCode: ColorCode[];
    greetingMessage: string;
    carouselType: CarouselType;
    exceptKeyword: string[];
    examples: string[];
    position: Position;
    mobilePosition: Position;
    avatar: Avatar;
    setProfileImg: (profileImg: string) => void;
    setName: (name: string) => void;
    setColorCode: (colorCode: ColorCode[]) => void;
    setGreetingMessage: (greetingMessage: string) => void;
    setCarouselType: (carouselType: CarouselType) => void;
    setExceptKeyword: (exceptKeyword: string[]) => void;
    setExamples: (examples: string[]) => void;
    setPosition: (position: Position) => void;
    setMobilePosition: (mobilePosition: Position) => void;
    setAvatar: (avatar: Avatar) => void;
}

type DesignModeStoreStateCreator = StateCreator<DesignModeStore, [['zustand/devtools', never]], [], DesignModeStore>;

export const useDesignModeStore = create<DesignModeStore, [['zustand/devtools', never]]>(
    devtools(
        ((set) => ({
            profileImg: '',
            name: '',
            colorCode: [],
            greetingMessage: '',
            carouselType: 'single',
            exceptKeyword: [],
            examples: [],
            position: { top: null, bottom: null, left: null, right: null },
            mobilePosition: { top: null, bottom: null, left: null, right: null },
            avatar: { profileAsset: '', floatingAsset: '', loadingAsset: { expand: '', shrink: '' }, avatarId: '', type: '', ownerShopId: null },
            setProfileImg: (profileImg: string) => set({ profileImg }),
            setName: (name: string) => set({ name }),
            setColorCode: (colorCode: ColorCode[]) => set({ colorCode }),
            setGreetingMessage: (greetingMessage: string) => set({ greetingMessage }),
            setCarouselType: (carouselType: CarouselType) => set({ carouselType }),
            setExceptKeyword: (exceptKeyword: string[]) => set({ exceptKeyword }),
            setExamples: (examples: string[]) => set({ examples }),
            setPosition: (position: Position) => set({ position }),
            setMobilePosition: (mobilePosition: Position) => set({ mobilePosition }),
            setAvatar: (avatar: Avatar) => set({ avatar }),
        })) as DesignModeStoreStateCreator,
        {
            name: 'design-mode-store',
        },
    )
);