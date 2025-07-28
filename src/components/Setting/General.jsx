import { useState, useEffect } from 'react';
import settingStyle from '../../style/setting.module.css';
import { TopAccodian } from '../Units/Accodian';
import { CopyField } from '../Units/InputField';
import Toast from '../Units/Toast';
import { useTranslation } from 'react-i18next';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';

const General = () => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  const [isDefaultInfoOpen, setIsDefaultInfoOpen] = useState(true);
  const [isExternalKeyOpen, setIsExternalKeyOpen] = useState(true);
  const [isCopyToastVisible, setIsCopyToastVisible] = useState(false);

  useEffect(() => {
    trackPageView?.('setting_general');
  }, [trackPageView]);

  const defaultInfoProps = {
    isContentOpen: isDefaultInfoOpen,
    setIsContentOpen: setIsDefaultInfoOpen,
  };

  const externalKeyProps = {
    isContentOpen: isExternalKeyOpen,
    setIsContentOpen: setIsExternalKeyOpen,
    setIsCopyToastVisible: setIsCopyToastVisible,
  };

  return (
    <div className={settingStyle.General__Container}>
      <div className={settingStyle.General__MinHeightWrap}>
        <div className={settingStyle.General__GeneralSetting}>
          <TopAccodian
            title={t('settings.general.headerTitle')}
            isBadgeText={false}
            badgeIcon={'/img/units/icon-default-info.png'}
            ContentComp={DefaultInfo}
            subText={t('settings.general.basicInfoDesc')}
            compProps={defaultInfoProps}
          />
          <div className='spacing-32' />
          <TopAccodian
            title={t('settings.general.externalKey')}
            isBadgeText={false}
            badgeIcon={'/img/units/icon-external-key.png'}
            ContentComp={ExternalKey}
            subText={t('settings.general.externalKeyDesc')}
            compProps={externalKeyProps}
          />
        </div>
      </div>
      {isCopyToastVisible && (
        //<div className={settingStyle.Toast__Container}>
          <Toast
            status={'copy'}
            message={t('general.toast.copy')}
            isLinkable={false}
            isVisible={isCopyToastVisible}
            setIsVisible={setIsCopyToastVisible}
          />
        //</div>
      )}
    </div>
  );
};

export const DefaultInfo = () => {
  const email = sessionStorage.getItem('email');
  const { t } = useTranslation();

  return (
    <>
      <div className={settingStyle.DefaultInfo__InputGroup}>
        <div className={settingStyle.DefaultInfo__InputWrap}>
          <CopyField
            name='email'
            type='text'
            labelText={t('settings.general.email')}
            value={email}
            copyIcon={false}
          />
        </div>
      </div>
      {/* <div className={agentStyle.AgentCustom__ButtonWrap} style={{padding: '48px 0 12px 0'}}>
                <button 
                    className={agentStyle.AgentCustom__Button} 
                    onClick={() => {}}
                >
                    <p className='h4 fc-white'>저장</p>
                </button>
            </div> */}
      <div className='spacing-12' />
    </>
  );
};

export const ExternalKey = (props) => {
  const { compProps } = props;
  const setIsCopyToastVisible = compProps.setIsCopyToastVisible;

  // external key = shopId
  const externalKey = sessionStorage.getItem('ptid');

  const handleCopy = () => {
    navigator.clipboard.writeText(externalKey);
    setIsCopyToastVisible(true);
  };

  return (
    <>
      <div className={settingStyle.DefaultInfo__InputWrap}>
        <CopyField
          name='external-key'
          type='text'
          labelText='External Key'
          value={externalKey}
          handleCopy={handleCopy}
        />
      </div>
      <div className='spacing-12' />
    </>
  );
};

export default General;
