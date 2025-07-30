import mainStyle from '../style/pages/main.module.css';
import unitStyle from '../style/units.module.css';
import '../style/global.css';
import { useEffect, useState, useRef } from 'react';
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { postAdminRedirect } from '../apis/api/auth/api';
import { storeInitData } from '../apis/services/init';
import { TopNav } from '../components/Main/TopNav';
import ScrollToTop from '../components/Units/ScrollToTop';
import { TimerBanner } from '../components/Units/TimerBanner';
// import ZendeskController from '../components/ZendeskController';
import ProgressCircle from '../components/Units/ProgressCircle';
import '../style/stepbywidget.css';
import { useTranslation } from 'react-i18next';
import { useTutorialStatusQuery } from '../apis/services/queries/tutorialQueries';
import { getTutorialStatus } from '../apis/api/tutorial/api';
import { useQueryClient } from '@tanstack/react-query';
import TutorialModal from '../components/Tutorial/TutorialModal';
import ReactDOM from 'react-dom';
import { usePostHogTracking } from '../hooks/usePostHogTracking';

const Main = () => {
  const { t } = useTranslation();
  const { identifyUser } = usePostHogTracking();
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = window.location.pathname;
  const queryString = window.location.search;
  const [searchParams, setSearchParams] = new useSearchParams(queryString);
  const [isLogin, setIsLogin] = useState(false);
  const [selectedList, setSelectedList] = useState(localStorage.getItem('p') || 0);
  const [clientWidth, setClientWidth] = useState(0);
  const [activeSubMenu, setActiveSubMenu] = useState(0);
  const username = 'demo';
  const partnerId = sessionStorage.getItem('ptid');
  const partnerType = sessionStorage.getItem('ptt');
  const userAccessLevel = sessionStorage.getItem('l');
  const initializeState = sessionStorage.getItem('initializeState');
  const queryClient = useQueryClient();
  const [chatbotTrainStatus, setChatbotTrainStatus] = useState({
    status: '',
    categoryName: '',
  });
  const updateChatbotTrainStatus = (status, categoryName) => {
    setChatbotTrainStatus({
      status,
      categoryName,
    });
  };
  const tutorialMenuRef = useRef(null);
  const [modalPosition, setModalPosition] = useState({ bottom: 0, left: 0 });
  const [isTutorialModalVisible, setIsTutorialModalVisible] = useState(false);
  const [tutorialModalType, setTutorialModalType] = useState('hover');
  const [tutorialProgressVisible, setTutorialProgressVisible] = useState(false);
  const [isHoveringTutorialMenu, setIsHoveringTutorialMenu] = useState(false);
  const [isHoveringTutorialModal, setIsHoveringTutorialModal] = useState(false);
  const [shouldStartTour, setShouldStartTour] = useState(false);

  // Use TanStack Query for tutorial status
  const shouldFetchTutorial =
    (partnerType === 'shopify' || partnerType === 'cafe24') && !!partnerId;
  const { data: tutorialStatus } = useTutorialStatusQuery(
    partnerId,
    shouldFetchTutorial,
    tutorialModalType,
    setTutorialModalType,
    setIsTutorialModalVisible,
    pathname,
  );
  const adminRedirect = searchParams.get('adminRedirect');
  const mode = searchParams.get('mode') || 'agent';
  const routes = {
    top: [
      {
        id: 0,
        path: '/home',
        name: t('sidebar.agentBuilder.agentBuilder'),
        imgSrc: '/img/main/main-gentoo-agent.png',
        accessLevel: 0,
        exceptPartnerType: [],
        child: [
          {
            id: 0,
            path: '/home?mode=agent',
            name: t('sidebar.agentBuilder.guidelines'),
            accessLevel: 0,
            exceptPartnerType: [],
            mode: 'agent',
          },
          {
            id: 1,
            path: '/home?mode=admin',
            name: t('sidebar.agentBuilder.createGuideline'),
            accessLevel: 0,
            exceptPartnerType: [],
            mode: 'admin',
          },
        ],
      },
      {
        id: 1,
        path: `/home/agent/custom/${encodeURIComponent(partnerId)}`,
        name: t('sidebar.designMode'),
        imgSrc: '/img/main/main-designmode.png',
        accessLevel: 0,
        exceptPartnerType: [],
      },
      {
        id: 2,
        path: '/home/dashboard',
        name: t('sidebar.dashboard'),
        imgSrc: '/img/main/main-dashboard.png',
        accessLevel: 0,
        exceptPartnerType: [],
      },
      {
        id: 3,
        path: '/home/analytics',
        name: t('sidebar.analytics'),
        imgSrc: '/img/main/main-analytics.png',
        accessLevel: 0,
        exceptPartnerType: [],
      },
    ],
    bottom: [
      /* {
        id: 5,
        path: 'https://gentoo.gitbook.io/gentoo',
        name: t('sidebar.devGuide'),
        imgSrc: '/img/main/main-guide.png',
        accessLevel: 0,
        exceptPartnerType: ['shopify'],
      }, */
      {
        id: 5,
        path: '/home/tutorial',
        name: t('sidebar.tutorial'),
        imgSrc: '/img/main/main-tutorial.png',
        accessLevel: 0,
        exceptPartnerType: ['shopifyTest'],
      },
      {
        id: 6,
        path:
          partnerType === 'shopify' || partnerType === 'shopifyTest'
            ? '/setting/usage'
            : '/setting',
        name: t('sidebar.settings.title'),
        imgSrc: '/img/main/main-setting.png',
        accessLevel: 0,
        exceptPartnerType: [],
      },
      {
        id: 7,
        path: '/home/experiment',
        name: t('sidebar.lab'),
        imgSrc: '/img/main/main-experiment.png',
        accessLevel: 0,
        exceptPartnerType: ['shopify'],
      },
      {
        id: 8,
        path: '#',
        name: t('other.zendesk.subTitle'),
        imgSrc: '/img/main/main-zendesk.png',
        accessLevel: 0,
        exceptPartnerType: [],
      },
    ],
  };

  // Calculate modal position
  const calculateModalPosition = () => {
    if (tutorialMenuRef.current && (partnerType === 'shopify' || partnerType === 'cafe24')) {
      const rect = tutorialMenuRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const viewHeight = window.innerHeight;
        setModalPosition({
          bottom: viewHeight - rect.bottom - 34,
          left: rect.right + 8 - 100, // 100px is invisible bridge
        });
      }
    }
  };

  useEffect(() => {
    const isInternalUser = sessionStorage.getItem('isInternalUser');
    if (isInternalUser === 'true') {
      return;
    }
    const internalOrigins = [
      'http://localhost:5173',
      'http://localhost:3000',
      'https://dev-console.gentooai.com',
      'https://stage-console.gentooai.com',
    ];

    if (internalOrigins.includes(window.location.origin)) {
      sessionStorage.setItem('isInternalUser', 'true');
    }
  }, []);

  useEffect(() => {
    if (isLogin && (partnerType === 'shopify' || partnerType === 'cafe24')) {
      const timeoutId = setTimeout(() => {
        requestAnimationFrame(() => {
          calculateModalPosition();
        });
      }, 0);

      return () => clearTimeout(timeoutId);
    }
  }, [isLogin, tutorialStatus]);

  // Handle window resize
  useEffect(() => {
    if (partnerType === 'shopify' || partnerType === 'cafe24') {
      const handleResize = () => {
        calculateModalPosition();
      };

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  useEffect(() => {
    setClientWidth(document.getElementById('main-layout')?.clientWidth);
    if (adminRedirect) {
      sessionStorage.setItem('isInternalUser', 'true');
      postAdminRedirect(adminRedirect)
        .then((res) => {
          storeInitData(res);
          setIsLogin(true);
          identifyUser(res.email);

          if (res.partnerType === 'shopify' || res.partnerType === 'cafe24') {
            queryClient
              .fetchQuery({
                queryKey: ['tutorialStatus', res.partnerId],
                queryFn: () => getTutorialStatus(res.partnerId),
                staleTime: 1000 * 60 * 1,
                gcTime: 1000 * 60 * 2,
              })
              .then((res) => {
                const stepsArray = Object.values(res.steps || {});
                const progress = Math.round(
                  (stepsArray.filter((step) => step.status === 'completed').length /
                    stepsArray.length) *
                    100,
                );
                if (progress === 100 && res.stepUpdate === false) {
                  navigate('/home');
                } else {
                  navigate('/home/tutorial');
                }
              });
          } else {
            navigate('/home');
          }
        })
        .catch((error) => alert(error));
    } else if (partnerId) {
      setIsLogin(true);
    } else {
      // Navigate to login if not logged in
      navigate('/login');
    }
  }, []);

  useEffect(() => {
    if (shouldFetchTutorial) {
      if (tutorialStatus?.progress !== 100 || tutorialStatus?.stepUpdate === true) {
        setTutorialProgressVisible(true);
      } else {
        setTutorialProgressVisible(false);
      }
    }
  }, [tutorialStatus, shouldFetchTutorial]);

  useEffect(() => {
    if (shouldFetchTutorial) {
      if (isHoveringTutorialMenu || isHoveringTutorialModal) {
        setIsTutorialModalVisible(true);
      } else {
        setIsTutorialModalVisible(false);
      }
    }
  }, [isHoveringTutorialMenu, isHoveringTutorialModal, shouldFetchTutorial]);

  useEffect(() => {
    if (shouldFetchTutorial) {
      if (
        tutorialModalType === 'fixed' &&
        isTutorialModalVisible &&
        pathname.includes('tutorial')
      ) {
        setIsTutorialModalVisible(false);
        setTutorialModalType('hover');
      }
    }
  }, [tutorialModalType, isTutorialModalVisible, pathname, shouldFetchTutorial]);

  useEffect(() => {
    if (pathname !== '/home') {
      setShouldStartTour(false);
    }

    if (pathname === '/home' && location.state?.fromTutorial) {
      setShouldStartTour(true);
    }
  }, [pathname, location.state]);

  const handleNavigate = (path, state) => {
    navigate(path, state);
  };

  const handleToggleSubMenu = (id) => {
    setActiveSubMenu(activeSubMenu === id ? null : id);
  };

  const handleClickTutorialMenu = () => {
    if (partnerType === 'shopify' || partnerType === 'cafe24') {
      handleNavigate(routes.bottom[0].path);
    } else {
      window.open('https://gentoo.gitbook.io/gentoo/self-hosted', '_blank');
    }
  };

  return (
    <>
      <div className={mainStyle.Main__Background}>
        {isLogin && (
          <div className={mainStyle.Main__Wrap}>
            <div className={mainStyle.Main__SideBar__Wrap}>
              <div className={mainStyle.Main__SideBar}>
                <div className={mainStyle.Main__SideBar__TopMenuBox}>
                  <div className={mainStyle.Main__SideBar__LogoBox}>
                    <img src='/img/main/main-logo.png' width={115} alt='main-logo' />
                  </div>
                  <div className='spacing-16' />
                  <div>
                    {routes.top.map(
                      (route, idx) =>
                        // accesslevel local test
                        route.accessLevel <= Number(userAccessLevel) &&
                        !route.exceptPartnerType.includes(partnerType) && (
                          <div className={mainStyle.Main__List} key={idx}>
                            <div className={unitStyle.Flex__HLeft}>
                              <input
                                className={mainStyle.Main__List__MenuInput}
                                id={`menu${route.id + 1}`}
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
                                htmlFor={`menu${route.id + 1}`}
                              >
                                <img src={route.imgSrc} width={18} alt='main-logo' />
                                <div className='spacing-16' />
                                <p className='h9 fc-gray-600'>{route.name}</p>
                                {route.child && (
                                  <>
                                    <div className='spacing-16' />
                                    <img
                                      src={
                                        activeSubMenu === route.id
                                          ? '/img/main/main-uparrow.png'
                                          : '/img/main/main-downarrow.png'
                                      }
                                      width={24}
                                      height={24}
                                      alt='main-arrow'
                                    />
                                  </>
                                )}
                              </label>
                            </div>
                            {route.child && activeSubMenu === route.id && (
                              <div className={mainStyle.Main__SubMenu}>
                                {route.child.map((subRoute, subIdx) => (
                                  <div className={mainStyle.Main__List} key={subIdx}>
                                    <div className={unitStyle.Flex__HLeft} key={subIdx}>
                                      <input
                                        className={mainStyle.Main__List__MenuInput}
                                        id={`submenu${subRoute.id}`}
                                        type='radio'
                                        name='submenu'
                                        onClick={() => handleNavigate(subRoute.path)}
                                        checked={
                                          subRoute.path.includes(pathname) && subRoute.mode === mode
                                        }
                                        onChange={() => {}}
                                      />
                                      <label
                                        className={`${mainStyle.Main__List__SubLabel__Content} pointer`}
                                        htmlFor={`submenu${subRoute.id}`}
                                      >
                                        <p className='h10 fc-gray-600'>{subRoute.name}</p>
                                      </label>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ),
                    )}
                  </div>
                  {/* Stepby Widget 임시 비활성화 */}
                  {/* <div className='spacing-16' />
                  {partnerType !== 'shopify' && (
                    <div
                      id='stepby-widget'
                      data-stepby-onboarding-id='3932ddca-355a-4479-96d3-115e31f9b3de'
                    />
                  )} */}
                  {/* Zendesk CTA */}
                </div>
                <div>
                  <TimerBanner
                    userAccessLevel={Number(userAccessLevel)}
                    initializeState={Number(initializeState)}
                  />
                  {/* <div className='spacing-16' />
                  <ZendeskController /> */}
                  <div className='spacing-24' />
                  <div className={mainStyle.Main__SideBar__BottomMenuBox}>
                    {/* 튜토리얼 */}
                    {partnerType !== 'shopifyTest' && (
                      <div
                        className={mainStyle.Main__List}
                        ref={tutorialMenuRef}
                        onMouseEnter={() => {
                          if (tutorialModalType === 'hover') {
                            setIsHoveringTutorialMenu(true);
                          }
                        }}
                        onMouseLeave={() => {
                          if (tutorialModalType === 'hover') {
                            setIsHoveringTutorialMenu(false);
                          }
                        }}
                      >
                        <div className={unitStyle.Flex__HLeft}>
                          <input
                            className={mainStyle.Main__List__MenuInput}
                            id={`menu${routes.bottom[0].id + 1}`}
                            type='radio'
                            name='menu'
                            onClick={handleClickTutorialMenu}
                            checked={pathname === routes.bottom[0].path}
                            onChange={() => {}}
                          />
                          <label
                            className={`${mainStyle.Main__List__MenuLabel} pointer`}
                            htmlFor={`menu${routes.bottom[0].id + 1}`}
                          >
                            <img src={routes.bottom[0].imgSrc} width={18} alt='' />
                            <div className='spacing-16' />
                            <p className='h9 fc-gray-600'>{routes.bottom[0].name}</p>
                            <div style={{ display: 'flex', flexGrow: 1 }} />
                            {tutorialProgressVisible && (
                              <ProgressCircle
                                percentage={tutorialStatus?.progress}
                                size={18}
                                strokeWidth={3}
                                color='#0CBD48'
                                backgroundColor='#C0C0C0'
                                textVisible={false}
                              />
                            )}
                          </label>
                        </div>
                        {tutorialProgressVisible &&
                          ReactDOM.createPortal(
                            <TutorialModal
                              position={modalPosition}
                              modalType={tutorialModalType}
                              setModalType={setTutorialModalType}
                              isVisible={isTutorialModalVisible}
                              setIsVisible={setIsTutorialModalVisible}
                              isHovering={isHoveringTutorialModal}
                              setIsHovering={setIsHoveringTutorialModal}
                              handleClickTutorialMenu={handleClickTutorialMenu}
                            />,
                            document.body,
                          )}
                      </div>
                    )}
                    {/* 실험실 */}
                    {/* {partnerType !== 'shopify' && partnerType !== 'shopifyTest' && (
                      <div className={mainStyle.Main__List}>
                        <div className={unitStyle.Flex__HLeft}>
                          <input
                            className={mainStyle.Main__List__MenuInput}
                            id={`menu${routes.bottom[2].id + 1}`}
                            type='radio'
                            name='menu'
                            onClick={() => {
                              handleNavigate(routes.bottom[2].path);
                            }}
                            checked={pathname === routes.bottom[2].path}
                            onChange={() => {}}
                          />
                          <label
                            className={`${mainStyle.Main__List__MenuLabel} pointer`}
                            htmlFor={`menu${routes.bottom[2].id + 1}`}
                          >
                            <img src={routes.bottom[2].imgSrc} width={18} alt='' />
                            <div className='spacing-16' />
                            <p className='h9 fc-gray-600'>{routes.bottom[2].name}</p>
                          </label>
                        </div>
                      </div>
                    )} */}
                    {/* zendesk */}
                    <div className={mainStyle.Main__List}>
                      <div className={unitStyle.Flex__HLeft}>
                        <input
                          className={mainStyle.Main__List__MenuInput}
                          id={`menu${routes.bottom[3].id + 1}`}
                          type='radio'
                          name='menu'
                          onClick={() => {
                            if (window.zE) {
                              window.zE('messenger', 'open');
                            }
                          }}
                          checked={pathname === routes.bottom[3].path}
                          onChange={() => {}}
                        />
                        <label
                          className={`${mainStyle.Main__List__MenuLabel} pointer`}
                          htmlFor={`menu${routes.bottom[3].id + 1}`}
                        >
                          <img src={routes.bottom[3].imgSrc} width={18} alt='' />
                          <div className='spacing-16' />
                          <p className='h9 fc-gray-600'>{routes.bottom[3].name}</p>
                        </label>
                      </div>
                    </div>
                    <div className={mainStyle.Main__List}>
                      <div className={unitStyle.Flex__HLeft}>
                        <input
                          className={mainStyle.Main__List__MenuInput}
                          id={`menu${routes.bottom[1].id + 1}`}
                          type='radio'
                          name='menu'
                          onClick={() => {
                            sessionStorage.setItem('previousPath', location.pathname);
                            handleNavigate(routes.bottom[1].path);
                          }}
                          checked={pathname === routes.bottom[1].path}
                          onChange={() => {}}
                        />
                        <label
                          className={`${mainStyle.Main__List__MenuLabel} pointer`}
                          htmlFor={`menu${routes.bottom[1].id + 1}`}
                        >
                          <img src={routes.bottom[1].imgSrc} width={18} alt='' />
                          <div className='spacing-16' />
                          <p className='h9 fc-gray-600'>{routes.bottom[1].name}</p>
                        </label>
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
                <Outlet
                  className={mainStyle.Main__Outlet}
                  context={{ mode, shouldStartTour, chatbotTrainStatus, updateChatbotTrainStatus }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Main;
