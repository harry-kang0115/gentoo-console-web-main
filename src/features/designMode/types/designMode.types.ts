import type { Dispatch, SetStateAction } from "react";

export type ColorCode = {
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

export type ColorPickerChangeEvent = {
    hex: string;
    rgb: { r: number; g: number; b: number; a: number };
}

export type CarouselType = "single" | "carousel-horizontal" | "carousel-vertical";

export type Position = {
    top: number | null;
    bottom: number | null;
    left: number | null;
    right: number | null;
}

export type Avatar = {
    profileAsset: string;
    floatingAsset: string;
    loadingAsset: {
        expand: string;
        shrink: string;
    };
    avatarId: string;
    ownerShopId: string | null;
    type: 'GENTOO' | 'STANDARD' | 'CUSTOM';
}

export type PreviewState = 'default' | 'loading' | 'carousel';

export type Example = {
    id: number;
    text: string;
    generating: boolean;
    error: boolean;
    lengthError: boolean;
};

export type FloatingButtonPosition = {
    top: number | null;
    bottom: number | null;
    left: number | null;
    right: number | null;
}

export type ChatbotSettingKey = keyof NonNullable<ChatbotInitSettings>;
export type UpdateSettingFn = (key: ChatbotSettingKey, value: unknown, skipCheckingUnsavedChange?: boolean) => void;

export type PreviewStateFn = (state: PreviewState) => void;

export type ChatbotInitSettings = {
    profileImg: string;
    name: string;
    colorCode: ColorCode[];
    greetingMessage: string;
    carouselType: CarouselType;
    exceptKeyword: string[];
    examples: string[];
    position: FloatingButtonPosition;
    mobilePosition: FloatingButtonPosition;
    avatar: Avatar;
} | null;

export type DeployConfirmModalType = 
    'designMode.deployConfirmModal' | 
    'designMode.deployConfirmModal.pttCafe24.paid' | 
    'designMode.deployConfirmModal.pttCafe24.free' | 
    'designMode.deployConfirmModal.pttGentoo.paid' | 
    'designMode.deployConfirmModal.pttGentoo.free';

export interface FloatingCustomContainerProps {
    initSettings: ChatbotInitSettings;
    updateSetting: UpdateSettingFn;
    avatarList: Avatar[];
    selectedAvatarId: string;
  }

export interface FloatingCustomProps {
    isMobile: boolean;
    setIsMobile: Dispatch<SetStateAction<boolean>>;
    fbPos: FloatingButtonPosition;
    mobileFbPos: FloatingButtonPosition;
    deployedPositions: FloatingButtonPosition[];
    setFbPos: Dispatch<SetStateAction<FloatingButtonPosition>>;
    setMobileFbPos: Dispatch<SetStateAction<FloatingButtonPosition>>;
    openDeployPreviewWindow: () => void;
    avatarList: Avatar[];
    selectedAvatarId: string;
    t: (key: string) => string;
}