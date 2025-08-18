import { useState } from "react";
import { useTranslation } from "react-i18next";
import { usePartnerStore } from "@/shared/store/partnerStore";
import { AgentCustom } from "@/features/designMode/components/AgentCustom";
import type { 
    PreviewState, 
    AgentCustomContainerProps,
} from "@/features/designMode/types/designMode.types";
import { useOutletContext } from "react-router-dom";
import { generateStartExample } from "@/apis/services/create/api";
import type { ChatbotTrainStatus } from "@/shared/types/shared.types";

export const AgentCustomContainer = (props: AgentCustomContainerProps) => {
    const { 
        compProps,
        noticeBannerProps,
    } = props;
    
    const { t, ready } = useTranslation();
    const { chatbotTrainStatus } = useOutletContext<{ chatbotTrainStatus: ChatbotTrainStatus }>();

    // UI state
    const [previewState, setPreviewState] = useState<PreviewState>('default');

    // store data
    const { partnerId, accessLevel, partnerType } = usePartnerStore();

    return (
        <AgentCustom
            partnerId={partnerId}
            partnerType={partnerType}
            initSettings={compProps.initSettings}
            updateSetting={compProps.updateSetting}
            isContentOpen={compProps.isContentOpen}
            setIsContentOpen={compProps.setIsContentOpen}
            setIsFloatingCustomOpen={compProps.setIsFloatingCustomOpen}
            setClickedButton={compProps.setClickedButton}
            setUnsavedChanges={compProps.setUnsavedChanges}
            avatarList={compProps.avatarList}
            selectedAvatarId={compProps.selectedAvatarId}
            setSelectedAvatarId={compProps.setSelectedAvatarId}
            previewState={previewState}
            setPreviewState={setPreviewState}
            setIsNoticeBannerVisible={noticeBannerProps.setIsVisible}
            chatbotTrainStatus={chatbotTrainStatus}
            generateStartExample={generateStartExample}
            t={t}
            ready={ready}
        />
    );
};