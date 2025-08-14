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
    type: string;
}

export type PreviewState = 'default' | 'loading' | 'carousel';

export type FloatingButtonPosition = {
    top: number | null;
    bottom: number | null;
    left: number | null;
    right: number | null;
}

export type UpdateSettingFn = (key: string, value: unknown) => void;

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
        setIsContentOpen: (isContentOpen: boolean) => void;
        setIsWidgetSetOpen: (isWidgetSetOpen: boolean) => void;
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