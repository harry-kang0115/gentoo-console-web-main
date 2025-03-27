
import { useEffect, useState } from 'react';
import { SquaredAccodianList } from './Accodian';
import { deployCustomPrompt, fetchCustomPrompt } from '../../apis/api/experiments/api';
import { accodianConfig, customPromptDataInitial } from '../../data/promptData';
import customPromptStyle from '../../style/customPrompt.module.scss';
const CustomPrompt = () => {
  const [isDockOpen, setIsDockOpen] = useState(false);
  const [promptData, setPromptData] = useState();
  const [enabledDeploy, setEnabledDeploy] = useState(false);
  const [mode, setMode] = useState({
    basicSettingData: 'editor',
    productSettingData: 'editor',
    customerServiceSettingData: 'editor',
  });
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const updatePromptData = (key, contentIndex = 0, newValue) => {
    setPromptData((prev) => {
        console.log('updatePromptDataaaa', key, contentIndex, newValue, prev);
        if (!prev || !prev.hasOwnProperty(key)) return { ...prev, [key]: newValue };

        let isChanged;
        if (Array.isArray(prev[key]) && Array.isArray(newValue)) {
            isChanged = JSON.stringify(prev[key]) !== JSON.stringify(newValue);
        } else if (typeof prev[key] === 'object' && prev[key] !== null) {
            isChanged = JSON.stringify(prev[key]) !== JSON.stringify(newValue);
        } else {
            isChanged = prev[key] !== newValue;
        }

        if (isChanged) {
            setUnsavedChanges(true);
        }

        console.log('update result', {
            ...prev,
            [key]: newValue,
        });

        return {
            ...prev,
            [key]: newValue,
        };
    });
  }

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
      const newMode = { ...mode };
  
      if (data.basicSettingData) {
          updatePromptData('basicSettingData', 0, data.basicSettingData);
          newMode.basicSettingData = 'list';
      } else if (data.basicSettingData === null) {
        updatePromptData('basicSettingData', 0, customPromptDataInitial.basicSettingData);
        newMode.basicSettingData = 'editor';
      }
      if (data.productSettingData.length > 0) {
        console.log('data.productSettingData', data.productSettingData);
          updatePromptData('productSettingData', 0, data.productSettingData); // array
          newMode.productSettingData = 'list';
      } else if (data.productSettingData === null) {
        newMode.productSettingData = 'editor';
      }
      if (data.customerServiceSettingData.length > 0) {
          updatePromptData('customerServiceSettingData', 0, data.customerServiceSettingData); // array
          newMode.customerServiceSettingData = 'list';
      } else if (data.customerServiceSettingData === null) {
        newMode.customerServiceSettingData = 'editor';
      }
  
      setMode(newMode);
  });
  
    // const partnerId = sessionStorage.getItem('ptid');
    // const chatbotId = sessionStorage.getItem('cbid');
    // fetchExperimentInfo(partnerId, chatbotId).then(data => {
    //     console.log("fetchExperimentInfo data", data);
    // });
    // updateExperimentInfo(partnerId, chatbotId, {}, {
    //     payload: {
    //         'customPrompt': {
    //             value: true,
    //             activated: true,
    //         }
    //     }
    // })
}, [isDockOpen]);

useEffect(() => {
  if (promptData?.basicSettingData?.activated) {
    setEnabledDeploy(true);
  } else {
    setEnabledDeploy(false);
  }
}, [promptData]);

  return (
    <div style={{width: isDockOpen ? '100%' : '0%', height: '100%', flexGrow: 1, flexShrink: 1}}>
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
        <div style={{width: '100%', height: 'fit-content', display: 'flex', justifyContent: 'space-between', padding: '12px 32px'}}>
          <div>
            <div style={{width: '100%', height: 'fit-content', display: 'flex', alignItems: 'center'}}>
              <p className='h6 fc-gray-700'>커스텀 프롬프트 설정하기</p>
              <div className='spacing-4' />
              <div style={{position: 'relative'}}>
                <img 
                  src='/img/units/tooltip-icon-g300.png' width={24} height={24} 
                  onMouseOver={() => {setShowTooltip(true)}}
                  onMouseLeave={() => {setShowTooltip(false)}}
                />
                {
                  showTooltip &&
                  <div style={{position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', width: 'fit-content', backgroundColor: '#222', padding: '14px', borderRadius: '10px', boxShadow: '0 4px 20px 0 rgba(0, 0, 0, 0.25)', zIndex: 5}}>
                    <p 
                      className='h10 fc-gray-400'
                      style={{width: '208px', wordBreak: 'keep-all', whiteSpace: 'pre-wrap'}}
                    >‘배포하기’를 눌러야 커스텀 프롬프트가 실제 프로덕트에 반영됩니다</p>
                  </div>
                }
              </div>
            </div>
            <p className='h12 fc-gray-500'>{1 + promptData?.productSettingData?.length + promptData?.customerServiceSettingData?.length || 0}/15</p>
          </div>
          <div>
            <button 
              className={enabledDeploy ? customPromptStyle.CustomPrompt__Button__deploy : customPromptStyle.CustomPrompt__Button__deploy__disabled}
              onClick={() => {
                console.log("promptData @CustomPrompt", promptData);
                if (enabledDeploy) {
                  deployCustomPrompt().then(data => {
                    console.log("deployCustomPrompt data", data);
                  });
                }
              }}
            >
              <p className={enabledDeploy ? 'h8 fc-white' : 'h8 fc-gray-500'}>배포하기 ▶︎</p>
            </button>
          </div>
        </div>
        <div 
          style={{width: '100%', height: 'fit-content', padding: '0px 32px'}}
        >
          <SquaredAccodianList headerTitle='Custom Prompt' accodianConfig={accodianConfig} promptData={promptData} mode={mode} setMode={setMode} updatePromptData={updatePromptData} />
        </div>
      </div>
    </div>
  )
}

export default CustomPrompt;