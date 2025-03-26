
import { useEffect, useState } from 'react';
import { SquaredAccodianList } from './Accodian';
import { fetchCustomPrompt } from '../../apis/api/experiments/api';
import { accodianConfig, customPromptDataInitial } from '../../data/promptData';

const CustomPrompt = () => {
  const [isDockOpen, setIsDockOpen] = useState(false);
  const [promptData, setPromptData] = useState();
  const [mode, setMode] = useState({
    basicSettingData: 'editor',
    productSettingData: 'editor',
    customerServiceSettingData: 'editor',
  });
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  const updatePromptData = (key, contentIndex = 0, newValue) => {
    setPromptData((prev) => {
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

  return (
    <>
      <div
        style={{ position: 'fixed', top: '12px', right: '32px', width: '24px', height: '24px', borderRadius: '4px', overflow: 'hidden' }}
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
      <div style={{ width: isDockOpen ? '50%' : '0px', minWidth: isDockOpen ? '505px' : '0px', height: '100%', transition: 'width 0.3s ease-in-out', borderLeft: '1px solid #e1e1e1' }}>
        <div style={{width: '100%', height: 'fit-content', display: 'flex', justifyContent: 'space-between', padding: '12px 32px'}}>
          <div>
            <div style={{width: '100%', height: 'fit-content', display: 'flex', alignItems: 'center'}}>
              <p className='h6 fc-gray-700'>커스텀 프롬프트 설정하기</p>
              <div className='spacing-4' />
              <img src='/img/units/tooltip-icon-g300.png' width={24} height={24} />
            </div>
            <p className='h12 fc-gray-500'>0/15</p>
          </div>
          <div>
            <button style={{width: '92px', height: '37px', borderRadius: '10px', background: '#e1e1e1', border: 'none'}}>
              <p className='h8 fc-gray-500'>배포하기 ▶︎</p>
            </button>
          </div>
        </div>
        <div style={{width: '100%', height: 'fit-content', padding: '0px 32px'}}>
          <SquaredAccodianList headerTitle='Custom Prompt' accodianConfig={accodianConfig} promptData={promptData} mode={mode} setMode={setMode} updatePromptData={updatePromptData} />
        </div>
      </div>
    </>
  )
}

export default CustomPrompt;