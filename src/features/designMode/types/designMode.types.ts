import { Dispatch, SetStateAction } from "react";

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
export type UpdateSettingFn = (key: ChatbotSettingKey, value: unknown) => void;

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

export interface AgentCustomContainerProps {
    compProps: {
        initSettings: ChatbotInitSettings;
        updateSetting: UpdateSettingFn;
        isContentOpen: boolean;
        setIsContentOpen: (isContentOpen: boolean) => void;
        setIsFloatingCustomOpen: (isFloatingCustomOpen: boolean) => void;
        setClickedButton: (clickedButton: [boolean, boolean]) => void;
        setUnsavedChanges: (unsavedChanges: boolean) => void;
        avatarList: Array<Avatar>;
        selectedAvatarId: string;
        setSelectedAvatarId: (selectedAvatarId: string) => void;
    };
    noticeBannerProps: {
        isVisible: boolean;
        setIsVisible: (isVisible: boolean) => void;
        bannerType: string;
        text: string;
    };
}

export interface FloatingCustomContainerProps {
    initSettings: ChatbotInitSettings;
    updateSetting: UpdateSettingFn;
    isContentOpen: boolean;
    setIsContentOpen: (isContentOpen: boolean) => void;
    setIsToastVisible: (visible: boolean) => void;
    setIsModalVisible: (visible: boolean) => void;
    setUnsavedChanges: (unsaved: boolean) => void;
    deployBtnDisabled: boolean;
    avatarList: Avatar[];
    selectedAvatarId: string;
    updateChatbotInfo: (partnerId: string, settings: ChatbotInitSettings, chatbotId: string) => Promise<any>;
    handleSetErrorToastMessage: (code: string, setErrorToastMessage: (message: string) => void, setErrorToastHasCta?: (hasCta: boolean) => void) => void;
    setIsErrorToastVisible: (visible: boolean) => void;
    setErrorToastMessage: (message: string) => void;
    setErrorToastHasCta: (hasCta: boolean) => void;
  }

export interface FloatingCustomProps {
    isMobile: boolean;
    fbPos: FloatingButtonPosition;
    mobileFbPos: FloatingButtonPosition;
    deployedPositions: FloatingButtonPosition[];
    setFbPos: Dispatch<SetStateAction<FloatingButtonPosition>>;
    setMobileFbPos: Dispatch<SetStateAction<FloatingButtonPosition>>;
    handleDtTabClick: () => void;
    handleMoTabClick: () => void;
    handlePreviewClick: () => void;
    handleDeployClick: () => void;
    deployBtnDisabled: boolean;
    avatarList: Avatar[];
    selectedAvatarId: string;
    partnerType: string;
    t: (key: string) => string;
}