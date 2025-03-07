import buttonStyle from '../../style/units.module.css';

export const DefaultButton = (props) => {
    const {buttonText, disabled, onClick} = props;
    return (
        disabled ?
        <button 
            className={buttonStyle.DefaultButton__Disabled}
            disabled={true}
        >
            <p className="h7 fc-gray-500">{buttonText}</p>
        </button> :
        <button 
            className={buttonStyle.DefaultButton__Active}
            onClick={onClick}
        >
            <p className="h7 fc-white">{buttonText}</p>
        </button>
    )
}