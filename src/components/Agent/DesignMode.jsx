import { useEffect, useState } from 'react';
import { useBlocker, useOutletContext } from 'react-router-dom';
import { postScript } from '../../apis/api/auth/api';
import {
  fetchChatbotInfo,
  fetchDesignModeSetting,
  updateChatbotInfo,
} from '../../apis/services/create/api';
import { chatBotInitSettings } from '../../data/unitsData';
import { usePreventClose } from '../../hooks/usePreventClose.js';
import designModeStyle from '../../style/designMode.module.css';
import { TopAccodian } from '../Units/Accodian';
import { ConfirmModal } from '../Units/Modal';
import Toast from '../Units/Toast';
import { AgentCustom } from './AgentCustom.jsx';
import { WidgetSet } from './WidgetSet';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  useTutorialStatusQuery,
  useUpdateTutorialStatusMutation,
} from '../../apis/services/queries/tutorialQueries';
import { useGlobalToast } from '../../context/GlobalToastProvider';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import { TUTORIAL_PARTNER_TYPES } from '../Tutorial/constants/tutorialConfig';
import { useTrainingStore } from '@/features/tutorial/stores/trainingStore';
import { feCustomErrorCode } from '../../data/errorCode';

const DesignMode = () => {
  const { t } = useTranslation();
  const { chatbotTrainStatus } = useTrainingStore();
  const isFinalPreviewTrained = chatbotTrainStatus.status === 'ALL';
  const { showLoadingToast, isLoadingToastVisible } = useGlobalToast();
  const partnerId = sessionStorage.getItem('ptid');
  const chatbotId = sessionStorage.getItem('cbid');
  const shopId = sessionStorage.getItem('sid');
  const initializeState = sessionStorage.getItem('initializeState');
  const planType = sessionStorage.getItem('planType');
  const planExpirationTime = sessionStorage.getItem('expirationTime');
  const now = new Date();
  const expirationTime = new Date(planExpirationTime);
  const isAllowedTrialDeploy = planType === 'TRIAL' && now <= expirationTime;
  const partnerType = sessionStorage.getItem('ptt');
  const userAccessLevel = sessionStorage.getItem('l');
  const [initSettings, setInitSettings] = useState();
  const [isAgentCustomOpen, setIsAgentCustomOpen] = useState(true);
  const [isWidgetSetOpen, setIsWidgetSetOpen] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isToastVisible, setIsToastVisible] = useState(false); // 배포 성공 토스트
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false); // 배포 실패 토스트
  const [errorToastMessage, setErrorToastMessage] = useState('');
  const [errorToastHasCta, setErrorToastHasCta] = useState(true);
  const [clickedButton, setClickedButton] = useState([false, false]);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [isAgentNoticeBannerVisible, setIsAgentNoticeBannerVisible] = useState(false);
  const [isWidgetNoticeBannerVisible, setIsWidgetNoticeBannerVisible] = useState(false);
  const deployBtnDisabled = isAllowedTrialDeploy
    ? false
    : Number(initializeState) < 2 || isAgentNoticeBannerVisible || isWidgetNoticeBannerVisible;
  const [avatarList, setAvatarList] = useState([]);
  const [selectedAvatarId, setSelectedAvatarId] = useState();
  const [deployConfirmModalType, setDeployConfirmModalType] = useState(
    'designMode.deployConfirmModal',
  );
  const navigate = useNavigate();
  const { trackPageView } = usePostHogTracking();

  // tutorial status check & update
  const shouldFetchTutorial = TUTORIAL_PARTNER_TYPES.includes(partnerType) && !!partnerId;
  const { data: tutorialStatus } = useTutorialStatusQuery(partnerId, shouldFetchTutorial);
  const updateTutorialStatusMutation = useUpdateTutorialStatusMutation();

  // 창 닫기 (document navigation) 감지 blocker
  usePreventClose({ unsavedChanges });

  // 라우팅 네비게이션 blocker
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      unsavedChanges && currentLocation.pathname !== nextLocation.pathname,
  );

  const handleConfirm = () => {
    blocker.proceed();
    setUnsavedChanges(false);
  };

  const updateSetting = (key, newValue) => {
    setInitSettings((prev) => {
      if (key === 'avatar') {
        setSelectedAvatarId(newValue.avatarId);
      }
      // biome-ignore lint/suspicious/noPrototypeBuiltins: <explanation>
      if (!prev || !prev.hasOwnProperty(key)) return { ...prev, [key]: newValue };

      let isChanged;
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
          handleSetErrorToastMessage(feCustomErrorCode.designModeDeployError.code);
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
              showLoadingToast(t('general.infoMessage.deploying'), () => {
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
              sessionStorage.setItem('set', initSettings);
            }
          } else {
            setIsToastVisible(true);
            setUnsavedChanges(false);
            sessionStorage.setItem('set', initSettings);
          }
      })
      .catch((error) => {
        setIsModalVisible(false);
        handleSetErrorToastMessage(feCustomErrorCode.designModeDeployError.code);
        setIsErrorToastVisible(true);
        setUnsavedChanges(false);
      });
    } else if (partnerType === 'godomall') {
      updateChatbotInfo(partnerId, initSettings, chatbotId)
        .catch((error) => {
          setIsModalVisible(false);
          handleSetErrorToastMessage(feCustomErrorCode.designModeDeployError.code);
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
            sessionStorage.setItem('set', initSettings);
          } else {
            setIsToastVisible(true);
            setUnsavedChanges(false);
            sessionStorage.setItem('set', initSettings);
          }
      })
      .catch((error) => {
        setIsModalVisible(false);
        handleSetErrorToastMessage(feCustomErrorCode.designModeDeployError.code);
        setIsErrorToastVisible(true);
        setUnsavedChanges(false);
      });
    } else {
      updateChatbotInfo(partnerId, initSettings, chatbotId)
      .then((res) => {
          setIsModalVisible(false);
          setIsToastVisible(true);
          setUnsavedChanges(false);
          sessionStorage.setItem('set', initSettings);
      })
      .catch((error) => {
        setIsModalVisible(false);
        handleSetErrorToastMessage(feCustomErrorCode.designModeDeployError.code);
        setIsErrorToastVisible(true);
        setUnsavedChanges(false);
      });
    }
  };

  useEffect(() => {
    trackPageView?.('design_mode');
  }, [trackPageView]);

  useEffect(() => {
    fetchDesignModeSetting(shopId)
    .then((res) => {
      if (!res || !res?.avatarList) {
        setAvatarList(chatBotInitSettings.avatar);
      } else {
        setAvatarList(res.avatarList);
      }
    })
    .catch((error) => {
      handleSetErrorToastMessage(feCustomErrorCode.designModeFetchError.code);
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
      handleSetErrorToastMessage(feCustomErrorCode.designModeFetchError.code);
      setIsErrorToastVisible(true);
      return;
    });
  }, []);

  useEffect(() => {
    if (partnerType === 'cafe24' || partnerType === 'godomall') {
      if (Number(userAccessLevel) === 0) {
        if (isAllowedTrialDeploy) {
          setDeployConfirmModalType('designMode.deployConfirmModal.pttCafe24.paid');
        } else {
          setDeployConfirmModalType('designMode.deployConfirmModal.pttCafe24.free');
        }
      } else {
        setDeployConfirmModalType('designMode.deployConfirmModal.pttCafe24.paid');
      }
    } else if (partnerType !== 'shopify' && partnerType !== 'shopifyTest') {
      if (Number(userAccessLevel) === 0) {
        if (isAllowedTrialDeploy) {
          setDeployConfirmModalType('designMode.deployConfirmModal.pttGentoo.paid');
        } else {
          setDeployConfirmModalType('designMode.deployConfirmModal.pttGentoo.free');
        }
      } else {
        setDeployConfirmModalType('designMode.deployConfirmModal.pttGentoo.paid');
      }
    }
  }, [partnerType, userAccessLevel]);

  const handleSetErrorToastMessage = (errorCode) => {

    if (errorCode === feCustomErrorCode.designModeFetchError.code) {
      setErrorToastHasCta(false);
    } else {
      setErrorToastHasCta(true);
    }

    if (!errorCode) {
      setErrorToastMessage('general.toast.fallbackError');
      return;
    }

    switch (errorCode) {
      case feCustomErrorCode.designModeDeployError.code:
        setErrorToastMessage(t(feCustomErrorCode.designModeDeployError.message));
        break;
      case feCustomErrorCode.designModeFetchError.code:
        setErrorToastMessage(t(feCustomErrorCode.designModeFetchError.message));
        break;
      default:
        setErrorToastMessage('general.toast.fallbackError');
        break;
    }
  }

  const chatProps = {
    initSettings: initSettings,
    updateSetting: updateSetting,
    isContentOpen: isAgentCustomOpen,
    setIsContentOpen: setIsAgentCustomOpen,
    setIsWidgetSetOpen: setIsWidgetSetOpen,
    setClickedButton: setClickedButton,
    setUnsavedChanges: setUnsavedChanges,
    avatarList: avatarList,
    selectedAvatarId: selectedAvatarId,
    setSelectedAvatarId: setSelectedAvatarId,
  };

  const widgetProps = {
    initSettings: initSettings,
    updateSetting: updateSetting,
    isContentOpen: isWidgetSetOpen,
    setIsContentOpen: setIsWidgetSetOpen,
    setIsToastVisible: setIsToastVisible,
    setIsModalVisible: setIsModalVisible,
    clickedButton: clickedButton,
    setClickedButton: setClickedButton,
    setUnsavedChanges: setUnsavedChanges,
    deployBtnDisabled: deployBtnDisabled,
    avatarList: avatarList,
    selectedAvatarId: selectedAvatarId,
    updateChatbotInfo: updateChatbotInfo,
    handleSetErrorToastMessage: handleSetErrorToastMessage,
    setIsErrorToastVisible: setIsErrorToastVisible,
  };

  const agentNoticeBannerProps = {
    isVisible: isAgentNoticeBannerVisible,
    setIsVisible: setIsAgentNoticeBannerVisible,
    bannerType: 'warning',
    text: t('designMode.needModification'),
  };

  const handleContactSupportLinkClick = () => {
    if (window.zE) {
      window.zE('messenger', 'open');
      setIsErrorToastVisible(false);
    }
  };

  const getDeployConfirmModalSubText = (status) => {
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

  return (
    <div className={designModeStyle.DesignMode__Wrap}>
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
      {isModalVisible && (
        <div className={designModeStyle.Modal__Background}>
          <div className={designModeStyle.Modal__Wrap}>
            <ConfirmModal
              title={
                isFinalPreviewTrained
                  ? t(`${deployConfirmModalType}.title`)
                  : t(`${deployConfirmModalType}.titleBeforeFinalPreview`)
              }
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
        {isToastVisible && (
          <Toast
            status={'success'}
            message={t('general.infoMessage.saveSuccess')}
            isLinkable={false}
            isVisible={isToastVisible}
            setIsVisible={setIsToastVisible}
          />
        )}

        {isErrorToastVisible && (
          <Toast
            status={'error'}
            message={errorToastMessage}
            isLinkable={errorToastHasCta}
            isVisible={isErrorToastVisible}
            setIsVisible={setIsErrorToastVisible}
            hasCloseButton={errorToastHasCta}
            linkText={t('general.toast.contactSupport')}
            handleLinkClick={handleContactSupportLinkClick}
            autoHideDuration={5000}
          />
        )}
        <div className={designModeStyle.DesignMode__InterfaceSetting}>
          <TopAccodian
            title={t('designMode.titleStep1')}
            badgeText={'Step 1'}
            ContentComp={AgentCustom}
            noticeBannerProps={agentNoticeBannerProps}
            compProps={chatProps}
          />
          <div className='spacing-32' />
          <TopAccodian
            title={t('designMode.titleStep2')}
            badgeText={'Step 2'}
            ContentComp={WidgetSet}
            //subText={"쇼핑몰에서 사용하실 위젯의 종류를 모두 선택해 주세요"}
            compProps={widgetProps}
          />
        </div>
      </div>
    </div>
  );
};

export default DesignMode;
