import { useState, useEffect } from 'react';
import { useTutorialStatusQuery, useUpdateTutorialStatusMutation } from '@/features/tutorial/queries/tutorialQueries';
import { TUTORIAL_PARTNER_TYPES } from '@/features/tutorial/constants/tutorialConfig';
import { FloatingCustom } from '../components/FloatingCustom';
import { useTranslation } from 'react-i18next';
import type { FloatingButtonPosition, FloatingCustomContainerProps } from '@/features/designMode/types/designMode.types';
import { usePartnerStore } from '@/shared/store/partnerStore';
import { useChatbotStore } from '@/shared/store/chatbotStore';
import { feCustomErrorCode } from '@/data/errorCode';

export const FloatingCustomContainer = (props: { compProps: FloatingCustomContainerProps }) => {
  const {
    initSettings,
    updateSetting,
    isContentOpen,
    setIsContentOpen,
    setIsToastVisible,
    setIsModalVisible,
    setUnsavedChanges,
    deployBtnDisabled,
    avatarList,
    selectedAvatarId,
    updateChatbotInfo,
    handleSetErrorToastMessage,
    setIsErrorToastVisible,
    setErrorToastMessage,
    setErrorToastHasCta,
  } = props.compProps;

  const { partnerType, partnerId, accessLevel, shopUrl } = usePartnerStore();
  const { chatbotId } = useChatbotStore();
  const { t } = useTranslation();

  // Tutorial status management
  const shouldFetchTutorial = TUTORIAL_PARTNER_TYPES.includes(partnerType || '') && !!partnerId;
  const { data: tutorialStatus } = useTutorialStatusQuery(partnerId || '', shouldFetchTutorial);
  const updateTutorialStatusMutation = useUpdateTutorialStatusMutation() as any;

  // State management
  const [isMobile, setIsMobile] = useState(false);
  const [fbPos, setFbPos] = useState<FloatingButtonPosition>(
    initSettings?.position && Object.keys(initSettings.position).length > 0
      ? initSettings.position
      : {
          top: null,
          bottom: 66,
          left: null,
          right: 0,
        }
  );
  const [mobileFbPos, setMobileFbPos] = useState<FloatingButtonPosition>(
    initSettings?.mobilePosition && Object.keys(initSettings.mobilePosition).length > 0
      ? initSettings.mobilePosition
      : {
          top: null,
          bottom: 66,
          left: null,
          right: 0,
        }
  );
  const [deployedPositions, setDeployedPositions] = useState<FloatingButtonPosition[]>([fbPos, mobileFbPos]);

  // ----- useEffects -----

  useEffect(() => {
    updateSetting('position', fbPos);
  }, [fbPos]);

  useEffect(() => {
    updateSetting('mobilePosition', mobileFbPos);
  }, [mobileFbPos]);

  // ----- handlers -----

  const handleDtTabClick = () => {
    if (isMobile) {
      setIsMobile(false);
    }
  };

  const handleMoTabClick = () => {
    if (!isMobile) {
      setIsMobile(true);
    }
  };

  const handlePreviewClick = () => {
    const currentPos = isMobile ? mobileFbPos : fbPos;
    if (isMobile) {
      const mobileWidth = 375;
      const mobileHeight = 667;
      const mobileLeft = (window.innerWidth - mobileWidth) / 2;
      const mobileTop = (window.innerHeight - mobileHeight) / 2;
      window.open(
        `/deploy-preview?isMobile=${isMobile}&posX=${currentPos.right}&posY=${currentPos.bottom}&avatarId=${selectedAvatarId}&left=${mobileLeft}&top=${mobileTop}`,
        '_blank',
        `width=${mobileWidth},height=${mobileHeight},left=${mobileLeft},top=${mobileTop},resizable=yes,scrollbars=yes`
      );
    } else {
      window.open(
        `/deploy-preview?isMobile=${isMobile}&posX=${currentPos.right}&posY=${currentPos.bottom}&avatarId=${selectedAvatarId}`,
        '_blank'
      );
    }
  };

  const handleDeployClick = () => {
    if (deployBtnDisabled) return;

    if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
      updateChatbotInfo(partnerId, initSettings, chatbotId)
        .then((res) => {
          if (res.status === 200) {
            setIsToastVisible(true);
            setUnsavedChanges(false);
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
          setIsModalVisible(false);
          handleSetErrorToastMessage(
            feCustomErrorCode.designModeDeployError.code, 
            setErrorToastMessage,
            setErrorToastHasCta
        );
          setIsErrorToastVisible(true);
          setUnsavedChanges(false);
        });
    } else if (partnerType === 'cafe24' || partnerType === 'godomall') {
      if (accessLevel === 0) {
        setUnsavedChanges(false);
      }
      setIsModalVisible(true);
    } else if (partnerType === 'gentoo' || partnerType === 'fastfive') {
      setIsModalVisible(true);
    }
  };

  return (
    <>
    <FloatingCustom
        isMobile={isMobile}
        fbPos={fbPos}
        mobileFbPos={mobileFbPos}
        deployedPositions={deployedPositions}
        setFbPos={setFbPos}
        setMobileFbPos={setMobileFbPos}
        handleDtTabClick={handleDtTabClick}
        handleMoTabClick={handleMoTabClick}
        handlePreviewClick={handlePreviewClick}
        handleDeployClick={handleDeployClick}
        deployBtnDisabled={deployBtnDisabled}
        avatarList={avatarList}
        selectedAvatarId={selectedAvatarId}
        partnerType={partnerType}
        t={t}
    />
    {/* {isDeployPreviewShopOpen && (
      <DeployPreviewShop 
          setIsDeployPreviewShopOpen={setIsDeployPreviewShopOpen}
          shopUrl={shopUrl}
          isMobile={isMobile}
          posX={isMobile ? mobileFbPos.right : fbPos.right}
          posY={isMobile ? mobileFbPos.bottom : fbPos.bottom}
          selectedAvatar={avatarList.find((avatar) => avatar.avatarId === selectedAvatarId) as Avatar}
          t={t}
      />
    )} */}
  </>
  );
};
