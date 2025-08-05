import unitsStyle from '../../style/units.module.css';
import { useTranslation, Trans } from 'react-i18next';
import { useEffect, useState, useRef } from 'react';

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
    handleLinkClick = () => {},
    autoHideDuration = 3000, 
    disableAutoHide = false, // GlobalToastProvider에서 사용할 때 자동 숨김 비활성화
  } = props;

  const [animationState, setAnimationState] = useState('hidden'); // 'hidden', 'entering', 'visible', 'exiting'
  const hideTimeoutRef = useRef(null);
  const enterTimeoutRef = useRef(null);

  useEffect(() => {
    if (isVisible) {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }
      if (enterTimeoutRef.current) {
        clearTimeout(enterTimeoutRef.current);
        enterTimeoutRef.current = null;
      }

      setAnimationState('entering');
      enterTimeoutRef.current = setTimeout(() => {
        setAnimationState('visible');
        
        if (!hasCloseButton && !disableAutoHide) {
          hideTimeoutRef.current = setTimeout(() => {
            setAnimationState('exiting');
            setTimeout(() => {
              setIsVisible(false);
              setAnimationState('hidden');
            }, 300);
          }, autoHideDuration);
        }
      }, 300);
    } else if (animationState !== 'hidden') {
      // Clear timeouts when manually hiding
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }
      if (enterTimeoutRef.current) {
        clearTimeout(enterTimeoutRef.current);
        enterTimeoutRef.current = null;
      }
      
      setAnimationState('exiting');
      setTimeout(() => {
        setAnimationState('hidden');
      }, 300);
    }

    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      if (enterTimeoutRef.current) {
        clearTimeout(enterTimeoutRef.current);
      }
    };
  }, [isVisible, hasCloseButton, disableAutoHide, autoHideDuration, setIsVisible]); 

  // Separate effect for hasCloseButton changes
  useEffect(() => {
    if (isVisible && animationState === 'visible') {
      if (!hasCloseButton && !disableAutoHide && !hideTimeoutRef.current) {
        hideTimeoutRef.current = setTimeout(() => {
          setAnimationState('exiting');
          setTimeout(() => {
            setIsVisible(false);
            setAnimationState('hidden');
          }, 300);
        }, autoHideDuration);
      } else if (hasCloseButton && hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }
    }
  }, [hasCloseButton, disableAutoHide, autoHideDuration, isVisible, animationState, setIsVisible]);

  const handleCloseClick = () => {
    setAnimationState('exiting');
    setTimeout(() => {
      setIsVisible(false);
      setAnimationState('hidden');
    }, 300);
  };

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

  const getContainerClass = () => {
    if (animationState === 'hidden') return 'hide';
    if (animationState === 'entering') return unitsStyle.Toast__Container__entering;
    if (animationState === 'visible') return unitsStyle.Toast__Container__visible;
    if (animationState === 'exiting') return unitsStyle.Toast__Container__exiting;
    return 'hide';
  };

  return (
    <div className={getContainerClass()}>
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
            onClick={handleCloseClick}
            alt='toast-close'
          />
        )}
      </div>
    </div>
  );
};

export default Toast;
