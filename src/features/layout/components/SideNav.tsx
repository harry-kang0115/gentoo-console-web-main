import { useRef, useState, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { NAV_ITEMS } from "../constants/navItems";
import style from '../styles/sideNav.module.scss';
import unitStyle from '../../../style/units.module.scss';
import { TimerBanner } from "../../../components/Units/TimerBanner";
import ProgressCircle from "../../../components/Units/ProgressCircle";
import TutorialModal from "../../../components/Tutorial/TutorialModal";
import { createPortal } from "react-dom";
import { TUTORIAL_PARTNER_TYPES } from "../../../components/Tutorial/constants/tutorialConfig";
import { useTutorialStatusQuery } from "../../../apis/services/queries/tutorialQueries";
import { getTutorialStatus } from "../../../apis/api/tutorial/api";
import { postAdminRedirect } from "../../../apis/api/auth/api";
import { storeInitData } from "../../../apis/services/init";
import { usePostHogTracking } from "../../../hooks/usePostHogTracking";
import { useQueryClient } from "@tanstack/react-query";
import { usePartnerStore } from "@shared/store/partnerStore";

export const SideNav = () => {
    const { identifyUser } = usePostHogTracking();
    const queryClient = useQueryClient();
    const { partnerInfo } = usePartnerStore();
    const userAccessLevel = usePartnerStore.getState().accessLevel;
    const partnerType = usePartnerStore.getState().partnerType;
    const partnerId = usePartnerStore.getState().partnerId;
    const initializeState = usePartnerStore.getState().initializeState;
    console.log('[DEBUG] SideNav partnerId: ', partnerId, 'partnerType: ', partnerType, 'userAccessLevel: ', userAccessLevel, 'initializeState: ', initializeState, 'partnerInfo: ', partnerInfo);
    const location = useLocation();
    const pathname = window.location.pathname;
    const navigate = useNavigate();
    const queryString = window.location.search;
    const [searchParams, setSearchParams] = useSearchParams(queryString);
    const mode = searchParams.get('mode') || 'agent';
    const [adminRedirect, setAdminRedirect] = useState(searchParams.get('adminRedirect'));
    const [isLogin, setIsLogin] = useState(false);
    const [activeSubMenu, setActiveSubMenu] = useState(0);
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);

    // tutorial variables
    const tutorialMenuRef = useRef(null);
    const [modalPosition, setModalPosition] = useState({ bottom: 0, left: 0 });
    const [isTutorialModalVisible, setIsTutorialModalVisible] = useState(false);
    const [tutorialModalType, setTutorialModalType] = useState('hover');
    const [tutorialProgressVisible, setTutorialProgressVisible] = useState(false);
    const [isHoveringTutorialMenu, setIsHoveringTutorialMenu] = useState(false);
    const [isHoveringTutorialModal, setIsHoveringTutorialModal] = useState(false);
    const [shouldStartTour, setShouldStartTour] = useState(false);

    // Use TanStack Query for tutorial status
    const shouldFetchTutorial = TUTORIAL_PARTNER_TYPES.includes(partnerType || '') && !!partnerId;
    const { data: tutorialStatus } = useTutorialStatusQuery(
        partnerId,
        shouldFetchTutorial,
        tutorialModalType,
        setTutorialModalType,
        setIsTutorialModalVisible,
        pathname,
    );

    // Calculate modal position
    const calculateModalPosition = () => {
        if (tutorialMenuRef.current && TUTORIAL_PARTNER_TYPES.includes(partnerType || '')) {
            const rect = (tutorialMenuRef.current as HTMLElement).getBoundingClientRect();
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
        if (isLogin && TUTORIAL_PARTNER_TYPES.includes(partnerType || '')) {
            const timeoutId = setTimeout(() => {
                requestAnimationFrame(() => {
                    calculateModalPosition();
                });
            }, 0);

            return () => clearTimeout(timeoutId);
        }
    }, [isLogin, tutorialStatus]);

    useEffect(() => {
        const handleResize = () => {
            setWindowWidth(window.innerWidth);
            if (TUTORIAL_PARTNER_TYPES.includes(partnerType || '')) {
                calculateModalPosition();
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [partnerType]);

    useEffect(() => {
        if (adminRedirect) {
            sessionStorage.setItem('isInternalUser', 'true');
            postAdminRedirect(adminRedirect)
                .then((res) => {
                    storeInitData(res);
                    setIsLogin(true);
                    identifyUser(res.email);

                    if (TUTORIAL_PARTNER_TYPES.includes(res.partnerType)) {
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
                                    (stepsArray.filter((step: any) => step.status === 'completed').length /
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
            // navigate('/login');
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

    const handleNavigate = (path: string) => {
        navigate(path);
    };

    const handleToggleSubMenu = (id: number) => {
        setActiveSubMenu(activeSubMenu === id ? 0 : id);
    };

    const handleClickTutorialMenu = () => {
        if (TUTORIAL_PARTNER_TYPES.includes(partnerType || '')) {
            handleNavigate(NAV_ITEMS.bottom[0].path);
        } else {
            window.open('https://gentoo.gitbook.io/gentoo/self-hosted', '_blank');
        }
    };


    return (
        <div className={style.SideNav__Wrap}>
            <div className={style.SideNav__SideBar}>
                <div className={style.SideNav__SideBar__TopMenuBox}>
                    <div className={style.SideNav__SideBar__LogoBox}>
                        <img src='/img/main/main-logo.png' width={115} alt='main-logo' />
                    </div>
                    <div className='spacing-16' />
                    <div>
                        {NAV_ITEMS.top.map(
                            (item, idx) =>
                                // accesslevel local test
                                item.accessLevel <= Number(userAccessLevel) &&
                                !item.exceptPartnerType.includes(partnerType || '') && (
                                    <div className={style.SideNav__List} key={idx}>
                                        <div className={unitStyle.Flex__HLeft}>
                                            <input
                                                className={style.SideNav__List__MenuInput}
                                                id={`menu${item.id + 1}`}
                                                type='radio'
                                                name='menu'
                                                onClick={() => {
                                                    handleNavigate(item.path);
                                                    if (item.child) {
                                                        handleToggleSubMenu(item.id);
                                                    }
                                                }}
                                                checked={!item.child && pathname === item.path}
                                                onChange={() => { }}
                                            />
                                            <label
                                                className={`${style.SideNav__List__MenuLabel} pointer`}
                                                htmlFor={`menu${item.id + 1}`}
                                            >
                                                <img src={item.imgSrc} width={18} alt='main-logo' />
                                                <div className='spacing-16' />
                                                <p className='h9 fc-gray-600'>{item.name}</p>
                                                {item.child && (
                                                    <>
                                                        <div className='spacing-16' />
                                                        <img
                                                            src={
                                                                activeSubMenu === item.id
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
                                        {item.child && activeSubMenu === item.id && (
                                            <div className={style.SideNav__SubMenu}>
                                                {item.child.map((subRoute, subIdx) => (
                                                    <div className={style.SideNav__List} key={subIdx}>
                                                        <div className={unitStyle.Flex__HLeft} key={subIdx}>
                                                            <input
                                                                className={style.SideNav__List__MenuInput}
                                                                id={`submenu${subRoute.id}`}
                                                                type='radio'
                                                                name='submenu'
                                                                onClick={() => handleNavigate(subRoute.path)}
                                                                checked={
                                                                    subRoute.path.includes(pathname) && subRoute.mode === mode
                                                                }
                                                                onChange={() => { }}
                                                            />
                                                            <label
                                                                className={`${style.SideNav__List__SubLabel__Content} pointer`}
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
                </div>
                <div>
                    <TimerBanner
                        userAccessLevel={Number(userAccessLevel)}
                        initializeState={Number(initializeState)}
                    />
                    <div className='spacing-24' />
                    <div className={style.SideNav__SideBar__BottomMenuBox}>
                        {/* 튜토리얼 */}
                        {partnerType !== 'shopifyTest' && (
                            <div
                                className={style.SideNav__List}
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
                                        className={style.SideNav__List__MenuInput}
                                        id={`menu${NAV_ITEMS.bottom[0].id + 1}`}
                                        type='radio'
                                        name='menu'
                                        onClick={handleClickTutorialMenu}
                                        checked={pathname === NAV_ITEMS.bottom[0].path}
                                        onChange={() => { }}
                                    />
                                    <label
                                        className={`${style.SideNav__List__MenuLabel} pointer`}
                                        htmlFor={`menu${NAV_ITEMS.bottom[0].id + 1}`}
                                    >
                                        <img src={NAV_ITEMS.bottom[0].imgSrc} width={18} alt='' />
                                        <div className='spacing-16' />
                                        <p className='h9 fc-gray-600'>{NAV_ITEMS.bottom[0].name}</p>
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
                                    createPortal(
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
                        {/* zendesk */}
                        <div className={style.SideNav__List}>
                            <div className={unitStyle.Flex__HLeft}>
                                <input
                                    className={style.SideNav__List__MenuInput}
                                    id={`menu${NAV_ITEMS.bottom[3].id + 1}`}
                                    type='radio'
                                    name='menu'
                                    onClick={() => {
                                        if ((window as any).zE) {
                                            (window as any).zE('messenger', 'open');
                                        }
                                    }}
                                    checked={pathname === NAV_ITEMS.bottom[3].path}
                                    onChange={() => { }}
                                />
                                <label
                                    className={`${style.SideNav__List__MenuLabel} pointer`}
                                    htmlFor={`menu${NAV_ITEMS.bottom[3].id + 1}`}
                                >
                                    <img src={NAV_ITEMS.bottom[3].imgSrc} width={18} alt='' />
                                    <div className='spacing-16' />
                                    <p className='h9 fc-gray-600'>{NAV_ITEMS.bottom[3].name}</p>
                                </label>
                            </div>
                        </div>
                        <div className={style.SideNav__List}>
                            <div className={unitStyle.Flex__HLeft}>
                                <input
                                    className={style.SideNav__List__MenuInput}
                                    id={`menu${NAV_ITEMS.bottom[1].id + 1}`}
                                    type='radio'
                                    name='menu'
                                    onClick={() => {
                                        sessionStorage.setItem('previousPath', location.pathname);
                                        handleNavigate(NAV_ITEMS.bottom[1].path);
                                    }}
                                    checked={pathname === NAV_ITEMS.bottom[1].path}
                                    onChange={() => { }}
                                />
                                <label
                                    className={`${style.SideNav__List__MenuLabel} pointer`}
                                    htmlFor={`menu${NAV_ITEMS.bottom[1].id + 1}`}
                                >
                                    <img src={NAV_ITEMS.bottom[1].imgSrc} width={18} alt='' />
                                    <div className='spacing-16' />
                                    <p className='h9 fc-gray-600'>{NAV_ITEMS.bottom[1].name}</p>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}