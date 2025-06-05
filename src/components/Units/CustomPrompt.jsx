import { useEffect, useState } from 'react';
import { unstable_useBlocker as useBlocker } from 'react-router-dom';
import {
  deleteCustomPrompt,
  fetchCustomPrompt,
  updateCustomPrompt,
} from '../../apis/api/experiments/api';
import { accodianUIConfig, limitPromptAmount } from '../../data/promptData';
import { customPromptDataInitial } from '../../data/promptData.js';
import { usePreventClose } from '../../hooks/usePreventClose.js';
import customPromptStyle from '../../style/customPrompt.module.css';
import Toast from '../Units/Toast';
import { SquaredAccodianList } from './Accodian';
import { ConfirmModal, InfoModal } from './Modal';
import AddButton from './AddButton.jsx';

const CustomPrompt = (props) => {
  const { openPromptModal } = props;
  const [isDockOpen, setIsDockOpen] = useState(true);
  const [enabledDeploy, setEnabledDeploy] = useState(false);
  const [mode, setMode] = useState({
    basicSettingData: 'list',
    productSettingData: 'list',
    customerServiceSettingData: 'list',
    isEditing: false,
  });
  const [showTooltip, setShowTooltip] = useState(false);
  const [promptDataUpdateState, setPromptDataUpdateState] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [deleteListId, setDeleteListId] = useState(null);
  const [deleteListType, setDeleteListType] = useState(null);
  const clickedListInfo = JSON.parse(sessionStorage.getItem('clickedListInfo')) || {
    configType: '',
    configList: [],
    listIndex: 0,
  };
  const [promptAmount, setPromptAmount] = useState({
    basicSettingData: { current: 0, limit: limitPromptAmount.basicSettingData },
    productSettingData: { current: 0, limit: limitPromptAmount.productSettingData },
    customerServiceSettingData: { current: 0, limit: limitPromptAmount.customerServiceSettingData },
    total: { current: 0, limit: limitPromptAmount.total },
  });

  // 창 닫기 (document navigation) 감지 blocker
  usePreventClose({ unsavedChanges: mode.isEditing });

  // 라우팅 네비게이션 blocker
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      mode.isEditing && currentLocation.pathname !== nextLocation.pathname,
  );

  const handleConfirm = () => {
    blocker.proceed();
    setMode({ ...mode, isEditing: false });
  };

  useEffect(() => {
    fetchCustomPrompt().then((data) => {
      if (data.basicSettingData?.activated) {
        setEnabledDeploy(true);
      } else {
        setEnabledDeploy(false);
      }

      const promptDataDeployed = {
        basicSettingData: data.basicSettingData
          ? [
              {
                id: data.basicSettingData.id,
                type: 'company',
                activated: data.basicSettingData.activated,
                condition: data.basicSettingData.introduction,
                answer: '',
              },
              {
                id: data.basicSettingData.id,
                type: 'persona',
                activated: data.basicSettingData.activated,
                condition: data.basicSettingData.persona,
                answer: '',
              },
            ]
          : customPromptDataInitial.basicSettingData,
        productSettingData: data.productSettingData || [],
        customerServiceSettingData: data.customerServiceSettingData || [],
      };
      sessionStorage.setItem('prompt-data-deployed', JSON.stringify(promptDataDeployed));

      const newPromptAmount = {
        basicSettingData: {
          current:
            Number(data?.basicSettingData?.introduction.length > 0) +
            Number(data?.basicSettingData?.persona.length > 0),
          limit: limitPromptAmount.basicSettingData,
        },
        productSettingData: {
          current: data?.productSettingData?.length || 0,
          limit: limitPromptAmount.productSettingData,
        },
        customerServiceSettingData: {
          current: data?.customerServiceSettingData?.length || 0,
          limit: limitPromptAmount.customerServiceSettingData,
        },
      };

      newPromptAmount.total = {
        current:
          newPromptAmount.basicSettingData.current +
          newPromptAmount.productSettingData.current +
          newPromptAmount.customerServiceSettingData.current,
        limit: limitPromptAmount.total,
      };

      setPromptAmount(newPromptAmount);
      setPromptDataUpdateState(false);
    });
  }, [isDockOpen, promptDataUpdateState]);

  const handleDeleteAccodian = (configType, listType, id) => {
    if (configType === 'basicSettingData') {
      const promptDataDeployed = JSON.parse(sessionStorage.getItem('prompt-data-deployed'));
      const payload =
        listType === 'company'
          ? promptDataDeployed.basicSettingData[0]
          : promptDataDeployed.basicSettingData[1];
      payload.id = id;
      payload.activated = Boolean(false);
      payload.condition = '';

      updateCustomPrompt(configType, payload);
      setTimeout(() => {
        setPromptDataUpdateState(true);
      }, 100);
    } else {
      deleteCustomPrompt(id)
        .then((res) => {
          setTimeout(() => {
            setPromptDataUpdateState(true);
            sessionStorage.setItem(
              'clickedListInfo',
              JSON.stringify({
                configType: '',
                configList: [],
                listIndex: 0,
              }),
            );
          }, 100);
        })
        .catch((err) => {
          console.log('err', err);
        });
    }
  };

  return (
    <div style={{ width: isDockOpen ? '100%' : '0%', height: '100%', flexGrow: 1, flexShrink: 1 }}>
      {blocker.state === 'blocked' && (
        <div
          style={{
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ConfirmModal
            title={'변동사항을 저장하지 않고 이동하시겠습니까?'}
            subText={'변경사항이 저장되지 않을 수 있습니다'}
            submitFunc={handleConfirm}
            cancelFunc={() => blocker.reset()}
            setIsModalVisible={() => {}}
            confirmText={'이동하기'}
            cancelText={'취소'}
          />
        </div>
      )}
      {isDeleteModalVisible && deleteListId && (
        <div
          style={{
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ConfirmModal
            title={'정말 삭제하시겠습니까?'}
            subText={'프롬프트를 삭제하면 되돌릴 수 없습니다'}
            submitFunc={() => {
              handleDeleteAccodian(clickedListInfo.configType, deleteListType, deleteListId);
              setDeleteListId(null);
              setDeleteListType(null);
            }}
            cancelFunc={() => setIsDeleteModalVisible(false)}
            setIsModalVisible={setIsDeleteModalVisible}
            confirmText={'삭제하기'}
            cancelText={'취소하기'}
            buttonColor={'#EC3E48'}
          />
        </div>
      )}
      {isEditModalVisible && (
        <div
          style={{
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <InfoModal
            title={'편집 중입니다.'}
            subText={'다른 항목을 편집 중입니다. 편집을 완료하고 수정해주세요'}
            setIsModalVisible={setIsEditModalVisible}
            confirmText={'확인'}
          />
        </div>
      )}
      <div
        className={customPromptStyle.CustomPrompt__Container}
        onMouseOver={(e) => {
          e.target.style.backgroundColor = '#efefef';
        }}
        onMouseOut={(e) => {
          e.target.style.backgroundColor = 'transparent';
        }}
        onClick={() => {
          setIsDockOpen(!isDockOpen);
        }}
      >
        <img
          src={isDockOpen ? '/img/chatPreview/dock-open.png' : '/img/chatPreview/dock-close.png'}
          width={24}
          height={24}
          alt='dock-open'
        />
      </div>
      <div
        className={customPromptStyle.CustomPrompt__DockContainer}
        style={{
          transform: isDockOpen ? 'translateX(0%)' : 'translateX(100%)',
          transition: 'all 0.3s ease-in-out',
        }}
      >
        <div
          style={{
            width: '100%',
            height: 'fit-content',
            display: 'flex',
            justifyContent: 'space-between',
            padding: '12px 32px',
          }}
        >
          <div
            style={{
              width: '100%',
              height: 'fit-content',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <p className='h6 fc-gray-700'>가이드라인</p>
              <p className='h12 fc-gray-500'>
                {promptAmount.total.current}/{limitPromptAmount.total}
              </p>
            </div>
            <div className='spacing-12' />
            <p className='h10 fc-gray-600'>
              가이드라인을 등록하면 젠투 에이전트가 바로 학습하여 대화에 반영합니다
            </p>
          </div>
          <AddButton text='가이드라인 추가' style={{ width: '180px' }} onClick={openPromptModal} />
          {/* 배포하기 플로우 보류 */}
          {/* <div>
            <button
              className={enabledDeploy ? customPromptStyle.CustomPrompt__Button__deploy : customPromptStyle.CustomPrompt__Button__deploy__disabled}
              onClick={() => {
                if (enabledDeploy) {
                  setIsModalVisible(true);
                }
              }}
            >
              <p className={enabledDeploy ? 'h8 fc-white' : 'h8 fc-gray-500'}>배포하기 ▶︎</p>
            </button>
          </div> */}
        </div>
        <div style={{ width: '100%', height: 'fit-content', padding: '0px 32px' }}>
          <SquaredAccodianList
            accodianUIConfig={accodianUIConfig}
            mode={mode}
            setMode={setMode}
            setPromptDataUpdateState={setPromptDataUpdateState}
            promptAmount={promptAmount}
            setIsDeleteModalVisible={setIsDeleteModalVisible}
            setIsEditModalVisible={setIsEditModalVisible}
            setDeleteListId={setDeleteListId}
            setDeleteListType={setDeleteListType}
            setIsToastVisible={setIsToastVisible}
          />
        </div>
      </div>
      {isToastVisible && (
        <div className={customPromptStyle.Toast__Container}>
          <Toast
            status={'success'}
            message={'성공적으로 업데이트 되었습니다'}
            isLinkable={false}
            isVisible={isToastVisible}
            setIsVisible={setIsToastVisible}
          />
        </div>
      )}
    </div>
  );
};

export default CustomPrompt;
