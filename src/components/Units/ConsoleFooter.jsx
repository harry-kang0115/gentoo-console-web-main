import style from '../../style/units.module.css';
import { useTranslation } from 'react-i18next';

export const ConsoleFooter = () => {
  const { t } = useTranslation();
  return (
    <div className={style.ConsoleFooter__Container}>
      <div className='spacing-32' />
      <p className='h13 fc-gray-500'>
        {t('settings.plan.companyInfo1')}
      </p>
      <p className='h13 fc-gray-500'>
        {t('settings.plan.companyInfo2')}
      </p>
      <p className='h13 fc-gray-500'>
        <span
          onClick={() => {
            window.open(
              'https://waddlelab.notion.site/master-subscription-agreement?pvs=4',
              '_blank',
            );
          }}
          className='pointer'
        >
          {t('settings.plan.terms')}
        </span>
        <span> |</span>
        <span
          onClick={() => {
            window.open('https://waddlelab.notion.site/privacy-policy', '_blank');
          }}
          className='pointer'
        >
          {' '}
          {t('settings.plan.privacy')}{' '}
        </span>
        <span>|</span>
        <span
          onClick={() => {
            window.open(
              'https://waddlelab.notion.site/billing-subscription-policy?pvs=4',
              '_blank',
            );
          }}
          className='pointer'
        >
          {' '}
          {t('settings.plan.billingPolicy')}
        </span>
      </p>
    </div>
  );
};

export const ConsoleFooterSpacer = () => {
  return <div className={style.ConsoleFooter__Spacer} />;
};
