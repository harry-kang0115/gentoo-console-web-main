import unitsStyle from '../../style/units.module.css';
import { useTranslation } from 'react-i18next';

export const ApplyButton = (props) => {
  const { enableSave, onClick } = props;
  const { t } = useTranslation();

  const handleClickApplyButton = () => {
    if (!enableSave) {
      return;
    }
    onClick();
  };

  return (
    <button
      type='button'
      className={
        enableSave
          ? unitsStyle.SquaredAccodianList__Button__applied
          : unitsStyle.SquaredAccodianList__Button__applied__disabled
      }
      onClick={handleClickApplyButton}
    >
      <p className={`h8 pointer ${enableSave ? 'fc-prim-800' : 'fc-gray-500'}`}>
        {t('general.cta.apply')}
      </p>
    </button>
  );
};
