import { useEffect, useRef, useState } from 'react';
import { useNavigate, useOutletContext, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAccountInfo } from '../../apis/api/auth/api';
import chatPreviewStyle from '../../style/chatpreview.module.css';
import agentStyle from '../../style/agent.module.css';
import GuidelineContainer from './GuidelineContainer';
import Onboarding from '../Units/Onboarding';
import { CreateGuidelineModal } from './CreateGuidelineModal';
import { fetchGuildlines, updateGuidelines, deleteGuildlines } from '../../apis/api/guildlines/api';
import { useTranslation } from 'react-i18next';
import { GuidelineEditor } from './GuidelineEditor';
import {
  useTutorialStatusQuery,
  useUpdateTutorialStatusMutation,
} from '../../apis/services/queries/tutorialQueries';
import DriverTest from '../DriverTest';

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

// CustomSpotlight 컴포넌트: driver.js 스타일 SVG 오버레이 방식
const SPOTLIGHT_RADIUS = 12;
const SPOTLIGHT_PADDING = 0;
const CustomSpotlight = ({ targetId, active }) => {
  const [rect, setRect] = useState(null);

  useEffect(() => {
    if (!active) return;
    const updateRect = () => {
      const el = document.getElementById(targetId);
      if (el) setRect(el.getBoundingClientRect());
    };
    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, [targetId, active]);

  if (!active || !rect) return null;

  const winW = window.innerWidth;
  const winH = window.innerHeight;
  const { left, top, width, height } = rect;
  const r = Math.min(SPOTLIGHT_RADIUS, width / 2, height / 2);
  const x = left - SPOTLIGHT_PADDING;
  const y = top - SPOTLIGHT_PADDING;
  const w = width + SPOTLIGHT_PADDING * 2;
  const h = height + SPOTLIGHT_PADDING * 2;

  // even-odd fill rule로 구멍 뚫기
  const path = `
    M0,0 H${winW} V${winH} H0 Z
    M${x + r},${y}
      h${w - 2 * r}
      a${r},${r} 0 0 1 ${r},${r}
      v${h - 2 * r}
      a${r},${r} 0 0 1 -${r},${r}
      h-${w - 2 * r}
      a${r},${r} 0 0 1 -${r},-${r}
      v-${h - 2 * r}
      a${r},${r} 0 0 1 ${r},-${r}
      z
  `;

  return (
    <svg
      aria-label="spotlight-dimmed-overlay"
      role="presentation"
      style={{
        position: 'fixed',
        top: 0, left: 0, width: '100vw', height: '100vh',
        zIndex: 20000,
        pointerEvents: 'none', // 오버레이 자체는 클릭 막음
      }}
      width={winW}
      height={winH}
    >
      <path
        d={path}
        fill="rgba(0,0,0,0.5)"
        fillRule="evenodd"
      />
    </svg>
  );
};

export const AgentBuilder = () => {
  const { t } = useTranslation();
  const lang = localStorage.getItem('lang') || 'ko';
  const { mode } = useOutletContext();
  const isOnboardingDone = JSON.parse(sessionStorage.getItem('onboard'));
  const [externalKey, setExternalKey] = useState('');
  const [isOnboardingEnable, setIsOnboardingEnable] = useState(isOnboardingDone); // 추후 결제 완료 state에 따라 TF 분기 필요
  const [networkLog, setNetworkLog] = useState([]);
  const [editingPrompt, setEditingPrompt] = useState(INITIAL_EDITING_PROMPT);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [isUnderWidthLimit, setIsUnderWidthLimit] = useState(window.innerWidth > WIDTH_LIMIT);
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdminMode, setIsAdminMode] = useState(mode === 'admin');
  const [isEditingGuideline, setIsEditingGuideline] = useState(false);
  const [isOverGuidelineCountLimit, setIsOverGuidelineCountLimit] = useState(false);

  if (isOnboardingDone === null) {
    sessionStorage.setItem('onboard', true);
    setIsOnboardingEnable(true);
  }
  const partnerId = sessionStorage.getItem('ptid');
  const partnerType = sessionStorage.getItem('ptt');
  const initializeState = sessionStorage.getItem('initializeState');
  const isExpired = JSON.parse(sessionStorage.getItem('isExp'));
  const isDeployed = JSON.parse(sessionStorage.getItem('isDeployed'));

  // params for chatUrl build-up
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
  const [isUpdatedToastVisible, setIsUpdatedToastVisible] = useState(false);

  // tutorial status check & update
  const shouldFetchTutorial =
    (partnerType === 'shopify' || partnerType === 'cafe24') && !!partnerId;
  const { data: tutorialStatus } = useTutorialStatusQuery(partnerId, shouldFetchTutorial);
  const updateTutorialStatusMutation = useUpdateTutorialStatusMutation();

  const isGuidelineWritten = !!(guidelines?.basicSettingData?.introduction || guidelines?.basicSettingData?.persona);
  const isTourSkipped = localStorage.getItem('gentoo_tour_skipped') === 'true';
  const isTourTarget = !isGuidelineWritten && !isTourSkipped;
  const isTourSpotlightActive = !isAdminMode && isTourTarget;

  const updateGuidelineMutation = useMutation({
    mutationFn: ({ type, payload, prevIntroducton, prevPersona }) =>
      updateGuidelines(type, payload, prevIntroducton, prevPersona),
    onSuccess: () => {
      queryClient.invalidateQueries(['guidelines', shopId]);
      closePromptModal();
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
        partnerType === 'cafe24' &&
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
    },
    onError: (err) => {
      console.log('updateGuidelineMutation error', err);
    },
  });

  const deleteGuildlineMutation = useMutation({
    mutationFn: (id) => deleteGuildlines(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['guidelines', shopId]);
    },
    onError: (err) => {
      console.log('deleteGuildlineMutation error', err);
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
    // resetEditingPrompt();
  };

  useEffect(() => {
    if (mode === 'agent') {
      setEditingPrompt({ ...INITIAL_EDITING_PROMPT }); // 에이전트 빌더 탭으로 이동 시에는 캔버스 초기화
      setIsEditingGuideline(false);
    }
    setIsAdminMode(mode === 'admin');
  }, [mode]);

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
    updateExternalKey();
  }, []);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTo({
        top: logRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [networkLog]);

  const getChatPreview = () => {
    if (isExpired) {
      return (
        <div className={chatPreviewStyle.ChatPreview__Container}>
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
    // else if (tabStatus[0] === toggleActiveStyle) {
    return (
      <div id='chat-preview-container' className={chatPreviewStyle.ChatPreview__Container}>
        <div className={chatPreviewStyle.ChatPreview__Block__iframeWrap__mobile}>
          <iframe
            id='chat-preview-mobile'
            title='chat-preview-mobile'
            className={chatPreviewStyle.ChatPreview__Block__iframe}
            src={
              initializeState > 1
                ? `https://accio-webclient-git-feat-grow-82-waddle.vercel.app/chatroute/${encodeURIComponent(partnerType)}?ptid=${externalKey}&ch=${true}&isConsole=true&lang=${lang}` // 쇼피파이는 externalKey만 가능
                : // ? `${import.meta.env.VITE_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${externalKey}&ch=${true}&isConsole=true&lang=${lang}` // 쇼피파이는 externalKey만 가능
                  `https://accio-webclient-git-feat-grow-82-waddle.vercel.app/chatroute/dummy?ptid=6718be2310310e41ab5276ef&isConsole=true&lang=${lang}`
              // : `${import.meta.env.VITE_CHAT_URL}/chatroute/dummy?ptid=6718be2310310e41ab5276ef&isConsole=true&lang=${lang}`
            }
          />
        </div>
      </div>
    );
  };
  // 콘솔(부모)에서
  const sendPostMessageToChatPreview = (type) => {
    const iframe = document.getElementById('chat-preview-mobile');
    if (!iframe) return;
    iframe.contentWindow.postMessage(
      { type },
      'https://accio-webclient-git-feat-grow-82-waddle.vercel.app', // 정확한 origin 지정!
    );
  };

  return (
    <div
      className={`${agentStyle.AgentBuilder__Container} ${isAdminMode ? 'admin-mode' : 'user-mode'}`}
    >
      {/* spotlight dimmed + 하이라이트 */}
      {isTourSpotlightActive && <CustomSpotlight targetId="chat-preview-container" active={isTourSpotlightActive} />}
      {/* Left: GuidelineContainer */}
      <div
        className={[
          agentStyle.AgentBuilder__Pane,
          agentStyle['AgentBuilder__Pane--left'],
          isAdminMode
            ? agentStyle['AgentBuilder__Pane--hidden--left']
            : agentStyle['AgentBuilder__Pane--visible'],
        ].join(' ')}
      >
        {/* isSpotlightActive가 true일 때만 DriverTest 렌더링 */}
        {isTourTarget && (
          <DriverTest
            sendPostMessageToChatPreview={sendPostMessageToChatPreview}
            setIsSpotlightActive={undefined}
            autoStartTour // prop으로 명시적으로 전달해도 되지만, 내부에서 mount 시 startTour 실행
          />
        )}
        <GuidelineContainer
          guidelines={guidelines}
          openPromptModal={openPromptModal}
          editingPrompt={editingPrompt}
          setEditingPrompt={setEditingPrompt}
          updateEditingPrompt={updateEditingPrompt}
          updateGuidelineMutation={updateGuidelineMutation}
          deleteGuildlineMutation={deleteGuildlineMutation}
          isUnderWidthLimit={isUnderWidthLimit}
          isOverGuidelineCountLimit={isOverGuidelineCountLimit}
          setIsOverGuidelineCountLimit={setIsOverGuidelineCountLimit}
          setIsEditingGuideline={setIsEditingGuideline}
          isUpdatedToastVisible={isUpdatedToastVisible}
          setIsUpdatedToastVisible={setIsUpdatedToastVisible}
        />
      </div>
      {/* Center: ChatPreview */}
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
        {/* <div id='chat-preview-container' style={{ height: '100%' }}> */}
        {getChatPreview()}
        <div
          id='chat-preview-sampleText'
          style={{ position: 'absolute', bottom: 80, left: 40, color: 'red' }}
        >
          @
        </div>
        <div
          id='chat-preview-input'
          style={{ position: 'absolute', bottom: 20, left: 80, color: 'blue' }}
        >
          @
        </div>
        <div
          id='chat-preview-sendButton'
          style={{ position: 'absolute', bottom: 20, right: 80, color: 'green' }}
        >
          -
        </div>
        {/* </div> */}
      </div>
      {/* Right: GuidelineWindow */}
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
          isAdminMode={isAdminMode}
          editingPrompt={editingPrompt}
          updateGuidelineMutation={updateGuidelineMutation}
          basicGuideline={basicGuideline}
          isOverGuidelineCountLimit={isOverGuidelineCountLimit}
          isEditingGuideline={isEditingGuideline}
          setIsEditingGuideline={setIsEditingGuideline}
          setIsUpdatedToastVisible={setIsUpdatedToastVisible}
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
      {isOnboardingEnable && !isDeployed && partnerType === 'gentoo' && (
        <Onboarding setIsOnboardingEnable={setIsOnboardingEnable} />
      )}
    </div>
  );
};
