import { Outlet, useSearchParams, useLocation, useNavigate } from "react-router-dom";
import { SideNavContainer } from "./SideNavContainer";
import { TopNavBarContainer } from "./TopNavBarContainer";
import style from "../styles/layout.module.scss";
import ScrollToTop from "@/components/Units/ScrollToTop";
import { usePartnerStore } from "@shared/store/partnerStore";
import { useLayoutStore } from "../stores/layoutStore";
import { useEffect, useRef, useState } from "react";
import { useTrainingStore } from "@/features/tutorial/stores/trainingStore";
import { getTutorialStatus } from "@/features/tutorial/apis/api";
import { postAdminRedirect } from "@/apis/api/auth/api";
import { storeInitData } from "@/apis/services/init";
import { TUTORIAL_PARTNER_TYPES } from "@/features/tutorial/constants/tutorialConfig";
import { usePostHogTracking } from "@/hooks/usePostHogTracking";
import { useQueryClient } from "@tanstack/react-query";
import { useTutorialModalUIStore, useTutorialStore } from "@/features/tutorial/stores/tutorialStore";
import { useTutorialStatusQuery } from "@/features/tutorial/queries/tutorialQueries";
import { useAuthStore } from "@shared/store/authStore";
import { mapPartnerInfoToStore } from "@/shared/utils/mapPartnerInfoToStore";

export const LayoutContainer = () => {
    const location = useLocation();
    const { setCurrentPage, currentPage } = useLayoutStore();
    const { partnerId, partnerType } = usePartnerStore();
    const { chatbotTrainStatus } = useTrainingStore();
    const { tutorialModalType, setTutorialModalType, isTutorialModalVisible, setIsTutorialModalVisible, modalPosition, setModalPosition, tutorialProgressVisible, setTutorialProgressVisible, isHoveringTutorialMenu, setIsHoveringTutorialMenu, isHoveringTutorialModal, setIsHoveringTutorialModal } = useTutorialModalUIStore();
    const queryString = window.location.search;
    const [searchParams] = useSearchParams(queryString);
    const adminRedirect = searchParams.get('adminRedirect');
    const mode = searchParams.get('mode') || 'agent';
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);
    const { identifyUser } = usePostHogTracking();
    const { isLogin, setIsLogin } = useAuthStore();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const shouldFetchTutorial = TUTORIAL_PARTNER_TYPES.includes(partnerType) && !!partnerId;
    const pathname = location.pathname;
    const { data: tutorialStatus } = useTutorialStatusQuery(
        partnerId,
        shouldFetchTutorial,
        tutorialModalType,
        setTutorialModalType,
        setIsTutorialModalVisible,
        pathname,
    );
    const tutorialMenuRef = useRef<HTMLDivElement | null>(null);

      // Calculate modal position
    const calculateModalPosition = () => {
        if (tutorialMenuRef.current && TUTORIAL_PARTNER_TYPES.includes(partnerType)) {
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
        //console.log('useEffect @ LayoutContainer location.pathname', location.pathname);
        // Force set the current page on initial render
        if (currentPage !== location.pathname) {
            setCurrentPage(location.pathname);
        }
    }, [location.pathname]);

    useEffect(() => {
        //console.log('useEffect @ LayoutContainer isLogin', isLogin);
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
        //console.log('useEffect @ LayoutContainer sessionStorage.getItem("isInternalUser")', sessionStorage.getItem('isInternalUser'));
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
        //console.log('useEffect @ LayoutContainer window.innerWidth', window.innerWidth);
        const handleResize = () => {
          setWindowWidth(window.innerWidth);
        };
    
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [partnerType]);

    useEffect(() => {
        //console.log('useEffect @ LayoutContainer adminRedirect', adminRedirect, partnerId, partnerType);
        if (adminRedirect) {
          localStorage.setItem('isInternalUser', 'true');
          //console.log('adminRedirect @ LayoutContainer', adminRedirect, partnerId, partnerType);
          postAdminRedirect(adminRedirect)
            .then((res) => {
              storeInitData(res);
              mapPartnerInfoToStore(res);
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
            .catch((error) => console.log('error @ LayoutContainer', error));
        } else if (partnerId) {
          //console.log('partnerId @ LayoutContainer else if', partnerId);
          setIsLogin(true);
          const userEmail = sessionStorage.getItem('email');
          identifyUser(userEmail);
        } else {
            //console.log('partnerId @ LayoutContainer else', partnerId);
        //   navigate('/login');
          identifyUser(null);
        }
      }, []);

    return (
        <>
            <div className={style.Layout__Background}>
                <div className={style.Layout__Wrap}>
                    <SideNavContainer 
                        currentPage={currentPage}
                        modalPosition={modalPosition}
                        tutorialMenuRef={tutorialMenuRef}
                        shouldFetchTutorial={shouldFetchTutorial}
                        tutorialStatus={tutorialStatus}
                        setTutorialModalType={setTutorialModalType}
                        isTutorialModalVisible={isTutorialModalVisible}
                        setIsTutorialModalVisible={setIsTutorialModalVisible}
                        tutorialModalType={tutorialModalType}
                        tutorialProgressVisible={tutorialProgressVisible}
                        setTutorialProgressVisible={setTutorialProgressVisible}
                        isHoveringTutorialMenu={isHoveringTutorialMenu}
                        setIsHoveringTutorialMenu={setIsHoveringTutorialMenu}
                        isHoveringTutorialModal={isHoveringTutorialModal}
                        setIsHoveringTutorialModal={setIsHoveringTutorialModal}
                    />
                    <div className={style.Layout__Container}>
                        <TopNavBarContainer currentPage={currentPage} />
                        <div className={style.Layout__OutletWrap} id='outlet-wrap'>
                            <ScrollToTop containerId='outlet-wrap' />
                            <div className={style.Layout__Outlet}>
                                <Outlet context={{ mode, windowWidth, chatbotTrainStatus }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};