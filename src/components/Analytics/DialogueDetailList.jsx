import ReactMarkdown from 'react-markdown';
import anlStyle from '../../style/analytics.module.scss';
import { getFormattedDateTime } from '../../apis/api/utils';

const DialogueDetailList = (props) => {
  const { dialogueDetailsList, dialogueDetailsCount, isLoading, isSuccess, t } = props;

  return (
    <section className={anlStyle.Analytics__DialogueContent}>
      <div style={{ display: 'flex', justifyContent: 'space-between', height: '24px' }}>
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
          dialogueDetailsList?.map((dialogue, index) => (
            <DialogueMessage key={`${index}-${dialogue.dialogueId}`} dialogue={dialogue} t={t} />
          ))}
      </div>
    </section>
  );
};

const MarkdownComponents = {
  a: ({ node, ...props }) => (
    <span style={{ color: 'inherit', textDecoration: 'none' }}>{props.children}</span>
  ),
  ul: ({ node, ...props }) => (
    <ul style={{ margin: '8px 0 8px 18px', paddingLeft: 6, listStyleType: 'disc' }}>
      {props.children}
    </ul>
  ),
  li: ({ node, ...props }) => <li style={{ marginBottom: 4, fontSize: 14 }}>{props.children}</li>,
  strong: ({ node, ...props }) => <strong>{props.children}</strong>,
};

const DialogueMessage = (props) => {
  const { dialogue, t } = props;
  return (
    <div className={anlStyle.Analytics__DialogueContent__List__Item}>
      <div className={anlStyle.Analytics__DialogueContent__List__Item__User}>
        {dialogue.reqContent ? (
          <div className={anlStyle.Analytics__DialogueContent__List__Item__User__Content}>
            <ReactMarkdown components={MarkdownComponents}>{dialogue.reqContent}</ReactMarkdown>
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
            <ReactMarkdown components={MarkdownComponents}>{dialogue.resContent}</ReactMarkdown>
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
      {dialogue.items?.length > 0 && <DialogueMessageProductList items={dialogue.items} t={t} />}
    </div>
  );
};

const DialogueMessageProductList = (props) => {
  const { items, t } = props;

  return (
    <div style={{ display: 'flex', flexDirection: 'row', gap: '12px' }}>
      {items?.map((item) => (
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
            {item?.clickedAtUtc && (
              <span
                style={{
                  display: 'inline-block',
                  background: '#F3F4F6',
                  color: '#4B5563',
                  borderRadius: '8px',
                  padding: '2px 8px',
                  width: 'fit-content',
                  fontSize: '12px',
                  fontWeight: 500,
                  verticalAlign: 'middle',
                  marginTop: '2px',
                }}
              >
                {t('analytics.clicked')}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DialogueDetailList;
