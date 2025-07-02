import unitsStyle from '../../style/units.module.css';
import { useTranslation, Trans } from 'react-i18next';

const Toast = (props) => {
  const { t } = useTranslation();
  const { 
    status, 
    message, 
    isLinkable, 
    isVisible, 
    setIsVisible, 
    hasCloseButton = true, 
    linkText = t('general.toast.goTo'),
    handleLinkClick = () => {}
  } = props;
  let statusImg = '';
  switch (status) {
    case 'error':
      statusImg = '/img/units/toast-error.png';
      break;
    case 'success':
      statusImg = '/img/units/toast-success.png';
      break;
    case 'copy':
      statusImg = '/img/units/toast-copy.png';
      break;
    case 'warning':
      statusImg = '/img/units/toast-warning.png';
      break;
    case 'loading':
      statusImg = '/img/units/toast-loading.gif';
      break;
    default:
      statusImg = '/img/units/toast-error.png';
  }

  return (
    <div className={isVisible ? unitsStyle.Toast__Container : 'hide'}>
      <div className={unitsStyle.Toast__Background}>
        <img src={statusImg} width={24} height={24} alt='toast-status' />
        <div className='spacing-16' />
        <p className={`h6 fc-white ${unitsStyle.Toast__Message}`}>
          <Trans>{message}</Trans>
        </p>
        {isLinkable && (
          <>
            <div className='spacing-16' />
            <button 
              type='button' 
              className={unitsStyle.Toast__Button}
              onClick={handleLinkClick}
            >
              <p className='h6'>{linkText}</p>
            </button>
          </>
        )}
        {
          isLinkable ? 
          <div className='spacing-8' />
          :
          <div className='spacing-16' />
        }
        {hasCloseButton && (
          <img
            src='/img/units/toast-close.png'
            width={24}
            className='pointer'
            onClick={() => setIsVisible(false)}
            alt='toast-close'
          />
        )}
      </div>
    </div>
  );
};

export default Toast;
