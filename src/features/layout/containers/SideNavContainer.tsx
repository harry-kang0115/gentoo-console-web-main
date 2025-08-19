import { useEffect, useRef, useState } from "react";
import { SideNav } from "../components/SideNav";
import { splitNavLayout } from "../utils/processNavItems";
import { TUTORIAL_PARTNER_TYPES } from "@/features/tutorial/constants/tutorialConfig";
import { usePartnerStore } from "@shared/store/partnerStore";
import { useAuthStore } from "@shared/store/authStore";
import { usePostHogTracking } from "@/hooks/usePostHogTracking";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { getTutorialStatus } from "@/features/tutorial/apis/api";
import { useTutorialStatusQuery } from "@/features/tutorial/queries/tutorialQueries";
import { storeInitData } from "@/apis/services/init";
import { postAdminRedirect } from "@/apis/api/auth/api";
import { useTourStore, useTutorialModalUIStore } from "@/features/tutorial/stores/tutorialStore";
import { fetchChatbotInfo } from "@/apis/services/create/api";
import { fetchTrainCategoryName, fetchTrainType } from "@/features/tutorial/apis/api";
import { useTrainingStore } from "@/features/tutorial/stores/trainingStore";

export const SideNavContainer = (props: { 
        currentPage: string, 
        tutorialMenuRef: React.RefObject<HTMLDivElement | null>, 
        modalPosition: { bottom: number, left: number }, 
        shouldFetchTutorial: boolean, 
        tutorialStatus: any, 
        setTutorialModalType: (tutorialModalType: string) => void, 
        isTutorialModalVisible: boolean,
        setIsTutorialModalVisible: (isTutorialModalVisible: boolean) => void,
        tutorialModalType: string,
        tutorialProgressVisible: boolean,
        setTutorialProgressVisible: (tutorialProgressVisible: boolean) => void,
        isHoveringTutorialMenu: boolean,
        setIsHoveringTutorialMenu: (isHoveringTutorialMenu: boolean) => void,
        isHoveringTutorialModal: boolean,
        setIsHoveringTutorialModal: (isHoveringTutorialModal: boolean) => void,
    }) => {
    const { 
        currentPage, 
        tutorialMenuRef, 
        modalPosition, 
        shouldFetchTutorial, 
        tutorialStatus, 
        setTutorialModalType, 
        isTutorialModalVisible,
        setIsTutorialModalVisible,
        tutorialModalType,
        tutorialProgressVisible,
        setTutorialProgressVisible,
        isHoveringTutorialMenu,
        setIsHoveringTutorialMenu,
        isHoveringTutorialModal,
        setIsHoveringTutorialModal,
    } = props;
    const { partnerType, partnerId, accessLevel, initializeState } = usePartnerStore();
    const { setShouldStartTour } = useTourStore();
    const { setChatbotTrainStatus } = useTrainingStore();
    const { topNavItems, bottomNavItems } = splitNavLayout();
    const { setIsLogin } = useAuthStore();
    const { identifyUser } = usePostHogTracking();
    const queryClient = useQueryClient();
    const location = useLocation();
    const navigate = useNavigate();
    const queryString = window.location.search;
    const [searchParams] = useSearchParams(queryString);
    const mode = searchParams.get('mode') || 'agent';
    const [adminRedirect] = useState(searchParams.get('adminRedirect'));
    const [activeSubMenu, setActiveSubMenu] = useState<string | null>('home');

    const parseCategoryName = (categoryName: string) => {
        if (Array.isArray(categoryName)) {
            return categoryName[0];
        }
        if (typeof categoryName === 'string' && categoryName.startsWith('[')) {
            return JSON.parse(categoryName)[0];
        }
        return categoryName;
    };

    const fetchTrainStatus = async () => {
        try {
            const chatbotId = sessionStorage.getItem('cbid');
            const res = await fetchChatbotInfo(partnerId, chatbotId);

            if (!res?.dataId) {
                setChatbotTrainStatus({ status: 'NONE', categoryName: '' });
                return;
            }

            const [trainType, trainCategory] = await Promise.all([
                fetchTrainType(res.dataId),
                fetchTrainCategoryName(res.dataId),
            ]);

            if (!trainType) return;

            const categoryName = trainCategory ? parseCategoryName(trainCategory.categoryName) : '';
            setChatbotTrainStatus({ status: trainType, categoryName });
        } catch (error) {
            console.error('Error fetching train status:', error);
        }
    };

    useEffect(() => {
        fetchTrainStatus();
    }, [partnerId]);

    useEffect(() => {
        if (adminRedirect) {
            sessionStorage.setItem('isInternalUser', 'true');
            postAdminRedirect(adminRedirect)
                .then((res: any) => {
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
                            .then((res: any) => {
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
                .catch((error: any) => alert(error));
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
                currentPage.includes('tutorial')
            ) {
                setIsTutorialModalVisible(false);
                setTutorialModalType('hover');
            }
        }
    }, [tutorialModalType, isTutorialModalVisible, currentPage, shouldFetchTutorial]);

    useEffect(() => {
        if (currentPage !== '/home') {
            setShouldStartTour(false);
        }

        if (currentPage === '/home' && location.state?.fromTutorial) {
            setShouldStartTour(true);
        }
    }, [currentPage, location.state]);

    const handleNavigate = (path: string) => {
        navigate(path);
    };

    const handleToggleSubMenu = (parentId: string) => {
        console.log('[DEBUG] parentId', activeSubMenu, parentId);
        setActiveSubMenu(activeSubMenu === parentId ? null : parentId);
    };

    const handleClickTutorialMenu = () => {
        if (TUTORIAL_PARTNER_TYPES.includes(partnerType || '')) {
            handleNavigate(bottomNavItems[0].path);
        } else {
            window.open('https://gentoo.gitbook.io/gentoo/self-hosted', '_blank');
        }
    };

    return (
        <SideNav
            currentPage={currentPage}
            topNavItems={topNavItems}
            bottomNavItems={bottomNavItems}
            tutorialMenuRef={tutorialMenuRef}
            modalPosition={modalPosition}
            userAccessLevel={accessLevel}
            partnerType={partnerType}
            initializeState={initializeState}
            mode={mode}
            handleNavigate={handleNavigate}
            handleToggleSubMenu={handleToggleSubMenu}
            handleClickTutorialMenu={handleClickTutorialMenu}
            isHoveringTutorialMenu={isHoveringTutorialMenu}
            setIsHoveringTutorialMenu={setIsHoveringTutorialMenu}
            isHoveringTutorialModal={isHoveringTutorialModal}
            setIsHoveringTutorialModal={setIsHoveringTutorialModal}
            tutorialModalType={tutorialModalType}
            setTutorialModalType={setTutorialModalType}
            isTutorialModalVisible={isTutorialModalVisible}
            setIsTutorialModalVisible={setIsTutorialModalVisible}
            tutorialProgressVisible={tutorialProgressVisible}
            tutorialStatus={tutorialStatus}
            activeSubMenu={activeSubMenu}
            setActiveSubMenu={setActiveSubMenu}
        />
    );
};