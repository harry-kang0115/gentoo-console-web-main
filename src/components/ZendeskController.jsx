import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const ZendeskController = () => {
  const location = useLocation();
  const [isZendeskVisible, setIsZendeskVisible] = useState(false);
  
  useEffect(() => {
    const VALID_PATH_ENDS = ['/home', '/dashboard', '/analytics', '/plans'];

    // 페이지 이동 시 일단 닫음
    if (window.zE) {
      window.zE('messenger', 'close');
    }
    
    const controlZendeskVisibility = () => {
      if (!window.zE) return;
      
      const ptid = sessionStorage.getItem('ptid');
      const currentPath = location.pathname;
      const isValidPath = VALID_PATH_ENDS.some(path => currentPath.endsWith(path));
      
      if (ptid && isValidPath) {
        // Show messenger only for logged-in users on valid pages
        window.zE('messenger', 'show');
        setIsZendeskVisible(true);
      } else {
        window.zE('messenger', 'hide');
        setIsZendeskVisible(false);
      }
    };

    controlZendeskVisibility();
  }, [location.pathname]);

  return (
    <div 
      style={{ 
        position: 'fixed', 
        bottom: '20px', 
        right: '20px', 
        zIndex: 1000, 
        opacity: isZendeskVisible ? 1 : 0,
        pointerEvents: isZendeskVisible ? 'auto' : 'none',
        transition: 'opacity 0.1s ease-in-out',
        cursor: 'pointer',
      }}
      onClick={() => {
        if (window.zE && isZendeskVisible) {
          window.zE('messenger', 'open');
        }
      }}
    >
      <DotLottieReact
        src='/img/units/gentoo-floating-button.lottie'
        autoplay={true}
        loop={true}
        style={{
          width: 94,
          height: 94,
        }}
      />
    </div>
  );
};

export default ZendeskController;
