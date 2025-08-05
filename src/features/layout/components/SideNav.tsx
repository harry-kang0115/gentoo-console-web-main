import { useState } from "react";
import style from '../styles/sideNav.module.scss';
import unitStyle from '../../../style/units.module.scss';
import { TimerBanner } from "../../../components/Units/TimerBanner";
import ProgressCircle from "../../../components/Units/ProgressCircle";
import TutorialModal from "../../../components/Tutorial/TutorialModal";
import { createPortal } from "react-dom";

export const SideNav = (props: { 
    currentPage: string, 
    topNavItems: any[], 
    bottomNavItems: any[], 
    tutorialMenuRef: React.RefObject<HTMLDivElement | null>, 
    modalPosition: { bottom: number, left: number },
    userAccessLevel: number,
    partnerType: string,
    initializeState: boolean,
    mode: string,
    handleNavigate: (path: string) => void,
    handleToggleSubMenu: (parentId: string) => void,
    handleClickTutorialMenu: () => void,
    isHoveringTutorialMenu: boolean,
    setIsHoveringTutorialMenu: (isHovering: boolean) => void,
    isHoveringTutorialModal: boolean,
    setIsHoveringTutorialModal: (isHovering: boolean) => void,
    tutorialModalType: string,
    setTutorialModalType: (tutorialModalType: string) => void,
    isTutorialModalVisible: boolean,
    setIsTutorialModalVisible: (isTutorialModalVisible: boolean) => void,
    tutorialProgressVisible: boolean,
    tutorialStatus: any,
    windowWidth: number,
}) => {
    const { 
        currentPage, 
        topNavItems, 
        bottomNavItems, 
        tutorialMenuRef, 
        modalPosition, 
        userAccessLevel, 
        partnerType, 
        initializeState,
        mode,
        handleNavigate, 
        handleToggleSubMenu, 
        handleClickTutorialMenu, 
        isHoveringTutorialMenu, 
        setIsHoveringTutorialMenu, 
        isHoveringTutorialModal,
        setIsHoveringTutorialModal,
        tutorialModalType,
        setTutorialModalType,
        isTutorialModalVisible,
        setIsTutorialModalVisible,
        tutorialProgressVisible,
        tutorialStatus,
        windowWidth,
    } = props;

    const [activeSubMenu, setActiveSubMenu] = useState('home');

    return (
        <div className={style.SideNav__Wrap}>
            <div className={style.SideNav__SideBar}>
                <div className={style.SideNav__SideBar__TopMenuBox}>
                    <div className={style.SideNav__SideBar__LogoBox}>
                        <img src='/img/main/main-logo.png' width={115} alt='main-logo' />
                    </div>
                    <div className='spacing-16' />
                    <div>
                        {topNavItems.map(
                            (item: any, idx: number) =>
                                // accesslevel local test
                                item.accessLevel <= Number(userAccessLevel) &&
                                !item.exceptPartnerType.includes(partnerType || '') && (
                                    <div className={style.SideNav__List} key={idx}>
                                        <div className={unitStyle.Flex__HLeft}>
                                            <input
                                                className={style.SideNav__List__MenuInput}
                                                id={item.id}
                                                type='radio'
                                                name='menu'
                                                onClick={() => {
                                                    handleNavigate(item.path);
                                                    if (item.child) {
                                                        handleToggleSubMenu(item.parentId);
                                                    }
                                                }}
                                                checked={!item.child && currentPage === item.path}
                                                onChange={() => { }}
                                            />
                                            <label
                                                className={`${style.SideNav__List__MenuLabel} pointer`}
                                                htmlFor={item.id}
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
                                                {item.child.map((subRoute: any, subIdx: number) => (
                                                    <div className={style.SideNav__List} key={subIdx}>
                                                        <div className={unitStyle.Flex__HLeft} key={subIdx}>
                                                            <input
                                                                className={style.SideNav__List__MenuInput}
                                                                id={subRoute.id}
                                                                type='radio'
                                                                name='submenu'
                                                                onClick={() => handleNavigate(subRoute.path)}
                                                                checked={
                                                                    subRoute.path.includes(currentPage) && subRoute.mode === mode
                                                                }
                                                                onChange={() => { }}
                                                            />
                                                            <label
                                                                className={`${style.SideNav__List__SubLabel__Content} pointer`}
                                                                htmlFor={subRoute.id}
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
                                        id={bottomNavItems[0].id}
                                        type='radio'
                                        name='menu'
                                        onClick={handleClickTutorialMenu}
                                        checked={currentPage === bottomNavItems[0].path}
                                        onChange={() => { }}
                                    />
                                    <label
                                        className={`${style.SideNav__List__MenuLabel} pointer`}
                                        htmlFor={bottomNavItems[0].id}
                                    >
                                        <img src={bottomNavItems[0].imgSrc} width={18} alt='' />
                                        <div className='spacing-16' />
                                        <p className='h9 fc-gray-600'>{bottomNavItems[0].name}</p>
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
                                    id={bottomNavItems[1].id}
                                    type='radio'
                                    name='menu'
                                    onClick={() => {
                                        if ((window as any).zE) {
                                            (window as any).zE('messenger', 'open');
                                        }
                                    }}
                                    checked={currentPage === bottomNavItems[1].path}
                                    onChange={() => { }}
                                />
                                <label
                                    className={`${style.SideNav__List__MenuLabel} pointer`}
                                    htmlFor={bottomNavItems[1].id}
                                >
                                    <img src={bottomNavItems[1].imgSrc} width={18} alt='' />
                                    <div className='spacing-16' />
                                    <p className='h9 fc-gray-600'>{bottomNavItems[1].name}</p>
                                </label>
                            </div>
                        </div>
                        <div className={style.SideNav__List}>
                            <div className={unitStyle.Flex__HLeft}>
                                <input
                                    className={style.SideNav__List__MenuInput}
                                    id={bottomNavItems[2].id}
                                    type='radio'
                                    name='menu'
                                    onClick={() => {
                                        sessionStorage.setItem('previousPath', location.pathname);
                                        handleNavigate(bottomNavItems[2].path);
                                    }}
                                    checked={currentPage === bottomNavItems[2].path}
                                    onChange={() => { }}
                                />
                                <label
                                    className={`${style.SideNav__List__MenuLabel} pointer`}
                                    htmlFor={bottomNavItems[2].id}
                                >
                                    <img src={bottomNavItems[2].imgSrc} width={18} alt='' />
                                    <div className='spacing-16' />
                                    <p className='h9 fc-gray-600'>{bottomNavItems[2].name}</p>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}