import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAccountInfo } from '../../apis/api/auth/api';
import chatPreviewStyle from '../../style/chatpreview.module.css';
import CustomPrompt from '../Units/CustomPrompt';
import Onboarding from '../Units/Onboarding';
import { CreatePromptModal } from './CreatePromptModal';
import {
  fetchCustomPrompt,
  updateCustomPrompt,
  deleteCustomPrompt,
} from '../../apis/api/experiments/api';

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
  const isOnboardingDone = JSON.parse(sessionStorage.getItem('onboard'));
  const [externalKey, setExternalKey] = useState('');
  const [isOnboardingEnable, setIsOnboardingEnable] = useState(isOnboardingDone); // 추후 결제 완료 state에 따라 TF 분기 필요
  const [networkLog, setNetworkLog] = useState([]);
  const [editingPrompt, setEditingPrompt] = useState(INITIAL_EDITING_PROMPT);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const navigate = useNavigate();

  if (isOnboardingDone === null) {
    sessionStorage.setItem('onboard', true);
    setIsOnboardingEnable(true);
  }
  const partnerId = sessionStorage.getItem('ptid');
  const partnerType = sessionStorage.getItem('ptt');
  const initializeState = sessionStorage.getItem('initializeState');
  const isExpired = JSON.parse(sessionStorage.getItem('isExp'));
  const isPromptVisible =
    Number(initializeState) === 1 ? false : JSON.parse(sessionStorage.getItem('cpt'));
  const isDeployed = JSON.parse(sessionStorage.getItem('isDeployed'));

  // params for chatUrl build-up
  const toggleActiveStyle = chatPreviewStyle.AgentToggle__active;
  const toggleInactiveStyle = chatPreviewStyle.AgentToggle__inactive;
  const [tabStatus, setTabStatus] = useState([toggleActiveStyle, toggleInactiveStyle]);
  const logRef = useRef(null);
  const isDev =
    window.location.hostname !== 'console.gentooai.com' &&
    window.location.hostname !== 'stage-console.gentooai.com';

  const shopId = sessionStorage.getItem('sid');
  const queryClient = useQueryClient();
  const {
    data: guildlines,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['guidelines', shopId],
    queryFn: () => fetchCustomPrompt(shopId),
    enabled: !!shopId,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });
  const basicGuideline = guildlines?.basicSettingData;

  const updateGuildlineMutation = useMutation({
    mutationFn: ({ type, payload, prevIntroducton, prevPersona }) =>
      updateCustomPrompt(type, payload, prevIntroducton, prevPersona),
    onSuccess: () => {
      queryClient.invalidateQueries(['guidelines', shopId]);
      closePromptModal();
    },
    onError: (err) => {
      console.log('updateGuildlineMutation error', err);
    },
  });

  const deleteGuildlineMutation = useMutation({
    mutationFn: (id) => deleteCustomPrompt(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['guidelines', shopId]);
      // 토스트 등 추가 처리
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
    resetEditingPrompt();
  };

  const handleClickToggle = (e) => {
    const selectedId = e.target.className;
    if (selectedId.includes('toggle-mobile')) {
      setTabStatus([toggleActiveStyle, toggleInactiveStyle]);
    } else {
      setTabStatus([toggleInactiveStyle, toggleActiveStyle]);
    }
  };

  useEffect(() => {
    window.addEventListener('message', (e) => {
      if (e.data.type === 'chatLog') {
        setNetworkLog((prev) => [...prev, e.data.chatLog]);
      }
    });
  }, []);

  useEffect(() => {
    const updateExternalKey = async () => {
      const partnerInfo = await getAccountInfo(partnerId);
      if (partnerType === 'shopify') {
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
            <p className='h4 fc-gray-600'>체험 기간이 종료되었습니다</p>
            <div className='spacing-8' />
            <p className='h8 fc-gray-600'>
              '유료 전환 신청하기' 버튼을 통해
              <br />
              에이전트를 활성화할 수 있습니다
            </p>
            <div className='spacing-24' />
            <button
              type='button'
              className={chatPreviewStyle.ChatPreview__Block__button}
              onClick={() => navigate('/setting/plans')}
            >
              <div className={chatPreviewStyle.ChatPreview__Block__textWrap}>
                <p className='h6 fc-prim-800'>유료 전환 신청하기</p>
                <div className='spacing-8' />
                <img src='/img/units/send-prim.png' width={20} height={20} alt='send-prim' />
              </div>
            </button>
          </div>
        </div>
      );
    } // biome-ignore lint/style/noUselessElse: <explanation>
    else if (tabStatus[0] === toggleActiveStyle) {
      return (
        <div className={chatPreviewStyle.ChatPreview__Container}>
          <div className={chatPreviewStyle.ChatPreview__Block__iframeWrap__mobile}>
            <iframe
              title='chat-preview-mobile'
              className={chatPreviewStyle.ChatPreview__Block__iframe}
              src={
                initializeState > 1
                  ? `${import.meta.env.VITE_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${externalKey}&ch=${true}&isConsole=true` // 쇼피파이는 externalKey만 가능
                  : `${import.meta.env.VITE_CHAT_URL}/chatroute/dummy?ptid=6718be2310310e41ab5276ef&isConsole=true`
              }
              // src={initializeState > 1 ? `${import.meta.env.VITE_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${partnerId}&ch=${true}` : `http://localhost:3000/chatroute/dummy?ptid=6718be2310310e41ab5276ef`}
            />
          </div>
          {
            // isDev &&
            // <LogMonitor logRef={logRef} networkLog={networkLog} />
          }
        </div>
      );
    }
    // biome-ignore lint/style/noUselessElse: <explanation>
    else {
      return (
        <div className={chatPreviewStyle.ChatPreview__Container}>
          <div className={chatPreviewStyle.ChatPreview__Block__iframeWrap}>
            <iframe
              title='chat-preview-desktop'
              className={chatPreviewStyle.ChatPreview__Block__iframe}
              src={
                initializeState > 1
                  ? `${import.meta.env.VITE_CHAT_URL}/chatroute/${encodeURIComponent(partnerType)}?ptid=${externalKey}&ch=${false}&isConsole=true`
                  : `${import.meta.env.VITE_CHAT_URL}/chatroute/dummy?ptid=6718be2310310e41ab5276ef&isConsole=true`
              }
            />
          </div>
        </div>
      );
    }
  };

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'row',
      }}
    >
      {isOnboardingEnable && !isDeployed && (
        <Onboarding setIsOnboardingEnable={setIsOnboardingEnable} />
      )}
      <div className={chatPreviewStyle.AgentToggle__Container}>
        {/* 제거 예정 */}
        {/* {!isPromptVisible && (
          <div className={chatPreviewStyle.AgentToggle__Wrap}>
            <div className={`${tabStatus[0]} toggle-mobile`} onClick={handleClickToggle}>
              <img
                src={
                  tabStatus[0] === toggleActiveStyle
                    ? '/img/units/icon-mobile.png'
                    : '/img/units/icon-mobile-gray400.png'
                }
                width={12}
                height={12}
                alt='icon-mobile'
              />
              <div className='spacing-4' />
              <p className='h14 toggle-mobile'>모바일</p>
            </div>
            <div className={`${tabStatus[1]} toggle-desktop`} onClick={handleClickToggle}>
              <img
                src={
                  tabStatus[1] === toggleActiveStyle
                    ? '/img/units/icon-desktop.png'
                    : '/img/units/icon-desktop-gray400.png'
                }
                width={12}
                height={12}
                alt='icon-desktop'
              />
              <div className='spacing-4' />
              <p className='h14 toggle-desktop'>데스크탑</p>
            </div>
          </div>
        )} */}
        <div className='spacing-48' />
        <CustomPrompt
          guildlines={guildlines}
          openPromptModal={openPromptModal}
          editingPrompt={editingPrompt}
          setEditingPrompt={setEditingPrompt}
          updateEditingPrompt={updateEditingPrompt}
          updateGuildlineMutation={updateGuildlineMutation}
          deleteGuildlineMutation={deleteGuildlineMutation}
        />
      </div>
      {getChatPreview()}
      <button
        type='button'
        onClick={openPromptModal}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          padding: '10px 20px',
          background: '#154cca',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
        }}
      >
        테스트 모달 열기
      </button>
      {isPromptModalOpen && (
        <CreatePromptModal
          editingPrompt={editingPrompt}
          setEditingPrompt={setEditingPrompt}
          updateEditingPrompt={updateEditingPrompt}
          resetEditingPrompt={resetEditingPrompt}
          isPromptModalOpen={isPromptModalOpen}
          setIsPromptModalOpen={setIsPromptModalOpen}
          closePromptModal={closePromptModal}
          updateGuildlineMutation={updateGuildlineMutation}
          basicGuideline={basicGuideline}
        />
      )}
    </div>
  );
};
