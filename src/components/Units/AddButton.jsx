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
    </button>
  );
};

export default AddButton;
