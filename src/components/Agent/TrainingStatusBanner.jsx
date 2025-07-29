import { useTranslation } from 'react-i18next';

const TrainingStatusBanner = ({ status, categoryName }) => {
  const { t } = useTranslation();
  if (!status) return null;
  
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
    }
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
      }}
    >
      <img
        src="/img/units/agent-light-on.png"
        alt="agent-light-on"
        style={{ width: 20, height: 'auto', marginRight: 8 }}
      />
      <p style={{ marginRight: '5px' }}>{config.message}</p>
      {config.showCategory && <p style={{ fontWeight: 500 }}>(학습 카테고리: {categoryName})</p>}
    </div>
  );
};

export default TrainingStatusBanner;
