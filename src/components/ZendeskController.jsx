import styles from '../style/units.module.scss';

const ZendeskController = () => {

  return (
    <div className={styles.ZendeskController__Container}
      onClick={() => {
        if (window.zE) {
          window.zE('messenger', 'open');
        }
      }}
    >
      <div className={styles.ZendeskController__Title}>
        <div className={styles.ZendeskController__Title__Label}>
          <p className='h14 fc-white'>Helpdesk</p>
        </div>
        <div className='spacing-8' />
        <p className='h8 fc-gray-800'>문의하기</p>
      </div>
      <div className='spacing-8' />
      <p className='h12 fc-gray-600'>콘솔 사용에 도움이 필요하신가요?</p>
    </div>
  )
};

export default ZendeskController;
