import { useEffect, useRef, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAccountInfo } from '../../apis/api/auth/api';
import chatPreviewStyle from '../../style/chatpreview.module.css';
import agentStyle from '../../style/agent.module.css';
import GuidelineContainer from './GuidelineContainer';
import { CreateGuidelineModal } from './CreateGuidelineModal';
import { fetchGuildlines, updateGuidelines, deleteGuildlines } from '../../apis/api/guildlines/api';
import { useTranslation } from 'react-i18next';
import { GuidelineEditor } from './GuidelineEditor';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import {
  useTutorialStatusQuery,
  useUpdateTutorialStatusMutation,
} from '@/features/tutorial/queries/tutorialQueries';
import AgentTour from './AgentTour';
import TrainingStatusBanner from './TrainingStatusBanner';
import { TUTORIAL_PARTNER_TYPES } from '@/features/tutorial/constants/tutorialConfig';
import Toast from '../Units/Toast';
import { feCustomErrorCode } from '../../data/errorCode';
import { useTourStore } from '@/features/tutorial/stores/tutorialStore';
import { useTrainingStore } from '@/features/tutorial/stores/trainingStore';

const WIDTH_LIMIT = 1200;
const INITIAL_EDITING_PROMPT = {
  id: '',
  templateCode: '',
  type: '',
  conditionText: '',
  exampleText: '',
  answerText: '',
  slots: [],
};

export const AgentBuilder = () => {
  const { t } = useTranslation();
  const { trackEvent, trackPageView } = usePostHogTracking();
  const lang = localStorage.getItem('lang') || 'ko';
  const { mode } = useOutletContext();
  const { shouldStartTour } = useTourStore();
  const { chatbotTrainStatus } = useTrainingStore();
  const [externalKey, setExternalKey] = useState('');
  const [networkLog, setNetworkLog] = useState([]);
  const [editingPrompt, setEditingPrompt] = useState(INITIAL_EDITING_PROMPT);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [isUnderWidthLimit, setIsUnderWidthLimit] = useState(window.innerWidth > WIDTH_LIMIT);
  const navigate = useNavigate();
  const [isAdminMode, setIsAdminMode] = useState(mode === 'admin');
  const [isEditingGuideline, setIsEditingGuideline] = useState(false);
  const [isOverGuidelineCountLimit, setIsOverGuidelineCountLimit] = useState(false);
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');

  const partnerId = sessionStorage.getItem('ptid');
  const partnerType = sessionStorage.getItem('ptt');
  const initializeState = sessionStorage.getItem('initializeState');
  const isExpired = JSON.parse(sessionStorage.getItem('isExp'));

  const logRef = useRef(null);
  const chatPreviewRef = useRef(null);
  const isDev =
    window.location.hostname !== 'console.gentooai.com' &&
    window.location.hostname !== 'stage-console.gentooai.com';

  const shopId = sessionStorage.getItem('sid');
  const queryClient = useQueryClient();
  const {
    data: guidelines,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['guidelines', shopId],
    queryFn: () => fetchGuildlines(shopId),
    enabled: !!shopId,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });
  const basicGuideline = guidelines?.basicSettingData;
  const hasBasicGuideline = !!(
    guidelines?.basicSettingData?.introduction?.trim() ||
    guidelines?.basicSettingData?.persona?.trim()
  );
  const hasCustomerServiceGuideline = guidelines?.customerServiceSettingData?.length > 0;
  const hasProductGuideline = guidelines?.productSettingData?.length > 0;
  const hasGuideline = hasBasicGuideline || hasCustomerServiceGuideline || hasProductGuideline;
  const [isUpdatedToastVisible, setIsUpdatedToastVisible] = useState(false);
  const [isDeletedToastVisible, setIsDeletedToastVisible] = useState(false);

  // tutorial status check & update
  const shouldFetchTutorial = TUTORIAL_PARTNER_TYPES.includes(partnerType) && !!partnerId;
  const { data: tutorialStatus } = useTutorialStatusQuery(partnerId, shouldFetchTutorial);
  const updateTutorialStatusMutation = useUpdateTutorialStatusMutation();

  const tourCompletionStatus = JSON.parse(localStorage.getItem('gentoo_tour_done') || '{}');
  const isTourSkipped = tourCompletionStatus.guideline === true;
  const isTourEnabled = shouldStartTour && !isExpired && !hasGuideline && !isTourSkipped;

  const tourDriverRef = useRef(null);
  const currentTourStepRef = useRef(0);

  const handleTourFinish = () => {
    const updatedTourStatus = JSON.parse(localStorage.getItem('gentoo_tour_done') || '{}');
    updatedTourStatus.guideline = true;
    localStorage.setItem('gentoo_tour_done', JSON.stringify(updatedTourStatus));
    tourDriverRef.current?.destroy();
    trackEvent('tour_finished', {
      tour_type: 'agent_guideline',
      step: 'FINISHED',
    });
  };

  const updateGuidelineMutation = useMutation({
    mutationFn: ({ type, payload, prevIntroducton, prevPersona }) =>
      updateGuidelines(type, payload, prevIntroducton, prevPersona, trackEvent),
    onMutate: (variables) => {
      trackEvent('guideline_update_requested', {
        guideline_type: variables.type,
        guideline_id: variables.payload.id,
        ...variables.payload,
      });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['guidelines', shopId]);
      closePromptModal();

      trackEvent('guideline_update_succeeded', {
        guideline_type: variables.type,
        guideline_id: variables.payload.id,
        ...variables.payload,
      });

      if (
        partnerType === 'shopify' &&
        tutorialStatus?.currentStep > 1 &&
        tutorialStatus?.steps[2].status === 'notStarted'
      ) {
        updateTutorialStatusMutation.mutate({
          partnerId,
          stepTitle: 'Guideline',
          stepSeq: 3,
          binaryStatus: true,
          statusValue: 'completed',
          required: true,
        });
      } else if (
        (partnerType === 'cafe24' || partnerType === 'godomall' || partnerType === 'imweb') &&
        tutorialStatus?.currentStep > 1 &&
        tutorialStatus?.steps[1].status === 'notStarted'
      ) {
        updateTutorialStatusMutation.mutate({
          partnerId,
          stepTitle: 'Guideline',
          stepSeq: 2,
          binaryStatus: true,
          statusValue: 'completed',
          required: true,
        });
      }

      if (variables.type === 'basicSettingData' && !variables.payload.activated) {
        setIsDeletedToastVisible(true);
      } else {
        setIsUpdatedToastVisible(true);
      }
    },
    onError: (err) => {
      console.log('updateGuidelineMutation error', err);
      handleSetErrorToastMessage(feCustomErrorCode.guidelinesUpdateError.code);
      setIsErrorToastVisible(true);
      trackEvent('error.occurred', {
        error_context: 'guideline_update',
        error_message: err.message,
      });
    },
  });

  const deleteGuildlineMutation = useMutation({
    mutationFn: (id) => deleteGuildlines(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['guidelines', shopId]);
      setIsDeletedToastVisible(true);
    },
    onError: (err) => {
      console.log('deleteGuildlineMutation error', err);
      handleSetErrorToastMessage(feCustomErrorCode.guidelinesDeleteError.code);
      setIsErrorToastVisible(true);
    },
  });

  const updateEditingPrompt = (prompt) => {
    setEditingPrompt((prev) => ({
      ...prev,
      ...prompt,
    }));
  };
  const resetEditingPrompt = () => {
    setEditingPrompt({ ...INITIAL_EDITING_PROMPT });
  };
  const openPromptModal = () => {
    setIsPromptModalOpen(true);
  };
  const closePromptModal = () => {
    setIsPromptModalOpen(false);
  };

  useEffect(() => {
    if (isError) {
      handleSetErrorToastMessage(feCustomErrorCode.guidelinesFetchError.code);
      setIsErrorToastVisible(true);
    }
  }, [isError]);

  useEffect(() => {
    if (mode === 'agent') {
      resetEditingPrompt();
      setIsEditingGuideline(false);
    }
    setIsAdminMode(mode === 'admin');

    // 페이지 뷰 트래킹
    trackPageView('agent_builder', { mode });
  }, [mode, trackPageView]);

  useEffect(() => {
    window.addEventListener('message', (e) => {
      if (e.data.type === 'chatLog') {
        setNetworkLog((prev) => [...prev, e.data.chatLog]);
      }
    });

    const handleResize = () => {
      setIsUnderWidthLimit(window.innerWidth < WIDTH_LIMIT);
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    window.addEventListener('message', (e) => {
      if (e.data.isBuilder) {
        setIsAdminMode(true);
        navigate('/home?mode=admin');
      }
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('message', (e) => {
        if (e.data.isBuilder) {
          setIsAdminMode(true);
        }
      });
    };
  }, []);

  useEffect(() => {
    const updateExternalKey = async () => {
      const partnerInfo = await getAccountInfo(partnerId);
      if (partnerType === 'shopify' || partnerType === 'shopifyTest') {
        setExternalKey(partnerInfo.externalKey);
      } else {
        setExternalKey(partnerId);
      }
    };
    if (partnerId) {
      updateExternalKey();
    }
  }, [partnerId]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTo({
        top: logRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [networkLog]);

  const getChatPreview = () => {
    console.log('isExpired in AgentBuilder', isExpired);
    if (isExpired) {
      return (
        <div id='chat-preview-container' className={chatPreviewStyle.ChatPreview__Container}>
          <div className={chatPreviewStyle.ChatPreview__Block}>
            <img src='/img/units/prep-img.png' alt='prep-img' width={200} />
            <div className='spacing-48' />
            <p className='h4 fc-gray-600'>{t('agent.chatPreview.title')}</p>
            <div className='spacing-12' />
            <p className='h8 fc-gray-600' style={{ textAlign: 'center' }}>
              {t('agent.chatPreview.subText1')}
              <br />
              {t('agent.chatPreview.subText2')}
            </p>
            <div className='spacing-24' />
            <button
              type='button'
              className={chatPreviewStyle.ChatPreview__Block__button}
              onClick={() => navigate('/setting/plans')}
            >
              <div className={chatPreviewStyle.ChatPreview__Block__textWrap}>
                <p className='h6 fc-prim-800'>{t('timebanner.startSubscription')}</p>
                <div className='spacing-8' />
                <img src='/img/units/send-prim.png' width={20} height={20} alt='send-prim' />
              </div>
            </button>
          </div>
        </div>
      );
    }
    return (
      <div id='chat-preview-container' className={chatPreviewStyle.ChatPreview__Container}>
        <div className={chatPreviewStyle.ChatPreview__Block__iframeWrap__mobile}>
          <iframe
            id='chat-preview-mobile'
            title='chat-preview-mobile'
            className={chatPreviewStyle.ChatPreview__Block__iframe}
            src={
              initializeState > 1
                ? `${import.meta.env.VITE_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${externalKey}&ch=${true}&isConsole=true&lang=${lang}` // 쇼피파이는 externalKey만 가능
                : `${import.meta.env.VITE_CHAT_URL}/chatroute/dummy?ptid=6718be2310310e41ab5276ef&isConsole=true&lang=${lang}`
            }
          />
        </div>
      </div>
    );
  };

  const sendPostMessageToChatPreview = (type) => {
    const iframe = document.getElementById('chat-preview-mobile');
    if (!iframe) return;
    iframe.contentWindow.postMessage({ type }, import.meta.env.VITE_CHAT_URL);
  };

  const handleSetErrorToastMessage = (errorCode) => {
    if (!errorCode) {
      setErrorToastMessage('general.toast.fallbackError');
      return;
    }

    switch (errorCode) {
      case feCustomErrorCode.guidelinesFetchError.code:
        setErrorToastMessage(t(feCustomErrorCode.guidelinesFetchError.message));
        break;
      case feCustomErrorCode.guidelinesUpdateError.code:
        setErrorToastMessage(t(feCustomErrorCode.guidelinesUpdateError.message));
        break;
      case feCustomErrorCode.guidelinesDeleteError.code:
        setErrorToastMessage(t(feCustomErrorCode.guidelinesDeleteError.message));
        break;
      default:
        setErrorToastMessage('general.toast.fallbackError');
        break;
    }
  }

  const handleToasts = () => {
    if (isErrorToastVisible) {
      return (
        <Toast
          status={'error'}
          message={errorToastMessage}
          isLinkable={false}
          isVisible={isErrorToastVisible}
          setIsVisible={setIsErrorToastVisible}
        />
      )
    }
    if (isUpdatedToastVisible) {
      return (
        <Toast
          status={'success'}
          message={t('customPrompt.changeApplied')}
          isLinkable={false}
          hasCloseButton={false}
          isVisible={isUpdatedToastVisible}
          setIsVisible={setIsUpdatedToastVisible}
        />
      )
    }
    if (isDeletedToastVisible) {
      return (
        <Toast
          status={'success'}
          message={t('customPrompt.deleteSuccess')}
          isLinkable={false}
          hasCloseButton={false}
          isVisible={isDeletedToastVisible}
          setIsVisible={setIsDeletedToastVisible}
        />
      )
    }
  }

  return (
    <div style={{ height: '95%', width: '100%', overflow: 'hidden' }}>
      {handleToasts()}
      <TrainingStatusBanner
        status={chatbotTrainStatus.status}
        categoryName={chatbotTrainStatus.categoryName}
      />
      <div
        className={`${agentStyle.AgentBuilder__Container} ${isAdminMode ? 'admin-mode' : 'user-mode'}`}
      >
        <div
          className={[
            agentStyle.AgentBuilder__Pane,
            agentStyle['AgentBuilder__Pane--left'],
            isAdminMode
              ? agentStyle['AgentBuilder__Pane--hidden--left']
              : agentStyle['AgentBuilder__Pane--visible'],
          ].join(' ')}
        >
          {isTourEnabled && (
            <AgentTour
              sendPostMessageToChatPreview={sendPostMessageToChatPreview}
              shouldAutoStart={isTourEnabled}
              tourRef={tourDriverRef}
              currentStepRef={currentTourStepRef}
              onFinishTour={handleTourFinish}
            />
          )}
          <GuidelineContainer
            guidelines={guidelines}
            openPromptModal={openPromptModal}
            updateEditingPrompt={updateEditingPrompt}
            updateGuidelineMutation={updateGuidelineMutation}
            deleteGuildlineMutation={deleteGuildlineMutation}
            isOverGuidelineCountLimit={isOverGuidelineCountLimit}
            setIsOverGuidelineCountLimit={setIsOverGuidelineCountLimit}
            setIsEditingGuideline={setIsEditingGuideline}
          />
        </div>
        <div
          className={[
            agentStyle.AgentBuilder__Pane,
            agentStyle['AgentBuilder__Pane--center'],
            isAdminMode
              ? agentStyle['AgentBuilder__Pane--center-admin']
              : agentStyle['AgentBuilder__Pane--center-user'],
          ].join(' ')}
          style={{ position: 'relative' }}
        >
          {getChatPreview()}
          <div
            id='chat-preview-sampleText'
            style={{ position: 'absolute', bottom: 80, left: 40 }}
          />
          <div id='chat-preview-input' style={{ position: 'absolute', bottom: 20, left: 100 }} />
          <div
            id='chat-preview-sendButton'
            style={{ position: 'absolute', bottom: 35, right: 68 }}
          />
        </div>
        <div
          className={[
            agentStyle.AgentBuilder__Pane,
            agentStyle['AgentBuilder__Pane--right'],
            !isAdminMode
              ? agentStyle['AgentBuilder__Pane--hidden--right']
              : agentStyle['AgentBuilder__Pane--visible'],
          ].join(' ')}
        >
          <GuidelineEditor
            editingPrompt={editingPrompt}
            updateGuidelineMutation={updateGuidelineMutation}
            basicGuideline={basicGuideline}
            isOverGuidelineCountLimit={isOverGuidelineCountLimit}
            isEditingGuideline={isEditingGuideline}
            setIsEditingGuideline={setIsEditingGuideline}
            isTourEnabled={isTourEnabled}
            onFinishTour={handleTourFinish}
          />
        </div>
        {isPromptModalOpen && (
          <CreateGuidelineModal
            editingPrompt={editingPrompt}
            setEditingPrompt={setEditingPrompt}
            updateEditingPrompt={updateEditingPrompt}
            isPromptModalOpen={isPromptModalOpen}
            setIsPromptModalOpen={setIsPromptModalOpen}
            closePromptModal={closePromptModal}
            updateGuidelineMutation={updateGuidelineMutation}
            basicGuideline={basicGuideline}
            isAdminMode={isAdminMode}
            setIsAdminMode={setIsAdminMode}
          />
        )}
      </div>
    </div>
  );
};
