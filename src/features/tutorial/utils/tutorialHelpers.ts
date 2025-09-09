import { tutorialDataShopify, tutorialDataCafe24 } from "../data/tutorialData";
import type { tutorialPartnerType } from "../constants/tutorialConfig";
import { TUTORIAL_PARTNER_TYPES } from "../constants/tutorialConfig";

export const getStepsByPartner = (partnerType: string) => {
    if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
        return tutorialDataShopify;
    } 
    if (TUTORIAL_PARTNER_TYPES.includes(partnerType)) {
        return tutorialDataCafe24;
    }
    return tutorialDataCafe24;
};

export const computeButtonVisibility = (options: {
    partnerType: tutorialPartnerType;
    completedStepIds: number[];
    clickedStepId: number | null;
    currentStepId: number;
  }) => {
    const { partnerType, completedStepIds, clickedStepId, currentStepId } = options;
  
    // 아래 로직은 현재 파일들에서 보이던 분기를 요약/이식한 "자리"입니다.
    // (실제 프로젝트의 규칙 그대로 옮기면 됨)
    let isSkipVisible = false;
    let isExploreDisabled = false;
  
    if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
      if (completedStepIds.includes(1)) {
        isSkipVisible = true;
        isExploreDisabled = false;
      } else if (currentStepId > 1) {
        isSkipVisible = true;
        isExploreDisabled = false;
      } else {
        isSkipVisible = false;
        isExploreDisabled = clickedStepId !== 1;
      }
    } else { // cafe24, godomall, imweb 등
      if (!completedStepIds.includes(1)) {
        isSkipVisible = false;
        isExploreDisabled = clickedStepId !== 1;
      } else {
        isSkipVisible = true;
        isExploreDisabled = false;
      }
    }
  
    return { isSkipVisible, isExploreDisabled };
  }