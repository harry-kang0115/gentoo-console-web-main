import buttonStyle from '../../style/units.module.css';

export const DefaultButton = (props) => {
  const {
    buttonText,
    disabled,
    onClick,
    hasIcon,
    iconSrc,
    iconWidth,
    iconHeight,
    disabledTextClassName,
    activeTextClassName,
    buttonType = 'tertiary',
  } = props;

  const activeButtonStyle = (() => {
    switch (buttonType) {
      case 'primary':
        return buttonStyle.DefaultButton__Active__primary;
      case 'tertiary':
        return buttonStyle.DefaultButton__Active__tertiary;
      case 'minimal':
        return buttonStyle.DefaultButton__Active__minimal;
      default:
        return buttonStyle.DefaultButton__Active__tertiary;
    }
  })();

  const disabledButtonStyle = (() => {
    switch (buttonType) {
      case 'primary':
        return buttonStyle.DefaultButton__Disabled__primary;
      case 'tertiary':
        return buttonStyle.DefaultButton__Disabled__tertiary;
      case 'minimal':
        return buttonStyle.DefaultButton__Disabled__minimal;
      default:
        return buttonStyle.DefaultButton__Disabled__tertiary;
    }
  })();

  return disabled ? (
    <button type='button' className={disabledButtonStyle} disabled={true}>
      <p className={disabledTextClassName}>{buttonText}</p>
      {hasIcon && (
        <>
          <div className='spacing-4' />
          <img
            src={iconSrc}
            width={iconWidth}
            height={iconHeight}
            alt=''
            style={{
              filter:
                'invert(50%) sepia(89%) saturate(0%) hue-rotate(203deg) brightness(98%) contrast(80%)',
            }}
          />
        </>
      )}
    </button>
  ) : (
    <button type='button' className={activeButtonStyle} onClick={onClick}>
      <p className={activeTextClassName}>{buttonText}</p>
      {hasIcon && (
        <>
          <div className='spacing-4' />
          <img src={iconSrc} width={iconWidth} height={iconHeight} alt='' />
        </>
      )}
    </button>
  );
};
