import unitsStyle from '../../style/units.module.css';

const AddButton = ({ text, onClick, ...props }) => {
  return (
    <button
      type='button'
      className={unitsStyle.SquaredAccodianList__Button__add}
      onClick={onClick}
      {...props}
    >
      {text && <p className='h8 fc-white'>{text}</p>}
      <img src='/img/units/add-icon-white.png' width={16} height={16} alt='add-icon-white' />
    </button>
  );
};

export default AddButton;
