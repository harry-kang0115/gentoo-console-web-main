import { createContext, useContext, useState, useEffect, useRef } from 'react';
import Toast from '../components/Units/Toast';

const GlobalToastContext = createContext();

/**
 * Hook to access global toast functionality
 * @returns {Object} Object containing showLoadingToast, hideLoadingToast, and isLoadingToastVisible
 * 
 * @example
 * // Basic usage
 * const { showLoadingToast, hideLoadingToast } = useGlobalToast();
 * 
 * // Show loading toast with timeout callback
 * showLoadingToast('Deploying...', () => {
 *   console.log('Toast timed out after 5 minutes');
 *   // Handle timeout logic here
 * });
 * 
 * // Manually hide the toast (e.g., when operation completes early)
 * hideLoadingToast();
 */
export const useGlobalToast = () => {
  const context = useContext(GlobalToastContext);
  if (!context) {
    throw new Error('useGlobalToast must be used within a GlobalToastProvider');
  }
  return context;
};

/**
 * Global Toast Provider Component
 * Provides a persistent loading toast that survives route changes
 * Automatically hides after 5 minutes and calls optional callback
 */
export const GlobalToastProvider = ({ children }) => {
  const [isLoadingToastVisible, setIsLoadingToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [onTimeoutCallback, setOnTimeoutCallback] = useState(null);
  const timeoutRef = useRef(null);
  const TOAST_DURATION = 5 * 60 * 1000;     // 5 minutes

  /**
   * Shows the global loading toast
   * @param {string} message - Message to display in the toast
   * @param {Function} onTimeout - Optional callback function to execute after 5 minutes
   */
  const showLoadingToast = (message, onTimeout) => {
    setToastMessage(message);
    setIsLoadingToastVisible(true);
    setOnTimeoutCallback(() => onTimeout);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setIsLoadingToastVisible(false);
      if (onTimeout && typeof onTimeout === 'function') {
        onTimeout();
      }
      setOnTimeoutCallback(null);
    }, TOAST_DURATION);
  };

  const hideLoadingToast = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsLoadingToastVisible(false);
    setOnTimeoutCallback(null);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const contextValue = {
    showLoadingToast,
    hideLoadingToast,
    isLoadingToastVisible
  };

  return (
    <GlobalToastContext.Provider value={contextValue}>
      {children}
      {isLoadingToastVisible && (
        <div style={{
          position: 'fixed',
          bottom: '48px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          width: 'fit-content',
          height: 'fit-content'
        }}>
          <Toast
            status={'loading'}
            message={toastMessage}
            isLinkable={false}
            isVisible={isLoadingToastVisible}
            setIsVisible={() => {}} // Disable manual close for loading toast
            hasCloseButton={false}
            disableAutoHide={true}  // GlobalToastProvider가 5분 타이머를 관리함
          />
        </div>
      )}
    </GlobalToastContext.Provider>
  );
}; 