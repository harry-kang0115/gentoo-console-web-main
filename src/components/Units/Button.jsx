import buttonStyle from '../../style/units.module.css';

export const DefaultButton = (props) => {
    const {buttonText, disabled, onClick, hasIcon, iconSrc, iconWidth, iconHeight, disabledTextClassName, activeTextClassName} = props;
    return (
        disabled ?
        <button 
            style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: '#e1e1e1', borderRadius: '10px', border: 'none', cursor: 'default'}}
            disabled={true}
        >
            <p className={disabledTextClassName}>{buttonText}</p>
            {hasIcon && (
                <>
                    <div className='spacing-4'/>
                    <img src={iconSrc} width={iconWidth} height={iconHeight} alt='' style={{filter: 'invert(50%) sepia(89%) saturate(0%) hue-rotate(203deg) brightness(98%) contrast(80%)'}}/>
                </>
            )}
        </button> :
        <button 
            style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: '#222', borderRadius: '10px', border: 'none'}}
            onClick={onClick}
        >
            <p className={activeTextClassName}>{buttonText}</p>
            {hasIcon && (
                <>
                    <div className='spacing-4'/>
                    <img src={iconSrc} width={iconWidth} height={iconHeight} alt=''/>
                </>
            )}
        </button>
    )
}