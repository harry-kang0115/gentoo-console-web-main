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