import { useEffect, useState } from 'react';
import { unstable_useBlocker as useBlocker } from 'react-router-dom';
import { fetchExperimentInfo } from '../../apis/services/create/api';
import { experimentInitSettings } from '../../data/unitsData';
import { usePreventClose } from '../../hooks/usePreventClose.js';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import designModeStyle from '../../style/designMode.module.css';
import expStyle from '../../style/experiment.module.css';
import { TopAccodian } from '../Units/Accodian';
import { ConfirmModal } from '../Units/Modal';
import Toast from '../Units/Toast';
import { BetaFeatures } from './BetaFeatures';
import { useTranslation } from 'react-i18next';

const Experiment = () => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  const partnerId = sessionStorage.getItem('ptid');
  const chatbotId = sessionStorage.getItem('cbid');
  const userAccessLevel = sessionStorage.getItem('l');
  const initializeState = sessionStorage.getItem('initializeState');
  const [initExpSettings, setInitExpSettings] = useState();
  const [isContentOpen, setIsContentOpen] = useState(true);
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);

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

  // 유료 플랜: active - off -> active - on
  // 미결제: disabled - off -> redirection

  const updateExpSetting = (key, newValue) => {
    setInitExpSettings((prev) => ({
      ...prev,
      [key]: newValue,
    }));
  };

  useEffect(() => {
    trackPageView?.('experiment');
  }, [trackPageView]);

  useEffect(() => {
    fetchExperimentInfo(partnerId, chatbotId).then((res) => {
      if (!res) {
        const settings = experimentInitSettings;
        updateExpSetting('detailedResponse', settings.detailedResponse);
        updateExpSetting('customPrompt', settings.customPrompt);
      } else {
        if (!res.detailedResponse) {
          res.detailedResponse = experimentInitSettings.detailedResponse;
        }
        if (!res.customPrompt) {
          res.customPrompt = experimentInitSettings.customPrompt;
        }
        res.forEach((feature) => {
          updateExpSetting(feature.key, feature);
        });
      }
    });
  }, []);

  useEffect(() => {}, [initExpSettings]);

  const betaProps = {
    initExpSettings: initExpSettings,
    updateExpSetting: updateExpSetting,
    isContentOpen: isContentOpen,
    setIsContentOpen: setIsContentOpen,
    userAccessLevel: userAccessLevel,
    initializeState: initializeState,
    setIsToastVisible: setIsToastVisible,
    setUnsavedChanges: setUnsavedChanges,
  };

  return (
    <>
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
      <div className={expStyle.Experiment__Container}>
        <div className={expStyle.Experiment__MinHeightWrap}>
          <div className={expStyle.Experiment__Wrap}>
            <TopAccodian
              title={t('experiment.featureSettings')}
              badgeText={'beta'}
              ContentComp={BetaFeatures}
              subText={t('experiment.betaGuide')}
              compProps={betaProps}
            />
          </div>
        </div>
        {isToastVisible && (
          //<div className={expStyle.Toast__Container}>
            <Toast
              status={'success'}
              message={t('general.infoMessage.saveSuccess')}
              isLinkable={false}
              isVisible={isToastVisible}
              setIsVisible={setIsToastVisible}
            />
          //</div>
        )}
      </div>
    </>
  );
};

export default Experiment;
