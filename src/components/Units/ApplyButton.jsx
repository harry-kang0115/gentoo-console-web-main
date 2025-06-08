import unitsStyle from '../../style/units.module.css';

export const ApplyButton = (props) => {
  const { enableSave, onClick } = props;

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
      <p className={`h8 pointer ${enableSave ? 'fc-prim-800' : 'fc-gray-500'}`}>적용하기</p>
    </button>
  );
};
