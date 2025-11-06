import { useEffect } from 'react';
import unitsStyle from '../../style/units.module.css';
import ReactDOM from 'react-dom';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  headerChildren,
  footer,
  width = '1280px',
  height = '700px',
  showCloseButton = true,
}) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={unitsStyle.Modal__DimBg}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className={unitsStyle.Modal__Container} 
        style={{ 
          width, 
          ...(height !== 'auto' ? { height } : {}),
          maxHeight: '80vh' 
        }}
      >
        <div className={unitsStyle.Modal__Header}>
          <div className={unitsStyle.Modal__Title}>{title}</div>
          {(headerChildren || showCloseButton) && (
            <div className={unitsStyle.Modal__HeaderRight}>
              {headerChildren && (
                <div className={unitsStyle.Modal__HeaderChildren}>{headerChildren}</div>
              )}
              {showCloseButton && (
                <img
                  src='/img/units/close.png'
                  width={19}
                  height={19}
                  className='pointer'
                  alt='close'
                  onClick={onClose}
                />
              )}
            </div>
          )}
        </div>
        <div className={unitsStyle.Modal__Content}>
          {children}
        </div>
        {footer && <div className={unitsStyle.Modal__Footer}>{footer}</div>}
      </div>
    </div>
  );
};

export default Modal;

export const ConfirmModal = (props) => {
  const {
    title,
    subText,
    submitFunc,
    cancelFunc,
    confirmText,
    cancelText,
    setIsModalVisible,
    buttonColor = '#154cca',
    infoSection,
  } = props;

  return ReactDOM.createPortal(
    <div
      style={{
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div className={unitsStyle.ConfirmModal__Container}>
        <p className='h4 fc-gray-700'>{title}</p>
        <div className='spacing-12' />
        {infoSection}
        {infoSection && <div className='spacing-8' />}
        <p className='h7 fc-gray-700'>{subText}</p>
        <div className='spacing-32' />
        <div className={unitsStyle.ConfirmModal__BtnWrap}>
          <button
            type='button'
            className={unitsStyle.ConfirmModal__CancelBtn}
            onClick={() => {
              cancelFunc();
              setIsModalVisible(false);
            }}
          >
            <p className='h6 fc-gray-600'>{cancelText}</p>
          </button>
          <div className='spacing-8' />
          <button
            type='button'
            className={unitsStyle.ConfirmModal__ConfirmBtn}
            style={{ backgroundColor: buttonColor }}
            onClick={() => {
              submitFunc();
              setIsModalVisible(false);
            }}
          >
            <p className='h6 fc-white'>{confirmText}</p>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const InfoModal = (props) => {
  const { title, subText, confirmText, setIsModalVisible, onConfirm = () => {} } = props;

  return (
    <div className={unitsStyle.InfoModal__Container}>
      <p className='h4 fc-gray-700'>{title}</p>
      <div className='spacing-12' />
      <p className='h7 fc-gray-700'>{subText}</p>
      <div className='spacing-32' />
      <div className={unitsStyle.InfoModal__BtnWrap}>
        <button
          type='button'
          className={unitsStyle.ConfirmModal__ConfirmBtn}
          onClick={() => {
            setIsModalVisible(false);
            onConfirm();
          }}
        >
          <p className='h6 fc-white'>{confirmText}</p>
        </button>
      </div>
    </div>
  );
};
