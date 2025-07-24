import unitsStyle from '../../style/units.module.css';
import { useTranslation } from 'react-i18next';

export const ApplyButton = (props) => {
  const { enableSave, onClick, isOverGuidelineCountLimit } = props;
  const { t } = useTranslation();

  const handleClickApplyButton = () => {
    if (!enableSave) {
      return;
    }
    onClick();
  };

  return (
    <button
      id='applyButton'
      type='button'
      className={
        enableSave && !isOverGuidelineCountLimit
          ? unitsStyle.SquaredAccodianList__Button__applied
          : unitsStyle.SquaredAccodianList__Button__applied__disabled
      }
      onClick={handleClickApplyButton}
      disabled={isOverGuidelineCountLimit}
    >
      <p className={`h8 pointer ${enableSave && !isOverGuidelineCountLimit ? 'fc-prim-800' : 'fc-gray-500'}`}>
        {!isOverGuidelineCountLimit ? t('general.cta.apply') : t('general.cta.max')}
      </p>
    </button>
  );
};
