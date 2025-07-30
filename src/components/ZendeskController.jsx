import styles from '../style/units.module.scss';
import { useTranslation } from 'react-i18next';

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
        <p className='h8 fc-gray-800'>{t('other.zendesk.subTitle')}</p>
      </div>
    </div>
  )
};

export default ZendeskController;
