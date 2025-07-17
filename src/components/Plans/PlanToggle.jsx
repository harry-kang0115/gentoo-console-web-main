import { useTranslation } from 'react-i18next';
import plansStyle from '../../style/plans.module.scss';

export default function PlanToggle(props) {
  const { isMonthlyView, handleMonthlyViewToggle } = props;
  const { t } = useTranslation();

  return (
    <div className={plansStyle.PlanToggle__Wrap}>
      <div className={plansStyle.PlanToggle__Switch}>
        <p className={`h6 ${isMonthlyView ? 'fc-gray-800' : 'fc-gray-600'}`}>
          {t('settings.plan.monthly')}
        </p>
        <img
          src={
            isMonthlyView ? '/img/units/switch-active-off.png' : '/img/units/switch-active-on.png'
          }
          width={50}
          height={30}
          style={{ cursor: 'pointer' }}
          onClick={handleMonthlyViewToggle}
          alt='toggle-switch'
        />
        <p className={`h6 ${isMonthlyView ? 'fc-gray-600' : 'fc-gray-800'}`}>
          {t('settings.plan.yearly')}
        </p>
      </div>
      <div
        className={plansStyle.PlanToggle__DiscountLabel}
        style={{ visibility: isMonthlyView ? 'hidden' : 'visible' }}
      >
        <p className='h8 fc-prim-800'>-20%</p>
      </div>
    </div>
  );
}
