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
import { useTranslation } from 'react-i18next';

const CustomPrompt = (props) => {
  const { t } = useTranslation();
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
            title={t('customPrompt.saveChanges')}
            subText={t('customPrompt.saveChangesDesc')}
            submitFunc={handleConfirm}
            cancelFunc={() => blocker.reset()}
            setIsModalVisible={() => {}}
            confirmText={t('customPrompt.saveChangesBtn')}
            cancelText={t('customPrompt.saveChangesCancel')}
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
            title={t('customPrompt.deletePrompt')}
            subText={t('customPrompt.deletePromptDesc')}
            submitFunc={() => {
              handleDeleteAccodian(clickedListInfo.configType, deleteListType, deleteListId);
              setDeleteListId(null);
              setDeleteListType(null);
            }}
            cancelFunc={() => setIsDeleteModalVisible(false)}
            setIsModalVisible={setIsDeleteModalVisible}
            confirmText={t('customPrompt.deletePromptBtn')}
            cancelText={t('customPrompt.deletePromptCancel')}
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
            title={t('customPrompt.editPrompt')}
            subText={t('customPrompt.editPromptDesc')}
            setIsModalVisible={setIsEditModalVisible}
            confirmText={t('customPrompt.editPromptBtn')}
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
          <div>
            <div
              style={{
                width: '100%',
                height: 'fit-content',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <p className='h6 fc-gray-700'>{t('customPrompt.setCustomPrompt')}</p>
              <div className='spacing-4' />
              <div style={{ position: 'relative' }}>
                <img
                  src='/img/units/tooltip-icon-g300.png'
                  width={24}
                  height={24}
                  onMouseOver={() => {
                    setShowTooltip(true);
                  }}
                  onMouseLeave={() => {
                    setShowTooltip(false);
                  }}
                  alt='tooltip-icon-g300'
                />
                {showTooltip && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 'fit-content',
                      backgroundColor: '#222',
                      padding: '14px',
                      borderRadius: '10px',
                      boxShadow: '0 4px 20px 0 rgba(0, 0, 0, 0.25)',
                      zIndex: 5,
                    }}
                  >
                    <p
                      className='h10 fc-gray-400'
                      style={{ width: '208px', wordBreak: 'keep-all', whiteSpace: 'pre-wrap' }}
                    >
                      {t('customPrompt.setCustomPromptTip')}
                    </p>
                  </div>
                )}
              </div>
            </div>
            <p className='h12 fc-gray-500'>
              {promptAmount.total.current}/{limitPromptAmount.total}
            </p>
          </div>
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
            message={t('customPrompt.success')}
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
