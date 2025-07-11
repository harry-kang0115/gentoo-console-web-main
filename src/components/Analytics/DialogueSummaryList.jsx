import InfiniteScroll from 'react-infinite-scroll-component';
import anlStyle from '../../style/analytics.module.scss';
import { getFormattedDateTime } from '../../apis/api/utils';
import { CustomTooltip } from '../Units/CustomTooltip';

const DialogueSummaryList = (props) => {
  const {
    dialogueList,
    totalCount,
    selectedDialogueIndex,
    handleDialogueClick,
    t,
    isLoading,
    fetchNextPage,
    hasNextPage,
  } = props;

  return (
    <section className={anlStyle.Analytics__Dialogues}>
      <div style={{ display: 'flex', justifyContent: 'space-between', height: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <p className='h6 fc-gray-600'>{t('analytics.chatSessionList')}</p>
          <CustomTooltip tipText={t('analytics.chatSessionListTip')} />
        </div>
        <p className='fc-gray-600'>{t('analytics.totalCount', { count: totalCount })}</p>
      </div>
      <div className='spacing-16' />
      <InfiniteScroll
        dataLength={dialogueList?.length ?? 0}
        next={fetchNextPage}
        hasMore={hasNextPage ?? false}
        loader={
          isLoading && (
            <img src='/img/units/loading-ani-S.gif' width={70} height={20} alt='loading-ani-S' />
          )
        }
        scrollableTarget='dialogueList'
      >
        <div className={anlStyle.Analytics__Dialogues__List} id='dialogueList'>
          {dialogueList?.length === 0 && <p className='fc-gray-600'>{t('analytics.noChat')}</p>}
          {dialogueList?.map((dialogue, index) => {
            const firstContent = dialogue.firstDialogueContent;
            const isPdp = firstContent === '';
            return (
              <div
                key={dialogue.dialogueId}
                className={anlStyle.Analytics__Dialogues__List__Item}
                style={
                  index === selectedDialogueIndex
                    ? { background: '#e8edf8', border: '2px solid #154cca' }
                    : {}
                }
                onClick={() => handleDialogueClick(index)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                    <img
                      src='/img/units/analysis-dialogue.png'
                      width={18}
                      height={18}
                      alt='analysis-dialogue'
                    />
                    <p style={{ fontWeight: 'light', fontSize: '14px' }}>#{index + 1}</p>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-end',
                      gap: '6px',
                      fontWeight: 'bold',
                      fontSize: '14px',
                    }}
                  >
                    {isPdp ? (
                      <p className='fc-gray-600' style={{ fontWeight: 400 }}>
                        {t('analytics.pdpEnterSummary')}
                      </p>
                    ) : (
                      <p>
                        {firstContent?.length > 15
                          ? `${firstContent?.slice(0, 15)}...`
                          : firstContent}
                      </p>
                    )}
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: '8px',
                    color: 'fc-gray-600',
                    fontSize: '14px',
                  }}
                >
                  <p>
                    {t('analytics.lastChat')} {getFormattedDateTime(dialogue.lastDialogueTime)}
                  </p>
                  <p>
                    {t('analytics.chatUserId')}
                    {" "}
                    {dialogue.userId?.length > 10
                      ? `${dialogue.userId?.slice(0, 10)}...`
                      : dialogue?.userId}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </InfiniteScroll>
    </section>
  );
};

export default DialogueSummaryList;
