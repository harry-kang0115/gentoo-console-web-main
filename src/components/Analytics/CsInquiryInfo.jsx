import anlStyle from '../../style/analytics.module.scss';

const CsInquiryInfo = (props) => {
  const { csInquiry, isLoading, isSuccess, t } = props;

  return (
    <section className={anlStyle.Analytics__DialogueContent} style={{minHeight: '0%'}}>
      <div style={{ display: 'flex', justifyContent: 'space-between', height: '24px' }}>
        <p className='h6 fc-gray-600'>
          {t('analytics.csInquiry.title', { defaultValue: '고객 문의 정보' })}
        </p>
      </div>
      <div className='spacing-16' />
      <div className={anlStyle.Analytics__DialogueContent__List}>
        {isLoading && (
          <div style={{ textAlign: 'center', color: 'fc-gray-100', marginTop: '10px' }}>
            <img src='/img/units/loading-ani-S.gif' width={70} height={20} alt='loading-ani-S' />
          </div>
        )}

        {isSuccess && !csInquiry && (
          <div
            className={anlStyle.Analytics__DialogueContent__List__Item}
            style={{ alignItems: 'center', padding: '16px' }}
          >
            <p style={{ fontStyle: 'italic', fontSize: '14px' }}>
              {t('analytics.csInquiry.empty', { defaultValue: '해당 세션에 고객 문의 정보가 없어요.' })}
            </p>
          </div>
        )}

        {isSuccess && csInquiry && (
          <div className={anlStyle.Analytics__DialogueContent__List__Item} style={{gap: '2px'}}>
            <div style={{width: '100%', display: 'flex', gap: '2px', flex: 'stretch'}}>
            <InfoRow
              label={t('analytics.csInquiry.name', { defaultValue: '이름' })}
              value={csInquiry?.name || '-'}
            />
            <InfoRow
              label={t('analytics.csInquiry.phone', { defaultValue: '휴대폰' })}
              value={csInquiry?.phone || '-'}
            />
            </div>
            <InfoRow
              label={t('analytics.csInquiry.inquiry', { defaultValue: '문의 내용' })}
              value={csInquiry?.inquiry || '-'}
              isMultiline
            />
          </div>
        )}
      </div>
    </section>
  );
};

const InfoRow = ({ label, value, isMultiline = false }) => {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: '8px',
        padding: '12px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        border: '1px solid #EEF2F7',
        marginBottom: '2px',
        flex: 'stretch'
      }}
    >
      <span style={{ fontSize: '12px', color: '#6B7280' }}>{label}</span>
      <span
        style={{
          fontSize: '14px',
          color: '#111827',
          whiteSpace: isMultiline ? 'pre-wrap' : 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {value}
      </span>
    </div>
  );
};

export default CsInquiryInfo;


