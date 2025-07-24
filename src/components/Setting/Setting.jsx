import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import mainStyle from '../../style/pages/main.module.css';
import unitStyle from '../../style/units.module.css';
import { TopNav } from '../Main/TopNav';
import ScrollToTop from '../Units/ScrollToTop';
import { useTranslation } from 'react-i18next';
import { useGlobalToast } from '../../context/GlobalToastProvider';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';

const Setting = () => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = window.location.pathname;
  const [activeSubMenu, setActiveSubMenu] = useState(null);
  const partnerId = sessionStorage.getItem('ptid');
  const partnerType = sessionStorage.getItem('ptt');
  const userAccessLevel = sessionStorage.getItem('l');
  const lang = localStorage.getItem('lang');
  const { hideLoadingToast, isLoadingToastVisible } = useGlobalToast();
  const initializeState = sessionStorage.getItem('initializeState');

  useEffect(() => {
    trackPageView?.('setting');
  }, [trackPageView]);

  const routes = {
    top: [
      {
        id: 0,
        path: '/setting',
        name: t('settings.general.title'),
        imgSrc: '/img/main/main-general.png',
        accessLevel: 0,
        exceptPartnerType: ['shopify', 'shopifyTest'],
      },
      {
        id: 1,
        path: '/setting/plans',
        name: t('settings.plan.title'),
        imgSrc: '/img/main/main-plans.png',
        accessLevel: 0,
        exceptPartnerType: ['shopify', 'shopifyTest'],
      },
      {
        id: 2,
        path: '/setting/usage',
        name: t('settings.usage.title'),
        imgSrc: '/img/main/main-usage.png',
        accessLevel: 0,
        exceptPartnerType: [],
      },
      {
        id: 3,
        path: '/setting/billing',
        name: t('settings.billing.title'),
        imgSrc: '/img/main/main-billing.png',
        accessLevel: 0,
        exceptPartnerType: ['shopify', 'shopifyTest'],
      },
      {
        id: 4,
        path: '/setting/experiment',
        name: t('sidebar.lab'),
        imgSrc: '/img/main/main-experiment.png',
        accessLevel: 0,
        exceptPartnerType: ['shopify'],
      },
    ],
    bottom: [
      {
        id: 0,
        path: '',
        name: t('settings.logout.title'),
        imgSrc: '/img/main/main-logout.png',
        accessLevel: 0,
        exceptPartnerType: [],
      },
      {
        id: 1,
        name: '젠데스크',
        imgSrc: '/img/main/main-zendesk.png',
        accessLevel: 0,
        exceptPartnerType: [],
      }
    ],
  };

  const handleNavigate = (path) => {
    navigate(path);
  };

  const handleToggleSubMenu = (id) => {
    setActiveSubMenu(activeSubMenu === id ? null : id);
  };

  const handleGoBack = () => {
    const previousPath = sessionStorage.getItem('previousPath');
    if (previousPath) {
      navigate(previousPath);
      sessionStorage.removeItem('previousPath');
    } else {
      navigate(-1);
    }
  };

  const handleLogout = (e) => {
    e.preventDefault();
    sessionStorage.clear();
    if (window.StepBy) {
      window.StepBy.clearPersonalizedChecklist();
    } else {
      console.warn('StepBy SDK not found');
    }
    if (window.zE) {
      window.zE('messenger', 'logoutUser');
    } else {
      console.warn('Zendesk SDK not found');
    }
    if (isLoadingToastVisible) {
      hideLoadingToast();
    }
    navigate(`/login?lang=${lang}`);
  };

  return (
    <>
      <div className={mainStyle.Main__Background}>
        <div className={mainStyle.Main__Wrap}>
          <div className={mainStyle.Main__SideBar__Wrap}>
            <div className={mainStyle.Main__SideBar}>
              <div className={mainStyle.Main__SideBar__TopMenuBox}>
                <div
                  style={{
                    display: 'flex',
                    width: '100%',
                    alignItems: 'center',
                    padding: '16px',
                    cursor: 'pointer',
                  }}
                  onClick={handleGoBack}
                >
                  <img width={18} height={18} src='/img/units/arrow-back.png' alt='arrow-back' />
                  <div className='spacing-16' />
                  <p className='h9 fc-gray-600'>{t('settings.back')}</p>
                </div>
                <div className='spacing-16' />
                <div>
                  <div
                    style={{
                      display: 'flex',
                      width: '198px',
                      height: '40px',
                      padding: '12px 16px',
                      alignItems: 'center',
                    }}
                  >
                    <p className='h11 fc-gray-500'>{t('settings.title')}</p>
                  </div>
                  {routes.top.map(
                    (route, idx) =>
                      route.accessLevel <= Number(userAccessLevel) &&
                      !route.exceptPartnerType.includes(partnerType) && (
                        <div className={mainStyle.Main__List} key={idx}>
                          <div className={unitStyle.Flex__HLeft}>
                            <input
                              className={mainStyle.Main__List__MenuInput}
                              id={`menu-top-${route.id + 1}`}
                              type='radio'
                              name='menu'
                              onClick={() => {
                                handleNavigate(route.path);
                                if (route.child) {
                                  handleToggleSubMenu(route.id);
                                }
                              }}
                              checked={!route.child && pathname === route.path}
                              onChange={() => {}}
                            />
                            <label
                              className={`${mainStyle.Main__List__MenuLabel} pointer`}
                              htmlFor={`menu-top-${route.id + 1}`}
                            >
                              <img src={route.imgSrc} width={18} alt={route.name} />
                              <div className='spacing-16' />
                              <p className='h9 fc-gray-600'>{route.name}</p>
                              {route.child && (
                                <>
                                  <div className='spacing-16' />
                                  <img
                                    src='/img/main/main-downarrow.png'
                                    width={24}
                                    height={24}
                                    alt='main-downarrow'
                                  />
                                </>
                              )}
                            </label>
                          </div>
                          {route.child && activeSubMenu === route.id && (
                            <div className={mainStyle.Main__SubMenu}>
                              {route.child.map((subRoute, subIdx) => (
                                <div className={mainStyle.Main__List} key={subIdx}>
                                  <input
                                    className={mainStyle.Main__List__MenuInput}
                                    id={`submenu${subRoute.id}`}
                                    type='radio'
                                    name='submenu'
                                    onClick={() => handleNavigate(subRoute.path)}
                                    checked={pathname === subRoute.path}
                                    onChange={() => {}}
                                  />
                                  <label
                                    className={`${mainStyle.Main__List__SubLabel__Content} pointer`}
                                    htmlFor={`submenu${subRoute.id}`}
                                  >
                                    <div className='spacing-16' />
                                    <p className='h7 fc-gray-600'>{subRoute.name}</p>
                                  </label>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ),
                  )}
                </div>
              </div>
              <div className={mainStyle.Main__SideBar__BottomMenuBox}>
                <div className={mainStyle.Main__List}>
                  <div className={unitStyle.Flex__HLeft}>
                    <div
                      className={`${mainStyle.Main__List__MenuLabel} pointer`}
                      onClick={() => {
                        if (window.zE) {
                          window.zE('messenger', 'open');
                        } else {
                          alert('Zendesk SDK not found');
                        }
                      }}
                      style={{ display: 'flex', alignItems: 'center', width: '100%' }}
                    >
                      <img src='/img/main/main-zendesk.png' width={18} alt='zendesk' />
                      <div className='spacing-16' />
                      <p className='h9 fc-gray-600'>{t('other.zendesk.subTitle')}</p>
                    </div>
                  </div>
                </div>
                <div className={mainStyle.Main__List}>
                  <div className={unitStyle.Flex__HLeft}>
                    <div
                      className={`${mainStyle.Main__List__MenuLabel} pointer`}
                      onClick={handleLogout}
                      style={{ display: 'flex', alignItems: 'center', width: '100%' }}
                    >
                      <img src={routes.bottom[0].imgSrc} width={18} alt={routes.bottom[0].name} />
                      <div className='spacing-16' />
                      <p className='h9 fc-gray-600'>{routes.bottom[0].name}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className={mainStyle.Main__Container}>
            <TopNav />
            <div className={mainStyle.Main__OutletWrap} id='outlet-wrap'>
              <ScrollToTop containerId='outlet-wrap' />
              <Outlet className={mainStyle.Main__Outlet} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Setting;
