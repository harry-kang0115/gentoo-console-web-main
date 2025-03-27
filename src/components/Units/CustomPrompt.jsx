
import { useEffect, useState } from 'react';
import { SquaredAccodianList } from './Accodian';
import { deployCustomPrompt, fetchCustomPrompt } from '../../apis/api/experiments/api';
import { accodianUIConfig, customPromptDataInitial } from '../../data/promptData';
import customPromptStyle from '../../style/customPrompt.module.scss';
import { ConfirmModal } from './Modal';
const CustomPrompt = () => {
  const [isDockOpen, setIsDockOpen] = useState(false);
  const [enabledDeploy, setEnabledDeploy] = useState(false);
  const [mode, setMode] = useState({
    basicSettingData: 'list',
    productSettingData: 'list',
    customerServiceSettingData: 'list',
    isEditing: false,
  });
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [promptDataUpdateState, setPromptDataUpdateState] = useState(false);
  const promptDataDeployed = JSON.parse(sessionStorage.getItem('prompt-data-deployed'));
  const totalPromptAmount = 1 + promptDataDeployed?.productSettingData?.length + promptDataDeployed?.customerServiceSettingData?.length || 0;
  // const updatePromptData = (key, contentIndex = 0, newValue) => {
  //   setPromptData((prev) => {
  //       console.log('updatePromptDataaaa', key, contentIndex, newValue, prev);
  //       if (!prev || !prev.hasOwnProperty(key)) return { ...prev, [key]: newValue };

  //       let isChanged;
  //       if (Array.isArray(prev[key]) && Array.isArray(newValue)) {
  //           isChanged = JSON.stringify(prev[key]) !== JSON.stringify(newValue);
  //       } else if (typeof prev[key] === 'object' && prev[key] !== null) {
  //           isChanged = JSON.stringify(prev[key]) !== JSON.stringify(newValue);
  //       } else {
  //           isChanged = prev[key] !== newValue;
  //       }

  //       if (isChanged) {
  //           setUnsavedChanges(true);
  //       }

  //       console.log('update result', {
  //           ...prev,
  //           [key]: newValue,
  //       });

  //       return {
  //           ...prev,
  //           [key]: newValue,
  //       };
  //   });
  // }

  useEffect(() => {
    // updateCustomPrompt('basic').then(data => {
    //     console.log("updateCustomPrompt data", data);
    // });
    // deployCustomPrompt().then(data => {
    //     console.log("deployCustomPrompt data", data);
    // });
    // deleteCustomPrompt(7).then(data => {
    //     console.log("deleteCustomPrompt data", data);
    // });
    fetchCustomPrompt().then(data => {
      const promptDataDeployed = {
        basicSettingData: data?.basicSettingData ?
          [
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
            }
          ]
          : [],
        productSettingData: data?.productSettingData || [],
        customerServiceSettingData: data?.customerServiceSettingData || [],
      }
      sessionStorage.setItem('prompt-data-deployed', JSON.stringify(promptDataDeployed));
      if (data.basicSettingData.activated) {
        setEnabledDeploy(true);
      } else {
        setEnabledDeploy(false);
      }
      setPromptDataUpdateState(false);
    });
  }, [isDockOpen, promptDataUpdateState]);

  // useEffect(() => {
  //   if (promptData?.basicSettingData?.activated) {
  //     setEnabledDeploy(true);
  //   } else {
  //     setEnabledDeploy(false);
  //   }
  // }, [promptData]);

  return (
    <div style={{ width: isDockOpen ? '100%' : '0%', height: '100%', flexGrow: 1, flexShrink: 1 }}>
      {
        isModalVisible &&
        <div style={{ position: 'fixed', top: '0', left: '0', width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ConfirmModal
            title={'변경사항을 쇼핑몰에 배포하려면 SDK 설치가 필요합니다. 설치를 완료하셨나요?'}
            subText={'변경사항을 적용하지 않으면 작업 내용이 저장되지 않습니다. SDK 설치가 필요하다면 가이드를 참고해 주세요.'}
            submitFunc={() => {
              deployCustomPrompt().then(data => {
                console.log("deployCustomPrompt data", data);
              });
              setIsModalVisible(false);
            }}
            cancelFunc={() => window.open('https://waddlelab.notion.site/web-SDK-16d1f2d71bda808fb428f4a5c35159f1', "_blank")}
            setIsModalVisible={setIsModalVisible}
            confirmText={'네, 배포하기'}
            cancelText={'아니요, 설치 가이드로 이동'}
          />
        </div>
      }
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
        <img src={isDockOpen ? '/img/chatPreview/dock-open.png' : '/img/chatPreview/dock-close.png'} width={24} height={24} />
      </div>
      <div
        className={customPromptStyle.CustomPrompt__DockContainer}
        style={{ transform: isDockOpen ? 'translateX(0%)' : 'translateX(100%)', transition: 'all 0.3s ease-in-out' }}
      >
        <div style={{ width: '100%', height: 'fit-content', display: 'flex', justifyContent: 'space-between', padding: '12px 32px' }}>
          <div>
            <div style={{ width: '100%', height: 'fit-content', display: 'flex', alignItems: 'center' }}>
              <p className='h6 fc-gray-700'>커스텀 프롬프트 설정하기</p>
              <div className='spacing-4' />
              <div style={{ position: 'relative' }}>
                <img
                  src='/img/units/tooltip-icon-g300.png' width={24} height={24}
                  onMouseOver={() => { setShowTooltip(true) }}
                  onMouseLeave={() => { setShowTooltip(false) }}
                />
                {
                  showTooltip &&
                  <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', width: 'fit-content', backgroundColor: '#222', padding: '14px', borderRadius: '10px', boxShadow: '0 4px 20px 0 rgba(0, 0, 0, 0.25)', zIndex: 5 }}>
                    <p
                      className='h10 fc-gray-400'
                      style={{ width: '208px', wordBreak: 'keep-all', whiteSpace: 'pre-wrap' }}
                    >‘배포하기’를 눌러야 커스텀 프롬프트가 실제 프로덕트에 반영됩니다</p>
                  </div>
                }
              </div>
            </div>
            <p className='h12 fc-gray-500'>{totalPromptAmount}/15</p>
          </div>
          <div>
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
          </div>
        </div>
        <div
          style={{ width: '100%', height: 'fit-content', padding: '0px 32px' }}
        >
          <SquaredAccodianList
            accodianUIConfig={accodianUIConfig}
            mode={mode}
            setMode={setMode}
            setPromptDataUpdateState={setPromptDataUpdateState}
          />
        </div>
      </div>
    </div>
  )
}

export default CustomPrompt;