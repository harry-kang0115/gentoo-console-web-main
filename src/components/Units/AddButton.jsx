import unitsStyle from '../../style/units.module.css';

const AddButton = ({ text, onClick, hasIcon = false, ...props }) => {
  return (
    <button
      type='button'
      className={unitsStyle.SquaredAccodianList__Button__add}
      onClick={onClick}
      {...props}
    >
      {text && <p className='h8 fc-white'>{text}</p>}
      {hasIcon && 
        <>
        <div className='spacing-2'/>
        <img src={'/img/units/add-icon-white.png'} alt='add' width={16} height={16} />
        </>
      }
    </button>
  );
};

export default AddButton;
