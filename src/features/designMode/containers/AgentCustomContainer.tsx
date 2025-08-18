import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { usePartnerStore } from "@/shared/store/partnerStore";
import { AgentCustom } from "@/features/designMode/components/AgentCustom";
import type { 
    PreviewState, 
    AgentCustomContainerProps
} from "@/features/designMode/types/designMode.types";
import { useOutletContext } from "react-router-dom";
import { generateStartExample } from "@/apis/services/create/api";
import type { TrainingStore } from "@/features/tutorial/stores/trainingStore";
import { useExamplesLogic } from "../hooks/useExamplesLogic";
import { useColorLogic } from "../hooks/useColorLogic";
import { useCarouselTypeLogic } from "../hooks/useCarouselTypeLogic";

export const AgentCustomContainer = (props: AgentCustomContainerProps) => {
    const { 
        compProps,
        noticeBannerProps,
    } = props;
    
    const { t, ready } = useTranslation();
    const { chatbotTrainStatus } = useOutletContext<TrainingStore>();

    // UI state
    const [previewState, setPreviewState] = useState<PreviewState>('default');
    
    // Stabilize setPreviewState to prevent infinite re-renders
    const stableSetPreviewState = useCallback((state: PreviewState) => {
        setPreviewState(state);
    }, []);

    // Store data
    const { partnerId, accessLevel, partnerType } = usePartnerStore();
    
    // Examples business logic via custom hook
    console.log('chatbotTrainStatus', chatbotTrainStatus);
    const isFinalPreviewTrained = chatbotTrainStatus.status === 'ALL';
    const generatingText = t('designMode.generating');
    
    const {
        examples,
        handleExampleTextChange,
        handleAddExample,
        handleDeleteExample,
        handleRegenerateExample,
    } = useExamplesLogic({
        initExamples: compProps.initSettings?.examples,
        updateSetting: compProps.updateSetting,
        setPreviewState: stableSetPreviewState,
        setIsNoticeBannerVisible: noticeBannerProps.setIsVisible,
        generateStartExample,
        partnerId,
        generatingText,
        isFinalPreviewTrained,
    });

    // Color business logic via custom hook
    const {
        background,
        openPicker,
        selected,
        handleChangeComplete,
        handleOpenPicker,
        handleClosePicker,
    } = useColorLogic({
        initColor: compProps.initSettings?.colorCode || [],
        updateSetting: compProps.updateSetting,
        setPreviewState: stableSetPreviewState,
    });

    // Carousel type business logic via custom hook
    const {
        selected: carouselSelected,
        handleCarouselTypeClick,
    } = useCarouselTypeLogic({
        initCarouselType: compProps.initSettings?.carouselType || 'single',
        updateSetting: compProps.updateSetting,
        setPreviewState: stableSetPreviewState,
    });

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
            // Examples business logic props
            examples={examples}
            isFinalPreviewTrained={isFinalPreviewTrained}
            onExampleTextChange={handleExampleTextChange}
            onAddExample={handleAddExample}
            onDeleteExample={handleDeleteExample}
            onRegenerateExample={handleRegenerateExample}
            // Color business logic props
            colorBackground={background}
            colorOpenPicker={openPicker}
            colorSelected={selected}
            onColorChangeComplete={handleChangeComplete}
            onColorOpenPicker={handleOpenPicker}
            onColorClosePicker={handleClosePicker}
            // Carousel type business logic props
            carouselSelected={carouselSelected}
            onCarouselTypeClick={handleCarouselTypeClick}
        />
    );
};