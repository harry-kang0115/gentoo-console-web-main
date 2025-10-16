import { useState, useEffect } from 'react';
import { FloatingCustom } from '../components/FloatingCustom';
import { useTranslation } from 'react-i18next';
import type { FloatingButtonPosition } from '@/features/designMode/types/designMode.types';
import { fetchExperimentInfo } from '@/apis/services/create/api';
import { usePartnerStore } from '@/shared/store/partnerStore';
import { useChatbotStore } from '@/shared/store/chatbotStore';

export const FloatingCustomContainer = (props: any) => {
  const {
    compProps,
    accodianHeaderRightCompProps,
  } = props;

  const {
    initSettings,
    updateSetting,
    avatarList,
    selectedAvatarId,
  } = compProps;
  const isFloatingButtonVisiblityToggleActive = accodianHeaderRightCompProps?.toggleProps?.isActive;

  const { t } = useTranslation();
  const { partnerId } = usePartnerStore();
  const { chatbotId } = useChatbotStore();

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
  const [isFloatingButtonZoomActivated, setIsFloatingButtonZoomActivated] = useState<boolean>(false);

  useEffect(() => {
    if (!initSettings?.position || Object.keys(initSettings.position).length === 0) {
      updateSetting('position', fbPos, true);
    } else {
      updateSetting('position', fbPos);
    }
    updateSetting('position', fbPos);
  }, [fbPos]);

  useEffect(() => {
    if (!initSettings?.mobilePosition || Object.keys(initSettings.mobilePosition).length === 0) {
      updateSetting('mobilePosition', mobileFbPos, true);
    } else {
      updateSetting('mobilePosition', mobileFbPos);
    }
  }, [mobileFbPos]);

  useEffect(() => {
    fetchExperimentInfo(partnerId, chatbotId).then((res) => {
      const floatingZoom = res.find((item: any) => item.key === "floatingZoom");
      setIsFloatingButtonZoomActivated(floatingZoom?.activated);
    });
  }, []);

  const openDeployPreviewWindow = () => {
    const currentPos = isMobile ? mobileFbPos : fbPos;
    if (isMobile) {
      const mobileWidth = 420;
      const mobileHeight = 800;
      const mobileLeft = (window.innerWidth - mobileWidth) / 2;
      const mobileTop = (window.innerHeight - mobileHeight) / 2;
      const mobileWindowOptions = `width=${mobileWidth},height=${mobileHeight},resizable=yes,scrollbars=no,menubar=no,toolbar=no,location=no,status=no,popup=yes`;
      window.open(
        `/deploy-preview?isMobile=${isMobile}&posX=${currentPos.right}&posY=${currentPos.bottom}&avatarId=${selectedAvatarId}&left=${mobileLeft}&top=${mobileTop}`,
        'deployPreviewMobile',
        mobileWindowOptions
      );
    } else {
      window.open(
        `/deploy-preview?isMobile=${isMobile}&posX=${currentPos.right}&posY=${currentPos.bottom}&avatarId=${selectedAvatarId}`,
        'deployPreviewDesktop',
      );
    }
  };

  return (
    <FloatingCustom
        isMobile={isMobile}
        setIsMobile={setIsMobile}
        fbPos={fbPos}
        mobileFbPos={mobileFbPos}
        deployedPositions={deployedPositions}
        setFbPos={setFbPos}
        setMobileFbPos={setMobileFbPos}
        openDeployPreviewWindow={openDeployPreviewWindow}
        avatarList={avatarList}
        selectedAvatarId={selectedAvatarId}
        isFloatingButtonVisiblityToggleActive={isFloatingButtonVisiblityToggleActive}
        isFloatingButtonZoomActivated={isFloatingButtonZoomActivated}
        t={t}
    />
  )
};
