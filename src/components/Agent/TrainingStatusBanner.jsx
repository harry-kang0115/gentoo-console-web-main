import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';

const BANNER_CLOSED_KEY = 'trainingStatusBannerClosed';

const TrainingStatusBanner = ({ status, categoryName }) => {
  const { t } = useTranslation();
  const [isVisibleBanner, setIsVisibleBanner] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const isClosed = localStorage.getItem(BANNER_CLOSED_KEY) === 'true';
    setIsVisibleBanner(!isClosed);
    setIsInitialized(true);
  }, []);

  const handleCloseBanner = () => {
    setIsVisibleBanner(false);
    localStorage.setItem(BANNER_CLOSED_KEY, 'true');
  };

  if (!isInitialized) return null;
  if (!status || !isVisibleBanner) return null;

  const bannerConfig = {
    none: {
      message: t('agent.trainingStatusBanner.none.message'),
    },
    PREVIEW: {
      message: t('agent.trainingStatusBanner.PREVIEW.message'),
      showCategory: true,
    },
    ALL: {
      message: t('agent.trainingStatusBanner.ALL.message'),
      showCloseButton: true,
    },
  };

  const config = bannerConfig[status];
  if (!config) return null;

  return (
    <div
      style={{
        width: '100%',
        height: '36px',
        background: '#6382FF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
        color: '#FFF',
        fontWeight: 600,
        letterSpacing: '0.02em',
        zIndex: 10,
        position: 'relative',
      }}
    >
      <img
        src='/img/units/agent-light-on.png'
        alt='agent-light-on'
        style={{ width: 20, height: 'auto', marginRight: 8 }}
      />
      <p style={{ marginRight: '5px' }}>{config.message}</p>
      {config.showCategory && <p style={{ fontWeight: 500 }}>(학습 카테고리: {categoryName})</p>}
      {config.showCloseButton && (
        <button
          type='button'
          onClick={handleCloseBanner}
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src='/img/units/close.png'
            alt='close'
            style={{ width: 10, height: 10, filter: 'brightness(0) invert(1)' }}
          />
        </button>
      )}
    </div>
  );
};

export default TrainingStatusBanner;
