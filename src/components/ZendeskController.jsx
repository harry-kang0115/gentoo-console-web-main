import styles from '../style/units.module.scss';
import { useTranslation } from 'react-i18next';

// const ZendeskController = () => {
//   const { t } = useTranslation();
//   return (
//     <div className={styles.ZendeskController__Container}
//       onClick={() => {
//         if (window.zE) {
//           window.zE('messenger', 'open');
//         }
//       }}
//     >
//       <div className={styles.ZendeskController__Title}>
//         <div className={styles.ZendeskController__Title__Label}>
//           <p className='h14 fc-gray-800'>{t('other.zendesk.title')}</p>
//         </div>
//         <div className='spacing-8' />
//         <p className='h8 fc-gray-800'>{t('other.zendesk.subTitle')}</p>
//       </div>
//       {/* <div className='spacing-8' />
//       <p className='h12 fc-gray-600'>{t('other.zendesk.desc')}</p> */}
//     </div>
//   )
// };

const ZendeskController = () => {
  const { t } = useTranslation();
  return (
    <div className={styles.ZendeskController__Container}
      onClick={() => {
        if (window.zE) {
          window.zE('messenger', 'open');
        }
      }}
    >
      <div className={styles.ZendeskController__Title}>
        {/* <div className={styles.ZendeskController__Title__Label}>
          <p className='h14 fc-gray-800'>{t('other.zendesk.title')}</p>
        </div>
        <div className='spacing-8' /> */}
        <p className='h8 fc-gray-800'>{t('other.zendesk.subTitle')}</p>
      </div>
      {/* <div className='spacing-8' />
      <p className='h12 fc-gray-600'>{t('other.zendesk.desc')}</p> */}
    </div>
  )
};

export default ZendeskController;
