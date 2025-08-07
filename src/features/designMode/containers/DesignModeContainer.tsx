import { useTranslation } from "react-i18next";
import { type Blocker, useBlocker, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ConfirmModal } from "@/components/Units/Modal";
import Toast from "@/components/Units/Toast";
import { TopAccodian } from "@/components/Units/Accodian";
import { AgentCustomContainer } from "@/features/designMode/containers/AgentCustomContainer";

export const DesignModeContainer = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [unsavedChanges, setUnsavedChanges] = useState(false);
    const [isToastVisible, setIsToastVisible] = useState(false);
    const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);

    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) =>
        unsavedChanges && currentLocation.pathname !== nextLocation.pathname,
    ) as Blocker;

    // ------- helper functions -------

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
                        compProps={chatProps}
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