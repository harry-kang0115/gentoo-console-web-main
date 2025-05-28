import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ZendeskController = () => {
  const location = useLocation();

  useEffect(() => {
    const controlZendeskVisibility = () => {
      if (window.zE) {
        const ptid = sessionStorage.getItem('ptid');
        const currentPath = location.pathname;
        
        if (!ptid || !currentPath.endsWith('/home')) {
          window.zE('messenger', 'hide');
        } else {
          // 로그인 완료 & agent 페이지에서만 보여주기
          window.zE('messenger', 'show');
        }
      }
    };

    controlZendeskVisibility();
  }, [location.pathname]); 

  return null; 
};

export default ZendeskController; 