import { useTranslation } from "react-i18next";
import { type Blocker, useBlocker, useNavigate, useOutletContext } from "react-router-dom";
import { useEffect, useState } from "react";
import { ConfirmModal } from "@/components/Units/Modal";
import Toast from "@/components/Units/Toast";
import { TopAccodian } from "@/components/Units/Accodian";
import { AgentCustomContainer } from "@/features/designMode/containers/AgentCustomContainer";
import designModeStyle from "@/features/designMode/styles/designMode.module.scss";
import type { 
    DeployConfirmModalType, 
    ChatbotInitSettings,
    Avatar,
    UpdateSettingFn,
    ChatbotSettingKey
} from "@/features/designMode/types/designMode.types";
import type { ChatbotTrainStatusType, ChatbotTrainStatus } from "@/features/tutorial/stores/trainingStore";
import { usePartnerStore } from "@/shared/store/partnerStore";
import {
    updateChatbotInfo,
} from "@/apis/services/create/api";
import { postSDKScriptTag } from "@/apis/api/auth/api";
import { handleSetErrorToastMessage } from "@/shared/utils/handleSetErrorToastMessage";
import { feCustomErrorCode } from "@/data/errorCode";
import { useChatbotStore } from "@/shared/store/chatbotStore";
import { chatBotInitSettings } from "@/data/unitsData";
import { 
    useTutorialStatusQuery, 
    useUpdateTutorialStatusMutation 
} from "@/features/tutorial/queries/tutorialQueries";

import { TUTORIAL_PARTNER_TYPES } from '@/features/tutorial/constants/tutorialConfig';
import { useGlobalToast } from "@/context/GlobalToastProvider";
import type { GlobalToastContextType } from "@/context/context.types";
import { usePostHogTracking } from "@/hooks/usePostHogTracking";
import { useBillingStore } from "@/shared/store/billingStore";
import { FloatingCustomContainer } from "./FloatingCustomContainer";
import { usePreventClose } from "@/hooks/usePreventClose";
import { 
    useDesignModeSettingQuery, 
    useChatbotInfoQuery 
} from "../queries/designModeQueries";
import FixedPositionFooter from "../components/FixedPositionFooter";

export const DesignModeContainer = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { chatbotTrainStatus } = useOutletContext<{ chatbotTrainStatus: ChatbotTrainStatus }>();
    const { partnerType, partnerId, accessLevel, initializeState } = usePartnerStore();
    const { chatbotId } = useChatbotStore();
    const { planType, planExpirationTime } = useBillingStore();
    const shouldFetchTutorial = TUTORIAL_PARTNER_TYPES.includes(partnerType) && !!partnerId;
    const updateTutorialStatusMutation = useUpdateTutorialStatusMutation() as any;
    const { data: tutorialStatus } = useTutorialStatusQuery(partnerId, shouldFetchTutorial);
    const { showLoadingToast, isLoadingToastVisible } = useGlobalToast() as GlobalToastContextType;
    const { trackPageView } = usePostHogTracking();

    const [isDeployConfirmModalVisible, setIsDeployConfirmModalVisible] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [isSuccessToastVisible, setIsSuccessToastVisible] = useState(false);
    const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
    const [errorToastMessage, setErrorToastMessage] = useState('');
    const [errorToastHasCta, setErrorToastHasCta] = useState(true);
    const [initSettings, setInitSettings] = useState<ChatbotInitSettings>(null);
    const [deployConfirmModalType, setDeployConfirmModalType] = useState<DeployConfirmModalType>('designMode.deployConfirmModal');
    const [isAgentNoticeBannerVisible, setIsAgentNoticeBannerVisible] = useState(false);
    const [isFloatingButtonVisibilityToggleActive, setIsFloatingButtonVisibilityToggleActive] = useState(true);     // TODO: 메타데이터에 추가되면 store에 설정 값 저장하여 가져오기
    const [avatarList, setAvatarList] = useState<Avatar[]>([]);
    const [selectedAvatarId, setSelectedAvatarId] = useState<string>('');
    const { data: designModeSetting, isLoading: isDesignModeSettingLoading, isError: isDesignModeSettingError } = useDesignModeSettingQuery();
    const { data: chatbotInfo, isLoading: isChatbotInfoLoading, isError: isChatbotInfoError } = useChatbotInfoQuery();

    const SCRIPTTAG_DEPLOY_PARTNER_TYPES = ['cafe24', 'godomall', 'imweb'];
    const trialPlanExpired = planType === 'TRIAL' && new Date(planExpirationTime) < new Date();
    const [isFirstDeploy, setIsFirstDeploy] = useState<boolean | undefined>();
    const [deployBtnDisabled, setDeployBtnDisabled] = useState<boolean>(trialPlanExpired
        || chatbotTrainStatus.status === 'NONE'
        || isAgentNoticeBannerVisible
        || (SCRIPTTAG_DEPLOY_PARTNER_TYPES.includes(partnerType) ? (!hasUnsavedChanges && !isFirstDeploy) : !hasUnsavedChanges)
    );

    // 창 닫기 (document navigation) 감지 blocker
    usePreventClose({ unsavedChanges: hasUnsavedChanges });
    // 라우팅 네비게이션 blocker
    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) =>
        hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname,
    ) as Blocker;
      
    // ------- helper functions -------

    const updateSetting: UpdateSettingFn = (key: ChatbotSettingKey, newValue: unknown, skipCheckingUnsavedChange = false) => {
        setInitSettings((prev: any) => {
            if (key === 'avatar') {
                if (newValue && typeof newValue === 'object' && 'avatarId' in newValue) {
                    setSelectedAvatarId(newValue.avatarId as string);
                }
            }

            if (!prev || !Object.prototype.hasOwnProperty.call(prev, key)) {
                return { ...prev, [key]: newValue };
            }

            let isChanged: boolean;
            const prevValue = prev[key];
            if (Array.isArray(prevValue) && Array.isArray(newValue)) {
                isChanged = JSON.stringify(prevValue) !== JSON.stringify(newValue);
            } else if (typeof prevValue === 'object' && prevValue !== null) {
                isChanged = JSON.stringify(prevValue) !== JSON.stringify(newValue);
            } else {
                isChanged = prevValue !== newValue;
            }

            if (isChanged && !skipCheckingUnsavedChange) {
                setHasUnsavedChanges(true);
            }

            return {
                ...prev,
                [key]: newValue,
            };
        });
    };

    const deployCustomSettings = () => {
        if (partnerType === 'cafe24') {
            updateChatbotInfo(partnerId, initSettings, chatbotId)
                .catch((error) => {
                    setIsDeployConfirmModalVisible(false);
                    handleSetErrorToastMessage({
                        errorCode: feCustomErrorCode.designModeDeployError.code as string,
                        setErrorToastMessage,
                        setErrorToastHasCta
                    });
                    setIsErrorToastVisible(true);
                    setHasUnsavedChanges(false);
                    return;
                });
            postSDKScriptTag(partnerId, chatbotId, partnerType)
                .then((res) => {
                    setIsDeployConfirmModalVisible(false);
                    if (isFirstDeploy) {
                        if (!isLoadingToastVisible) {
                            showLoadingToast(
                                t('general.infoMessage.deploying'), 
                                () => {
                                    updateTutorialStatusMutation.mutate({
                                        partnerId,
                                        stepTitle: 'Deployed',
                                        stepSeq: 3,
                                        binaryStatus: true,
                                        statusValue: 'completed',
                                        required: true,
                                    });
                                    setIsSuccessToastVisible(true);
                                });
                            setHasUnsavedChanges(false);
                            sessionStorage.setItem('set', JSON.stringify(initSettings));
                        }
                    } else {
                        setIsSuccessToastVisible(true);
                        setHasUnsavedChanges(false);
                        sessionStorage.setItem('set', JSON.stringify(initSettings));
                    }
                })
                .catch((error) => {
                    setIsDeployConfirmModalVisible(false);
                    handleSetErrorToastMessage({
                        errorCode: feCustomErrorCode.designModeDeployError.code as string,
                        setErrorToastMessage,
                        setErrorToastHasCta
                    });
                    setIsErrorToastVisible(true);
                    setHasUnsavedChanges(false);
                    return;
                });
        } else if (partnerType === 'godomall' || partnerType === 'imweb') {
            updateChatbotInfo(partnerId, initSettings, chatbotId)
                .catch((error) => {
                    setIsDeployConfirmModalVisible(false);
                    handleSetErrorToastMessage({
                        errorCode: feCustomErrorCode.designModeDeployError.code as string,
                        setErrorToastMessage,
                        setErrorToastHasCta
                    });
                    setIsErrorToastVisible(true);
                    setHasUnsavedChanges(false);
                    return;
                });
            postSDKScriptTag(partnerId, chatbotId, partnerType)
                .then((res) => {
                    setIsDeployConfirmModalVisible(false);
                    if (isFirstDeploy) {
                        updateTutorialStatusMutation.mutate({
                            partnerId,
                            stepTitle: 'Deployed',
                            stepSeq: 3,
                            binaryStatus: true,
                            statusValue: 'completed',
                            required: true,
                        });
                        setIsSuccessToastVisible(true);
                        setHasUnsavedChanges(false);
                        sessionStorage.setItem('set', JSON.stringify(initSettings));
                    } else {
                        setIsSuccessToastVisible(true);
                        setHasUnsavedChanges(false);
                        sessionStorage.setItem('set', JSON.stringify(initSettings));
                    }
                })
                .catch((error) => {
                    setIsDeployConfirmModalVisible(false);
                    handleSetErrorToastMessage({
                        errorCode: feCustomErrorCode.designModeDeployError.code as string,
                        setErrorToastMessage,
                        setErrorToastHasCta
                    });
                    setIsErrorToastVisible(true);
                    setHasUnsavedChanges(false);
                    return;
                });
        } else {
            updateChatbotInfo(partnerId, initSettings, chatbotId)
            .then((res) => {
                setIsDeployConfirmModalVisible(false);
                setIsSuccessToastVisible(true);
                setHasUnsavedChanges(false);
                sessionStorage.setItem('set', JSON.stringify(initSettings));
            })
            .catch((error) => {
                setIsDeployConfirmModalVisible(false);
                handleSetErrorToastMessage({
                    errorCode: feCustomErrorCode.designModeDeployError.code as string,
                    setErrorToastMessage,
                    setErrorToastHasCta
                });
                setIsErrorToastVisible(true);
                setHasUnsavedChanges(false);
                return;
            });
        }
    };

    const openSupportZendeskChat = () => {
        if (window.zE) {
          window.zE('messenger', 'open');
          setIsErrorToastVisible(false);
        }
    };

    const processDeployBtnClick = () => {
        if (deployBtnDisabled) return;
    
        if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
            updateChatbotInfo(partnerId, initSettings, chatbotId)
                .then((res) => {
                if (res.status === 200) {
                    setIsSuccessToastVisible(true);
                    setHasUnsavedChanges(false);
                    if (tutorialStatus?.currentStep === 2 && tutorialStatus?.steps[1].status === 'notStarted') {
                    updateTutorialStatusMutation.mutate({
                        partnerId,
                        stepTitle: "Customize",
                        stepSeq: 2,
                        binaryStatus: true,
                        statusValue: "completed",
                        required: true
                    });
                    }
                }
                })
                .catch((error) => {
                    setIsDeployConfirmModalVisible(false);
                    handleSetErrorToastMessage({
                        errorCode: feCustomErrorCode.designModeDeployError.code as string, 
                        setErrorToastMessage,
                        setErrorToastHasCta
                    });
                    setIsErrorToastVisible(true);
                    setHasUnsavedChanges(false);
                });
        } else if (SCRIPTTAG_DEPLOY_PARTNER_TYPES.includes(partnerType)) {
            if (accessLevel === 0) {
                setHasUnsavedChanges(false);
            }
            setIsDeployConfirmModalVisible(true);
        } else {
            setIsDeployConfirmModalVisible(true);
        }
    };

    const getDeployConfirmModalSubText = (status: ChatbotTrainStatusType) => {
        if (status === 'ALL') {
          return t(`${deployConfirmModalType}.subText`);
        }
        if (status === 'PREVIEW') {
          return t(`${deployConfirmModalType}.subTextBeforeFinalPreview`, {
            categoryName: chatbotTrainStatus.categoryName,
          });
        }
        if (status === 'NONE') {
          return t(`${deployConfirmModalType}.subTextBeforeFirstPreview`);
        }
    };

    const getSDKInstallInfoSection = () => {
        return (
        <div className={designModeStyle.Modal__YellowInfoSection}>
            <img 
                src='/img/units/icon-exclamation-mark-yellow.png' 
                alt='warning' 
                width={24} 
            />
            <div className='flexcol'>
                <p className='h6 fc-gray-700'>
                    {t('designMode.deployConfirmModal.pttGentoo.paid.infoSectionTitle')}
                </p>
                <div className='spacing-4' />
                <li className='h10 fc-gray-700' style={{ listStyle: 'disc', marginLeft: '16px' }}>
                    {t('designMode.deployConfirmModal.pttGentoo.paid.infoSectionSubText')} <br />
                    <a 
                        href='https://gentoo.gitbook.io/gentoo/self-hosted/sdk-javascript/init' 
                        target='_blank' 
                        rel='noopener noreferrer'
                        className='h9'
                        style={{ color: '#154CCA'}}
                    >
                        [{t('designMode.deployConfirmModal.pttGentoo.paid.infoSectionLinkText')}]
                    </a>
                </li>
            </div>
        </div>
        )
    }
 
    // ------- useEffect -------

    useEffect(() => {
        trackPageView?.('design_mode');
    }, [trackPageView]);
    
    useEffect(() => {
        setDeployBtnDisabled(trialPlanExpired
            || chatbotTrainStatus.status === 'NONE'
            || isAgentNoticeBannerVisible
            || (SCRIPTTAG_DEPLOY_PARTNER_TYPES.includes(partnerType) ? (!hasUnsavedChanges && !isFirstDeploy) : !hasUnsavedChanges)
        );
    }, [trialPlanExpired, chatbotTrainStatus.status, isAgentNoticeBannerVisible, hasUnsavedChanges, isFirstDeploy]);
  
    useEffect(() => {
        if (SCRIPTTAG_DEPLOY_PARTNER_TYPES.includes(partnerType)) {
            setIsFirstDeploy(tutorialStatus?.currentStep > 1 && tutorialStatus?.steps[2].status === 'notStarted');
        } else {
            setIsFirstDeploy(false);
        }
    }, [tutorialStatus]);

    useEffect(() => {
        if (isDesignModeSettingLoading || isChatbotInfoLoading) {
            return;
        }

        if (isDesignModeSettingError || isChatbotInfoError) {
            handleSetErrorToastMessage({
                errorCode: feCustomErrorCode.designModeFetchError.code as string,
                setErrorToastMessage,
                setErrorToastHasCta
            });
            setIsErrorToastVisible(true);
            return;
        }

        if (!designModeSetting || !designModeSetting?.avatarList || designModeSetting.avatarList.length === 0) {
            // avatarList가 없거나 비어있으면 기본 Gentoo 아바타 사용
            setAvatarList([chatBotInitSettings.avatar as Avatar]);
            setSelectedAvatarId('default'); // 기본 아바타 선택
        } else {
            setAvatarList(designModeSetting.avatarList);
            // avatarList가 있으면 첫 번째 아바타 선택 (selectedAvatarId가 없을 때)
            if (!selectedAvatarId && designModeSetting.avatarList.length > 0) {
                setSelectedAvatarId(designModeSetting.avatarList[0].avatarId);
            }
        }

        if (!chatbotInfo) {
            const initSettings = chatBotInitSettings;
            updateSetting('profileImg', initSettings.profileImg, true);
            updateSetting('name', initSettings.name, true);
            updateSetting('colorCode', initSettings.colorCode, true);
            updateSetting('greetingMessage', initSettings.greetingMessage, true);
            updateSetting('carouselType', initSettings.carouselType, true);
            updateSetting('exceptKeyword', initSettings.exceptKeyword, true);
            updateSetting('examples', initSettings.examples, true);
            updateSetting('position', initSettings.position, true);   
            updateSetting('mobilePosition', initSettings.mobilePosition, true);
            updateSetting('avatar', chatBotInitSettings.avatar, true); // 기본 아바타 사용
            updateSetting('isFloatingVisible', initSettings.isFloatingVisible, true);
            setIsFloatingButtonVisibilityToggleActive(initSettings.isFloatingVisible);
            // 기본 아바타 선택
            if (!selectedAvatarId) {
                setSelectedAvatarId('default');
            }
        } else {
            updateSetting('profileImg', chatbotInfo.profileImg, true);
            updateSetting('name', chatbotInfo.name, true);
            updateSetting('colorCode', chatbotInfo.colorCode, true);
            updateSetting('greetingMessage', chatbotInfo.greetingMessage, true);
            updateSetting('carouselType', chatbotInfo.carouselType, true);
            updateSetting('exceptKeyword', chatbotInfo.exceptKeyword, true);
            updateSetting('examples', chatbotInfo.examples, true);
            updateSetting('position', chatbotInfo.position, true);
            updateSetting('mobilePosition', chatbotInfo.mobilePosition, true);
            updateSetting('avatar', chatbotInfo.avatar, true);
            updateSetting('isFloatingVisible', chatbotInfo.isFloatingVisible, true);  
            setIsFloatingButtonVisibilityToggleActive(chatbotInfo.isFloatingVisible);
        }
    }, [isDesignModeSettingLoading, isChatbotInfoLoading]);
    
    useEffect(() => {
        if (SCRIPTTAG_DEPLOY_PARTNER_TYPES.includes(partnerType)) {
          if (accessLevel === 0) {
            if (trialPlanExpired) {
              setDeployConfirmModalType('designMode.deployConfirmModal.pttCafe24.free');
            } else {
              setDeployConfirmModalType('designMode.deployConfirmModal.pttCafe24.paid');
            }
          } else {
            setDeployConfirmModalType('designMode.deployConfirmModal.pttCafe24.paid');
          }
        } else if (partnerType !== 'shopify' && partnerType !== 'shopifyTest') {
          if (accessLevel === 0) {
            if (trialPlanExpired) {
              setDeployConfirmModalType('designMode.deployConfirmModal.pttGentoo.free');
            } else {
              setDeployConfirmModalType('designMode.deployConfirmModal.pttGentoo.paid');
            }
          } else {
            setDeployConfirmModalType('designMode.deployConfirmModal.pttGentoo.paid');
          }
        }
    }, [accessLevel]);

    const agentCustomHeaderRightCompProps: any = {
        type: 'noticeBanner',
        noticeBannerProps: {
            isVisible: isAgentNoticeBannerVisible,
            setIsVisible: setIsAgentNoticeBannerVisible,
            bannerType: 'warning',
            text: t('designMode.needModification'),
        },
    };

    const floatingCustomHeaderRightCompProps: any = {
        type: 'toggle',
        toggleProps: {
            toggleText: t('designMode.floatingCustomVisibilityToggleText'),
            isActive: isFloatingButtonVisibilityToggleActive,
            setIsActive: (isActive: boolean) => {
                setIsFloatingButtonVisibilityToggleActive(isActive);
                updateSetting('isFloatingVisible', isActive);
            },
        },
    };
    
    return (
        <div className={designModeStyle.DesignMode__Container}>
            {/* Leave Unsaved Changes Modal */}
            {blocker.state === 'blocked' && (
                <div className={designModeStyle.Modal__Background}>
                    <div className={designModeStyle.Modal__Wrap}>
                        <ConfirmModal
                            title={t('general.infoMessage.saveChanges')}
                            subText={t('general.infoMessage.saveChangesDesc')}
                            submitFunc={() => {
                                if (blocker.state === 'blocked') {
                                    blocker.proceed();
                                    setHasUnsavedChanges(false);
                                }
                            }}
                            cancelFunc={() => blocker.reset()}
                            setIsModalVisible={() => {}}
                            confirmText={t('general.cta.leave')}
                            cancelText={t('general.cta.cancel')}
                        />
                    </div>
                </div>
            )}
            {/* Deploy Confirm Modal */}
            {isDeployConfirmModalVisible && (
                <div className={designModeStyle.Modal__Background}>
                    <div className={designModeStyle.Modal__Wrap}>
                        <ConfirmModal
                            title={t(`${deployConfirmModalType}.title`)}
                            subText={getDeployConfirmModalSubText(chatbotTrainStatus.status)}
                            submitFunc={() => {
                                if (deployConfirmModalType.includes('free')) {
                                    navigate('/setting/plans');
                                } else {
                                    deployCustomSettings();
                                }
                            }}
                            cancelFunc={() => {
                                setIsDeployConfirmModalVisible(false);
                            }}
                            setIsModalVisible={setIsDeployConfirmModalVisible}
                            confirmText={t(`${deployConfirmModalType}.confirmText`)}
                            cancelText={t(`${deployConfirmModalType}.cancelText`)}
                            infoSection={
                                deployConfirmModalType === 'designMode.deployConfirmModal.pttGentoo.paid' ? 
                                    getSDKInstallInfoSection() : 
                                    null
                            }
                        />
                    </div>
                </div>
            )}
            <div className={designModeStyle.DesignMode__SettingsWrapper}>
                {/* Success Toast */}
                {isSuccessToastVisible && (
                    <Toast
                        status={'success'}
                        message={SCRIPTTAG_DEPLOY_PARTNER_TYPES.includes(partnerType) ? t('general.infoMessage.deploySuccess') : t('general.infoMessage.saveSuccess')}
                        isLinkable={false}
                        isVisible={isSuccessToastVisible}
                        setIsVisible={setIsSuccessToastVisible}
                    />
                )}
                {/* Error Toast */}
                {isErrorToastVisible && (
                    <Toast
                        status={'error'}
                        message={t('general.infoMessage.deployError')}
                        isLinkable={errorToastHasCta}
                        isVisible={isErrorToastVisible}
                        setIsVisible={setIsErrorToastVisible}
                        hasCloseButton={errorToastHasCta}
                        linkText={t('general.toast.contactSupport')}
                        handleLinkClick={openSupportZendeskChat}
                        autoHideDuration={5000}
                    />
                )}
                {initSettings && (() => {
                    const agentCustomContainerProps: any = {
                        initSettings: initSettings,
                        updateSetting: updateSetting,
                        avatarList: avatarList,
                        selectedAvatarId: selectedAvatarId,
                        setSelectedAvatarId: setSelectedAvatarId,
                    };

                    const floatingCustomContainerProps: any = {
                        initSettings: initSettings,
                        updateSetting: updateSetting,
                        avatarList: avatarList,
                        selectedAvatarId: selectedAvatarId,
                    };

                    return (
                        <>
                            <TopAccodian
                                title={t('designMode.titleStep1')}
                                isFoldable={false}
                                isBadgeText={false}
                                badgeIcon={'/img/units/icon-pencil-gray700.png'}
                                ContentComp={AgentCustomContainer}
                                headerRightCompProps={agentCustomHeaderRightCompProps}
                                compProps={agentCustomContainerProps}
                            />
                            <div className='spacing-32' />
                            <TopAccodian
                                title={t('designMode.titleStep2')}
                                isFoldable={false}
                                isBadgeText={false}
                                badgeIcon={'/img/units/icon-position.png'}
                                ContentComp={FloatingCustomContainer}
                                headerRightCompProps={floatingCustomHeaderRightCompProps}
                                compProps={floatingCustomContainerProps}
                            />
                            <div style={{ height: '82px' }}/>
                        </>
                    );
                })()}
            </div>
            <FixedPositionFooter 
                partnerType={partnerType}
                isFirstDeploy={isFirstDeploy}
                deployBtnDisabled={deployBtnDisabled}
                processDeployBtnClick={processDeployBtnClick}
                t={t}
            />
        </div>
    );
}