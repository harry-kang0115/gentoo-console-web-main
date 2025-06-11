import unitsStyle from '../../style/units.module.css';
import { useTranslation } from 'react-i18next';

export const CancelButton = (props) => {
  const { isDisabled, onClick } = props;
  const { t } = useTranslation();
  const handleClickCancelButton = () => {
    if (isDisabled) {
      return;
    }
    onClick();
  };

  return (
    <button
      type='button'
      className={unitsStyle.SquaredAccodianList__Button__cancel}
      onClick={handleClickCancelButton}
    >
      <p className='h8 pointer fc-gray-500'>{t('general.cta.cancel')}</p>
    </button>
  );
};
