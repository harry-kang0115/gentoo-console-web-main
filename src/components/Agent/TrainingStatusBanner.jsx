const TrainingStatusBanner = ({ status, categoryName }) => {
  if (!status) return null;

  const bannerConfig = {
    none: {
      message: '젠투가 열심히 학습하고 있어요. 최대 3시간 소요될 수 있습니다.',
    },
    PREVIEW: {
      message: '첫 학습을 완료한 젠투와 대화해보세요.',
      showCategory: true,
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
        fontWeight: 800,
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
