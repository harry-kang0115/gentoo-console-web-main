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

export interface ShopData {
  shopId?: string;
  shopName?: string;
  shopUrl?: string;
  introduction?: string;
  businessCompanyName?: string;
  businessRepresentative?: string;
  businessRegistrationNumber?: string;
  partnerId?: string;
  shopNo?: number;
  externalKey?: string;
  activeChatbotId?: number;
  createdTime?: string;
  updatedTime?: string;
  deletedTime?: string | null;
  suspendedTime?: string | null;
  deployedTime?: string | null;
  analyticsActivatedTime?: string | null;
  activatedTime?: string | null;
  memo?: string;
  internalGrade?: string;
  planType?: string;
  planBillingCycle?: string;
  planExpirationTime?: string | null;
  planTrialStartTime?: string | null;
  planVisibility?: Record<string, unknown>;
  shopType?: string;
  shopStatus?: string;
  cafe24MallId?: string;
  cafe24UserId?: string;
  godomallMallNo?: number;
  isTest?: boolean;
  isInitialAutoDeploy?: boolean;
}
