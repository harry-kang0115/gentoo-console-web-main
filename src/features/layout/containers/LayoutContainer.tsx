import { Outlet, useSearchParams, useLocation } from "react-router-dom";
import { SideNavContainer } from "./SideNavContainer";
import { TopNavBarContainer } from "./TopNavBarContainer";
import style from "../styles/layout.module.scss";
import ScrollToTop from "@/components/Units/ScrollToTop";
import { usePartnerStore } from "@shared/store/partnerStore";
import { useLayoutStore } from "../stores/layoutStore";
import { useEffect, useState } from "react";

export const LayoutContainer = () => {
    const location = useLocation();
    const { setCurrentPage, currentPage } = useLayoutStore();
    const { partnerType } = usePartnerStore();
    const [shouldStartTour, setShouldStartTour] = useState(false);
    const queryString = window.location.search;
    const [searchParams, setSearchParams] = useSearchParams(queryString);
    const mode = searchParams.get('mode') || 'agent';
    const [chatbotTrainStatus, setChatbotTrainStatus] = useState({
        status: '',
        categoryName: '',
    });
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);

    const updateChatbotTrainStatus = (status: string, categoryName: string) => {
        setChatbotTrainStatus({
            status,
            categoryName,
        });
    };

    useEffect(() => {
        // Force set the current page on initial render
        if (currentPage !== location.pathname) {
            console.log('[DEBUG] location.pathname @ LayoutContainer', location.pathname);
            setCurrentPage(location.pathname);
        }
    }, [location.pathname]);

    useEffect(() => {
        const handleResize = () => {
          setWindowWidth(window.innerWidth);
        };
    
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [partnerType]);

    return (
        <>
            <div className={style.Layout__Background}>
                <div className={style.Layout__Wrap}>
                    <SideNavContainer currentPage={currentPage} />
                    <div className={style.Layout__Container}>
                        <TopNavBarContainer currentPage={currentPage} />
                        <div className={style.Layout__OutletWrap} id='outlet-wrap'>
                            <ScrollToTop containerId='outlet-wrap' />
                            <div className={style.Layout__Outlet}>
                                <Outlet context={{ mode, shouldStartTour, chatbotTrainStatus, updateChatbotTrainStatus, windowWidth }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};