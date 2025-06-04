import unitsStyle from '../../style/units.module.css';

export const CancelButton = (props) => {
  const { isDisabled, onClick } = props;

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
      <p className='h8 pointer fc-gray-500'>취소하기</p>
    </button>
  );
};
