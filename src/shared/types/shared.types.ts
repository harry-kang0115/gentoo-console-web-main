/* Types for Shared Status */

// export type ChatbotTrainStatus = {
//     status: ChatbotTrainStatusStatus;
//     categoryName: string;
// }

// export type ChatbotTrainStatusStatus = 'ALL' | 'PREVIEW' | 'NONE';

/* Types for Unit Components */

export type NoticeBannerProps = {
    isVisible: boolean;
    setIsVisible: (isVisible: boolean) => void;
    bannerType: 'success' | 'warning' | string;
    text: string;
}