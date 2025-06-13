import ReactMarkdown from 'react-markdown';
import anlStyle from '../../style/analytics.module.scss';

const DialogueDetailList = (props) => {
  const {
    dialogueDetailsList,
    dialogueDetailsCount,
    isLoading,
    isSuccess,
    t,
    getFormattedDateTime,
  } = props;

  return (
    <section className={anlStyle.Analytics__DialogueContent}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <p className='h6 fc-gray-600'>{t('analytics.chatContent')}</p>
        <p className='fc-gray-600'>
          {t('analytics.dialogueCount', { count: dialogueDetailsCount ?? '-' })}
        </p>
      </div>
      <div className='spacing-16' />
      <div className={anlStyle.Analytics__DialogueContent__List}>
        {isLoading && (
          <div style={{ textAlign: 'center', color: 'fc-gray-100', marginTop: '10px' }}>
            <img src='/img/units/loading-ani-S.gif' width={70} height={20} alt='loading-ani-S' />
          </div>
        )}
        {isSuccess &&
          dialogueDetailsList?.map((dialogue) => (
            <div
              key={dialogue.dialogueId}
              className={anlStyle.Analytics__DialogueContent__List__Item}
            >
              <div className={anlStyle.Analytics__DialogueContent__List__Item__User}>
                {dialogue.reqContent ? (
                  <div className={anlStyle.Analytics__DialogueContent__List__Item__User__Content}>
                    <ReactMarkdown>{dialogue.reqContent}</ReactMarkdown>
                  </div>
                ) : (
                  <p
                    className='fc-gray-600'
                    style={{ margin: '5px', fontStyle: 'italic', fontSize: '14px' }}
                  >
                    {t('analytics.pdpEnter')}
                  </p>
                )}
                <p className={anlStyle.Analytics__DialogueContent__List__Item__User__Time}>
                  {getFormattedDateTime(dialogue.createdTimeUtc)}
                </p>
              </div>
              <div className={anlStyle.Analytics__DialogueContent__List__Item__Assistant}>
                <div
                  className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Content}
                  style={{
                    borderLeft: dialogue.hasClick ? '3px solid #154cca' : 'none',
                  }}
                >
                  {dialogue.resContent ? (
                    <ReactMarkdown>{dialogue.resContent}</ReactMarkdown>
                  ) : (
                    <p style={{ margin: '5px', fontStyle: 'italic', fontSize: '14px' }}>
                      {t('analytics.noResponse')}
                    </p>
                  )}
                </div>
                <div className={anlStyle.Analytics__DialogueContent__List__Item__Assistant__Time}>
                  <p>{getFormattedDateTime(dialogue.createdTimeUtc)}</p>
                  <p style={{ fontWeight: 700 }}>
                    {dialogue.hasClick ? t('analytics.productClicked') : null}
                  </p>
                </div>
              </div>
              {dialogue.items?.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    gap: '12px',
                  }}
                >
                  {dialogue.items?.map((item) => (
                    <div
                      key={item.itemId}
                      style={{
                        background: '#fff',
                        border: item.clicked === 1 ? '2px solid #154cca' : 'none',
                        borderRadius: '8px',
                        padding: '12px',
                        minWidth: '120px',
                        maxWidth: '150px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'left',
                        gap: '12px',
                      }}
                    >
                      <img
                        src={item.itemImageUrl}
                        alt={item.itemName}
                        width={120}
                        height={120}
                        style={{
                          borderRadius: '8px',
                          objectFit: 'cover',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <p
                          style={{
                            fontWeight: 500,
                            fontSize: '12px',
                            margin: '0 0 8px 0',
                            color: '#222',
                            textAlign: 'left',
                          }}
                        >
                          {item.itemName}
                        </p>
                        <p
                          style={{
                            fontSize: '12px',
                            textAlign: 'left',
                          }}
                        >
                          {item?.clickedAtUtc &&
                            `${t('analytics.clicked')} ${getFormattedDateTime(item?.clickedAtUtc)}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
      </div>
    </section>
  );
};

export default DialogueDetailList;
