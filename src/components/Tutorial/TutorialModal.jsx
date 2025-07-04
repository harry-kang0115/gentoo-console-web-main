import { useState, useEffect, useRef } from 'react';
import style from '../../style/tutorial.module.css';
import ProgressCircle from '../Units/ProgressCircle';
import { useTutorialData, useUpdateTutorialStatusMutation, useUpdateTutorialStepUpdateMutation } from '../../apis/services/queries/tutorialQueries';
import { tutorialDataShopify, tutorialDataCafe24 } from '../../data/tutorialData';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const TutorialModal = (props) => {
    const { modalType = 'fixed', isVisible, setIsVisible, position, isHovering, setIsHovering, setModalType, handleClickTutorialMenu = null } = props;
    const partnerType = sessionStorage.getItem('ptt');
    const partnerId = sessionStorage.getItem('ptid');
    const shopUrl = sessionStorage.getItem('shopUrl');
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [completedStepIds, setCompletedStepIds] = useState([]);
    const [progressBarStatus, setProgressBarStatus] = useState();
    const [pointerCursor, setPointerCursor] = useState('default');

    const { tutorialStatus, trainingStatus, shopifyTheme, isLoading, isError } = useTutorialData(partnerId, partnerType);
    const updateTutorialStatusMutation = useUpdateTutorialStatusMutation();
    const updateTutorialStepUpdateMutation = useUpdateTutorialStepUpdateMutation();

    useEffect(() => {
        if (tutorialStatus) {
          setCompletedStepIds(tutorialStatus.steps.filter(step => step.status === 'completed').map(step => step.stepSeq));
        }
    }, [tutorialStatus]);
    
    useEffect(() => {
        if (trainingStatus) {
          setProgressBarStatus(trainingStatus.data.currentStep);
        }
    }, [trainingStatus]);

    if (isLoading || isError) {
        return null;
    }

    const handleStepClick = (stepId) => {
        if (!completedStepIds.includes(1) && stepId !== 1) {
            return;     // disabled steps
        }
        setIsVisible(false);
        if (modalType === 'fixed') {
            if (tutorialStatus.stepUpdate) {
                updateTutorialStepUpdateMutation.mutate({ partnerId, value: false });
            }
        }
        if (partnerType === 'shopify') {
            if (completedStepIds.includes(stepId)) {
                navigate('/home/tutorial');
            } else {
                const clickedStepData = tutorialDataShopify[stepId - 1];
                if (clickedStepData && clickedStepData.exploreCtaRoute) {
                    let route = clickedStepData.exploreCtaRoute.replace(':partnerId', partnerId);
                    route = route.replace(':shopName', shopifyTheme?.shopify_mall_id);
                    route = route.replace(':themeId', shopifyTheme?.themeId);
                    if (stepId === 4) {
                        window.open(route, '_blank');
                        if (completedStepIds.includes(1) && tutorialStatus?.steps[3].status === 'notStarted') {
                            updateTutorialStatusMutation.mutate({ 
                                partnerId, 
                                stepTitle: clickedStepData.shortTitle, 
                                stepSeq: stepId, 
                                binaryStatus: clickedStepData.binaryStatus, 
                                statusValue: "completed", 
                                required: clickedStepData.required 
                            });
                        }
                    } else {
                        navigate(route);
                    }
                }
            }
        } else if (partnerType === 'cafe24') {
            if (completedStepIds.includes(stepId)) {
                navigate('/home/tutorial');
            } else if (stepId === 4) {
                window.open(shopUrl, '_blank');
                const clickedStepData = tutorialDataCafe24[stepId - 1];
                if (completedStepIds.includes(1) && tutorialStatus?.steps[3].status === 'notStarted') {
                    updateTutorialStatusMutation.mutate({ 
                        partnerId, 
                        stepTitle: clickedStepData.shortTitle, 
                        stepSeq: stepId, 
                        binaryStatus: clickedStepData.binaryStatus, 
                        statusValue: "completed", 
                        required: clickedStepData.required 
                    });
                }
            } else {
                const clickedStepData = tutorialDataCafe24[stepId - 1];
                if (clickedStepData && clickedStepData.exploreCtaRoute) {
                    let route = clickedStepData.exploreCtaRoute.replace(':partnerId', partnerId);
                    navigate(route);
                }
            }
        }
    }

    return (
        <div 
            className={style.Modal__Bubble} 
            style={{
                '--bottom': position.bottom,
                '--left': position.left,
                opacity: isVisible ? 1 : 0,
                visibility: isVisible ? 'visible' : 'hidden',
                transition: 'opacity 0.2s ease-in-out, visibility 0.2s ease-in-out',
                pointerEvents: isVisible ? 'auto' : 'none',
                cursor: pointerCursor
            }}
        >
            <div 
                className={style.Modal__Bubble__WrapWithBridge}
                onMouseEnter={() => {
                    if (modalType === 'hover') {
                        setIsHovering(true);
                    }
                }}
                onMouseLeave={() => {
                    if (modalType === 'hover') {
                        setIsHovering(false);
                    }
                }}
                onMouseMove={(e) => {
                    const viewHeight = window.innerHeight;
                    if ((viewHeight - e.clientY < position.bottom + 76) && (e.clientX < position.left + 92)) {
                        setPointerCursor('pointer');
                    } else {
                        setPointerCursor('default');
                    }
                }}
                onClick={(e) => {
                    const viewHeight = window.innerHeight;
                    if ((viewHeight - e.clientY < position.bottom + 76) && (e.clientX < position.left + 92)) {
                        if (handleClickTutorialMenu) {
                            handleClickTutorialMenu();
                        } 
                    }
                }}
            >
            <div className={style.Modal__Bubble__Tail} >
                <div className={style.Modal__Bubble__Tail__Arrow} />
            </div>
            <div className={style.Modal__Bubble__Container}>
                <div className={style.Modal__Step}>
                    <ProgressCircle 
                        percentage={tutorialStatus?.progress} 
                        size={40} 
                        strokeWidth={6} 
                        color="#0CBD48" 
                        textVisible={true}
                        textSize='small'
                    />
                    <div className='spacing-12'/>
                    <div className={style.Modal__Step__Texts}>
                        <p className='h6 fc-gray-700'>{t('tutorial.modal.title')}</p>
                        <div className='spacing-4'/>
                        <p className='h13 fc-gray-600'>{t('tutorial.modal.subText')}</p>
                    </div>
                </div>
                <div className='spacing-16'/>
                {
                    partnerType === 'shopify' ? (
                        <div className={style.Modal__MenuTabs}>
                            {tutorialDataShopify.map((step) => (
                                <div 
                                    key={step.stepId} 
                                    className={completedStepIds.includes(step.stepId) 
                                        ? style.Modal__Tab__done 
                                        : (!completedStepIds.includes(1) && step.stepId !== 1)
                                        ? style.Modal__Tab__disabled 
                                        : style.Modal__Tab__inProgress
                                    }
                                    onClick={() => handleStepClick(step.stepId)}
                                >
                                    {
                                        completedStepIds.includes(step.stepId) ? (
                                            <img src='/img/units/check-progress-completed.png' width={24} height={24} alt='completed' />
                                        ) : (!completedStepIds.includes(1) && step.stepId !== 1) ? (
                                            <div className={style.Modal__ProgressStepper__disabled}>
                                                <p className='h14'>{step.stepId}</p>
                                            </div>
                                        ) : (
                                            <div className={style.Modal__ProgressStepper__default}>
                                                <p className='h14'>{step.stepId}</p>
                                            </div>
                                        )
                                    }
                                    <div className='spacing-12'/>
                                    {
                                        step.stepId === 1 ? (
                                        <div className={style.Modal__Tab__Texts}>
                                            <p className='h12'>{t(step.stepTitle)}</p>
                                            {
                                                (tutorialStatus.steps[0]?.status === 'inProgress' || tutorialStatus.steps[0]?.status === 'notStarted') && (
                                                    <>
                                                    <div className='spacing-12'/>
                                                    <div className={style.Tutorial__Menu__ProgressBar}>
                                                    {
                                                        Array.from({ length: 10 }).map((_, index) => (
                                                            <div key={index} className={index < progressBarStatus ? style.Tutorial__Menu__ProgressBar__activeBar : style.Tutorial__Menu__ProgressBar__defaultBar}/>
                                                        ))
                                                    }
                                                    </div>
                                                    </>
                                                )
                                            }
                                        </div>
                                        ) : (
                                            <p className='h12'>{t(step.stepTitle)}</p>
                                        )
                                    }
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className={style.Modal__MenuTabs}>
                            {tutorialDataCafe24.map((step) => (
                                <div 
                                    key={step.stepId} 
                                    className={completedStepIds.includes(step.stepId) 
                                        ? style.Modal__Tab__done 
                                        : ((!completedStepIds.includes(1) && step.stepId !== 1) || (!completedStepIds.includes(3) && step.stepId === 4))
                                        ? style.Modal__Tab__disabled 
                                        : style.Modal__Tab__inProgress
                                    }
                                    onClick={() => handleStepClick(step.stepId)}
                                >
                                    {
                                        completedStepIds.includes(step.stepId) ? (
                                            <img src='/img/units/check-progress-completed.png' width={24} height={24} alt='completed' />
                                        ) : (!completedStepIds.includes(1) && step.stepId !== 1) ? (
                                            <div className={style.Modal__ProgressStepper__disabled}>
                                                <p className='h14'>{step.stepId}</p>
                                            </div>
                                        ) : (
                                            <div className={style.Modal__ProgressStepper__default}>
                                                <p className='h14'>{step.stepId}</p>
                                            </div>
                                        )
                                    }
                                    <div className='spacing-12'/>
                                    {
                                        step.stepId === 1 ? (
                                        <div className={style.Modal__Tab__Texts}>
                                            <p className='h12'>{t(step.stepTitle)}</p>
                                            {
                                                (tutorialStatus.steps[0]?.status === 'inProgress' || tutorialStatus.steps[0]?.status === 'notStarted') && (
                                                    <>
                                                    <div className='spacing-12'/>
                                                    <div className={style.Tutorial__Menu__ProgressBar}>
                                                    {
                                                        Array.from({ length: 10 }).map((_, index) => (
                                                            <div key={index} className={index < progressBarStatus ? style.Tutorial__Menu__ProgressBar__activeBar : style.Tutorial__Menu__ProgressBar__defaultBar}/>
                                                        ))
                                                    }
                                                    </div>
                                                    </>
                                                )
                                            }
                                        </div>
                                        ) : (
                                            <p className='h12'>{t(step.stepTitle)}</p>
                                        )
                                    }
                                </div>
                            ))}
                        </div>
                    )
                }
                {
                    modalType === 'fixed' && (
                        <div 
                            className={style.Modal__CloseButton}
                            onClick={() => {
                                setIsVisible(false)
                                setModalType('hover');
                                updateTutorialStepUpdateMutation.mutate({ partnerId, value: false });
                            }}
                        >
                            <img src='/img/units/close.png' width={12} height={12} alt='close' />
                        </div>    
                    )
                }
            </div>
            </div>
        </div>
    )
}

export default TutorialModal;