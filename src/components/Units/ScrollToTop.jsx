import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import mainStyle from '../../style/pages/main.module.scss';
const ScrollToTop = ({ containerId }) => {
  const { pathname } = useLocation();

  /* useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]); */

  useEffect(() => {
    const container = document.getElementById(containerId);
    if (container && container.firstElementChild) {
      console.log('container child', container.firstElementChild);
      console.log('Current scroll position:', container.firstElementChild.scrollTop);
      setTimeout(() => {
        container.firstElementChild.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        console.log('New scroll position:', container.firstElementChild.scrollTop);
      }, 100); // Delay to ensure content is rendered
    }
  }, [pathname, containerId]);

  return null;
};

export default ScrollToTop;
