import style from '../styles/sideNav.module.scss';
import unitStyle from '../../../style/units.module.scss';
import { TimerBanner } from "../../../components/Units/TimerBanner";
import ProgressCircle from "../../../components/Units/ProgressCircle";
import TutorialModal from "../../../components/Tutorial/TutorialModal";
import { createPortal } from "react-dom";
import { MenuList } from "./MenuList";
import { runNavAction } from '../utils/navActionHandlers';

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
    activeSubMenu: string | null,
    setActiveSubMenu: (activeSubMenu: string | null) => void,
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
        activeSubMenu,
    } = props;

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
                                    <MenuList
                                        key={idx}
                                        item={item}
                                        onClick={handleNavigate}
                                        activeSubMenu={activeSubMenu}
                                        currentPage={currentPage}
                                        mode={mode}
                                        handleToggleSubMenu={handleToggleSubMenu}
                                    />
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
                        {bottomNavItems.map((item: any, idx: number) => 
                            idx !== 0 && (
                            <MenuList
                                key={idx}
                                item={item}
                                onClick={() => runNavAction(item, {
                                    navigate: handleNavigate,
                                    getCurrentPath: () => location.pathname,
                                    openZendesk: () => {
                                        if ((window as any).zE) {
                                            (window as any).zE('messenger', 'open');
                                        }
                                    },
                                    openTutorial: handleClickTutorialMenu,
                                })}
                                activeSubMenu={activeSubMenu}
                                currentPage={currentPage}
                                mode={mode}
                                handleToggleSubMenu={handleToggleSubMenu}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}