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
    AgentCustomContainerProps,
    Avatar,
    UpdateSettingFn
} from "@/features/designMode/types/designMode.types";
import type { 
    ChatbotTrainStatus, 
    ChatbotTrainStatusStatus,
    NoticeBannerProps
} from "@/shared/types/shared.types";
import { usePartnerStore } from "@/shared/store/partnerStore";
import {
    fetchChatbotInfo,
    fetchDesignModeSetting,
    updateChatbotInfo,
} from "@/apis/services/create/api";
import { postScript } from "@/apis/api/auth/api";
import { handleSetErrorToastMessage } from "@/shared/utils/handleSetErrorToastMessage";
import { feCustomErrorCode } from "@/data/errorCode";
import { useChatbotStore } from "@/shared/store/chatbotStore";
import { chatBotInitSettings } from "@/data/unitsData";
import { 
    useTutorialStatusQuery, 
    useUpdateTutorialStatusMutation 
} from "@/apis/services/queries/tutorialQueries";
import { TUTORIAL_PARTNER_TYPES } from '@/components/Tutorial/constants/tutorialConfig';
import { useGlobalToast } from "@/context/GlobalToastProvider";
import { usePostHogTracking } from "@/hooks/usePostHogTracking";
import { useBillingStore } from "@/shared/store/billingStore";

export const DesignModeContainer = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { chatbotTrainStatus } = useOutletContext<{ chatbotTrainStatus: ChatbotTrainStatus }>();
    const { partnerType, partnerId, shopId, accessLevel } = usePartnerStore();
    const { chatbotId } = useChatbotStore();
    const { planType, planExpirationTime } = useBillingStore();
    const shouldFetchTutorial = TUTORIAL_PARTNER_TYPES.includes(partnerType) && !!partnerId;
    const updateTutorialStatusMutation = useUpdateTutorialStatusMutation() as any;
    const { data: tutorialStatus } = useTutorialStatusQuery(partnerId, shouldFetchTutorial);
    const { showLoadingToast, isLoadingToastVisible } = useGlobalToast() as any;
    const { trackPageView } = usePostHogTracking();

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [unsavedChanges, setUnsavedChanges] = useState(false);
    const [isToastVisible, setIsToastVisible] = useState(false);
    const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
    const [errorToastMessage, setErrorToastMessage] = useState('');
    const [initSettings, setInitSettings] = useState<ChatbotInitSettings>(null);
    const [deployConfirmModalType, setDeployConfirmModalType] = useState<DeployConfirmModalType>('designMode.deployConfirmModal');
    const [isAgentNoticeBannerVisible, setIsAgentNoticeBannerVisible] = useState(false);
    const [avatarList, setAvatarList] = useState<Avatar[]>([]);
    const [selectedAvatarId, setSelectedAvatarId] = useState<string>('');
    const [clickedButton, setClickedButton] = useState([false, false]);
    const [isAgentCustomOpen, setIsAgentCustomOpen] = useState(true);
    const [isWidgetSetOpen, setIsWidgetSetOpen] = useState(false);

    const isAllowedTrialDeploy = planType === 'TRIAL' && new Date(planExpirationTime) > new Date();
    
    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) =>
        unsavedChanges && currentLocation.pathname !== nextLocation.pathname,
    ) as Blocker;
      
    // ------- helper functions -------

    const updateSetting: UpdateSettingFn = (key: string, newValue: unknown) => {
        setInitSettings((prev: any) => {
            if (key === 'avatar') {
                if (newValue && typeof newValue === 'object' && 'avatarId' in newValue) {
                    setSelectedAvatarId(newValue.avatarId as string);
                }
            }
            // biome-ignore lint/suspicious/noPrototypeBuiltins: <explanation>
            if (!prev || !prev.hasOwnProperty(key)) return { ...prev, [key]: newValue };
        
            let isChanged: boolean;
            if (Array.isArray(prev[key]) && Array.isArray(newValue)) {
                isChanged = JSON.stringify(prev[key]) !== JSON.stringify(newValue);
            } else if (typeof prev[key] === 'object' && prev[key] !== null) {
                isChanged = JSON.stringify(prev[key]) !== JSON.stringify(newValue);
            } else {
                isChanged = prev[key] !== newValue;
            }
        
            if (isChanged) {
                setUnsavedChanges(true);
            }
            return {
                ...prev,
                [key]: newValue,
            };
        });
    };

    const sendQuery = () => {
        if (partnerType === 'cafe24') {
            updateChatbotInfo(partnerId, initSettings, chatbotId)
                .catch((error) => {
                    setIsModalVisible(false);
                    handleSetErrorToastMessage({
                        errorCode: feCustomErrorCode.designModeDeployError.code as string,
                        setErrorToastMessage
                    });
                    setIsErrorToastVisible(true);
                    setUnsavedChanges(false);
                    return;
                });
            postScript(partnerId, chatbotId, partnerType)
                .then((res) => {
                    setIsModalVisible(false);
        
                    const isFirstDeploy =
                        tutorialStatus?.currentStep > 1 && tutorialStatus?.steps[2].status === 'notStarted';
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
                                    setIsToastVisible(true);
                                });
                            setUnsavedChanges(false);
                            sessionStorage.setItem('set', JSON.stringify(initSettings));
                        }
                    } else {
                        setIsToastVisible(true);
                        setUnsavedChanges(false);
                        sessionStorage.setItem('set', JSON.stringify(initSettings));
                    }
                })
                .catch((error) => {
                    setIsModalVisible(false);
                    handleSetErrorToastMessage({
                        errorCode: feCustomErrorCode.designModeDeployError.code as string,
                        setErrorToastMessage
                    });
                    setIsErrorToastVisible(true);
                    setUnsavedChanges(false);
                    return;
                });
        } else if (partnerType === 'godomall') {
            updateChatbotInfo(partnerId, initSettings, chatbotId)
                .catch((error) => {
                    setIsModalVisible(false);
                    handleSetErrorToastMessage({
                        errorCode: feCustomErrorCode.designModeDeployError.code as string,
                        setErrorToastMessage
                    });
                    setIsErrorToastVisible(true);
                    setUnsavedChanges(false);
                    return;
                });
            postScript(partnerId, chatbotId, partnerType)
            .then((res) => {
                setIsModalVisible(false);
    
                const isFirstDeploy =
                    tutorialStatus?.currentStep > 1 && tutorialStatus?.steps[2].status === 'notStarted';
                if (isFirstDeploy) {
                    updateTutorialStatusMutation.mutate({
                        partnerId,
                        stepTitle: 'Deployed',
                        stepSeq: 3,
                        binaryStatus: true,
                        statusValue: 'completed',
                        required: true,
                    });
                    setIsToastVisible(true);
                    setUnsavedChanges(false);
                    sessionStorage.setItem('set', JSON.stringify(initSettings));
                } else {
                    setIsToastVisible(true);
                    setUnsavedChanges(false);
                    sessionStorage.setItem('set', JSON.stringify(initSettings));
                }
            })
            .catch((error) => {
                setIsModalVisible(false);
                handleSetErrorToastMessage({
                    errorCode: feCustomErrorCode.designModeDeployError.code as string,
                    setErrorToastMessage
                });
                setIsErrorToastVisible(true);
                setUnsavedChanges(false);
                return;
            });
        } else {
            updateChatbotInfo(partnerId, initSettings, chatbotId)
            .then((res) => {
                setIsModalVisible(false);
                setIsToastVisible(true);
                setUnsavedChanges(false);
                sessionStorage.setItem('set', JSON.stringify(initSettings));
            })
            .catch((error) => {
                setIsModalVisible(false);
                handleSetErrorToastMessage({
                    errorCode: feCustomErrorCode.designModeDeployError.code as string,
                    setErrorToastMessage
                });
                setIsErrorToastVisible(true);
                setUnsavedChanges(false);
                return;
            });
        }
    };

    const handleConfirm = () => {
        if (blocker.state === 'blocked') {
            blocker.proceed();
            setUnsavedChanges(false);
        }
    };

    const handleContactSupportLinkClick = () => {
        if (window.zE) {
          window.zE('messenger', 'open');
          setIsErrorToastVisible(false);
        }
    };

    const getDeployConfirmModalSubText = (status: ChatbotTrainStatusStatus) => {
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
 
    // ------- useEffect -------

    useEffect(() => {
        trackPageView?.('design_mode');
    }, [trackPageView]);
    
    useEffect(() => {
        fetchDesignModeSetting(shopId)
        .then((res) => {
          if (!res || !res?.avatarList) {
            setAvatarList([chatBotInitSettings.avatar as Avatar]);
          } else {
            setAvatarList(res.avatarList);
          }
        })
        .catch((error) => {
          handleSetErrorToastMessage({
            errorCode: feCustomErrorCode.designModeFetchError.code as string,
            setErrorToastMessage
          });
          setIsErrorToastVisible(true);
          return;
        });
    
        fetchChatbotInfo(partnerId, chatbotId)
        .then((res) => {
          if (!res) {
            const initSettings = chatBotInitSettings;
            updateSetting('profileImg', initSettings.profileImg);
            updateSetting('name', initSettings.name);
            updateSetting('colorCode', initSettings.colorCode);
            updateSetting('greetingMessage', initSettings.greetingMessage);
            updateSetting('carouselType', initSettings.carouselType);
            updateSetting('exceptKeyword', initSettings.exceptKeyword);
            updateSetting('examples', initSettings.examples);
            updateSetting('position', initSettings.position);
            updateSetting('mobilePosition', initSettings.mobilePosition);
            updateSetting('avatar', initSettings.avatar);
          } else {
            updateSetting('profileImg', res.profileImg);
            updateSetting('name', res.name);
            updateSetting('colorCode', res.colorCode);
            updateSetting('greetingMessage', res.greetingMessage);
            updateSetting('carouselType', res.carouselType);
            updateSetting('exceptKeyword', res.exceptKeyword);
            updateSetting('examples', res.examples);
            updateSetting('position', res.position);
            updateSetting('mobilePosition', res.mobilePosition);
            updateSetting('avatar', res.avatar);
          }
        })
        .catch((error) => {
          handleSetErrorToastMessage({
            errorCode: feCustomErrorCode.designModeFetchError.code as string,
            setErrorToastMessage
          });
          setIsErrorToastVisible(true);
          return;
        });
      }, []);
    
    useEffect(() => {
        if (partnerType === 'cafe24' || partnerType === 'godomall') {
          if (accessLevel === 0) {
            if (isAllowedTrialDeploy) {
              setDeployConfirmModalType('designMode.deployConfirmModal.pttCafe24.paid');
            } else {
              setDeployConfirmModalType('designMode.deployConfirmModal.pttCafe24.free');
            }
          } else {
            setDeployConfirmModalType('designMode.deployConfirmModal.pttCafe24.paid');
          }
        } else if (partnerType !== 'shopify' && partnerType !== 'shopifyTest') {
          if (accessLevel === 0) {
            if (isAllowedTrialDeploy) {
              setDeployConfirmModalType('designMode.deployConfirmModal.pttGentoo.paid');
            } else {
              setDeployConfirmModalType('designMode.deployConfirmModal.pttGentoo.free');
            }
          } else {
            setDeployConfirmModalType('designMode.deployConfirmModal.pttGentoo.paid');
          }
        }
    }, [partnerType, accessLevel]);

    // ------- props -------

    const agentNoticeBannerProps: NoticeBannerProps = {
        isVisible: isAgentNoticeBannerVisible,
        setIsVisible: setIsAgentNoticeBannerVisible,
        bannerType: 'warning',
        text: t('designMode.needModification'),
    };

    const agentCustomContainerProps: AgentCustomContainerProps = {
        compProps: {
            initSettings: initSettings,
            updateSetting: updateSetting,
            setIsContentOpen: setIsAgentCustomOpen,
            setIsWidgetSetOpen: setIsWidgetSetOpen,
            setClickedButton: setClickedButton,
            setUnsavedChanges: setUnsavedChanges,
            avatarList: avatarList,
            selectedAvatarId: selectedAvatarId,
            setSelectedAvatarId: setSelectedAvatarId,
        },
        noticeBannerProps: agentNoticeBannerProps,
    };
    
    return (
        <div className={designModeStyle.DesignMode__Wrap}>
            {/* Leave Unsaved Changes Modal */}
            {blocker.state === 'blocked' && (
                <div className={designModeStyle.Modal__Background}>
                    <div className={designModeStyle.Modal__Wrap}>
                        <ConfirmModal
                            title={t('general.infoMessage.saveChanges')}
                            subText={t('general.infoMessage.saveChangesDesc')}
                            submitFunc={handleConfirm}
                            cancelFunc={() => blocker.reset()}
                            setIsModalVisible={() => {}}
                            confirmText={t('general.cta.leave')}
                            cancelText={t('general.cta.cancel')}
                        />
                    </div>
                </div>
            )}
            {/* Deploy Confirm Modal */}
            {isModalVisible && (
                <div className={designModeStyle.Modal__Background}>
                    <div className={designModeStyle.Modal__Wrap}>
                        <ConfirmModal
                            title={t(`${deployConfirmModalType}.title`)}
                            subText={getDeployConfirmModalSubText(chatbotTrainStatus.status)}
                            submitFunc={() => {
                                if (deployConfirmModalType.includes('free')) {
                                    navigate('/setting/plans');
                                } else {
                                    sendQuery();
                                }
                            }}
                            cancelFunc={() => {
                                setIsModalVisible(false);
                            }}
                            setIsModalVisible={setIsModalVisible}
                            confirmText={t(`${deployConfirmModalType}.confirmText`)}
                            cancelText={t(`${deployConfirmModalType}.cancelText`)}
                        />
                    </div>
                </div>
            )}
            <div className={designModeStyle.DesignMode__Container}>
                {/* Success Toast */}
                {isToastVisible && (
                    <Toast
                        status={'success'}
                        message={t('general.infoMessage.saveSuccess')}
                        isLinkable={false}
                        isVisible={isToastVisible}
                        setIsVisible={setIsToastVisible}
                    />
                )}
                {/* Error Toast */}
                {isErrorToastVisible && (
                    <Toast
                        status={'error'}
                        message={t('general.infoMessage.deployError')}
                        isLinkable={true}
                        isVisible={isErrorToastVisible}
                        setIsVisible={setIsErrorToastVisible}
                        linkText={t('general.toast.contactSupport')}
                        handleLinkClick={handleContactSupportLinkClick}
                    />
                )}
                <div className={designModeStyle.DesignMode__InterfaceSetting}>
                    <TopAccodian
                        title={t('designMode.titleStep1')}
                        badgeText={'Step 1'}
                        ContentComp={AgentCustomContainer}
                        noticeBannerProps={agentNoticeBannerProps}
                        compProps={agentCustomContainerProps}
                    />
                    <div className='spacing-32' />
                    <TopAccodian
                        title={t('designMode.titleStep2')}
                        badgeText={'Step 2'}
                        ContentComp={WidgetSet}
                        compProps={widgetProps}
                    />
                </div>
            </div>
        </div>
    );
}