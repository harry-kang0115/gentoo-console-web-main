import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import styles from '../style/units.module.scss';

const ZendeskController = () => {
  const location = useLocation();
  const [isZendeskVisible, setIsZendeskVisible] = useState(false);
  
  useEffect(() => {
    const VALID_PATH_ENDS = ['/home', '/dashboard', '/analytics', '/plans'];

    /* // 페이지 이동 시 일단 닫음
    if (window.zE) {
      window.zE('messenger', 'close');
    } */
    
    const controlZendeskVisibility = () => {
      if (!window.zE) return;
      
      const ptid = sessionStorage.getItem('ptid');
      const currentPath = location.pathname;
      const isValidPath = VALID_PATH_ENDS.some(path => currentPath.endsWith(path));
      
      if (ptid) {
        // Show messenger only for logged-in users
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
    <div className={styles.ZendeskController__Container}
      onClick={() => {
        if (window.zE && isZendeskVisible) {
          window.zE('messenger', 'open');
        }
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#103b9c',
          padding: '4px 8px',
          borderRadius: '8px',
        }}>
          <p className='h14 fc-white'>helpdesk</p>
        </div>
        <div className='spacing-8' />
        <p className='h8 fc-gray-800'>문의하기</p>
      </div>
      <div className='spacing-8' />
      <p className='h12 fc-gray-600'>콘솔 사용에 도움이 필요하신가요?</p>
    </div>
  )
  /* return (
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
 */
};

export default ZendeskController;
