import { useState } from 'react';
import unitsStyle from '../../style/units.module.css';
import { ApplyButton } from '../Units/ApplyButton';
import { CancelButton } from '../Units/CancelButton';
import { Select } from '../Units/Select';
import { updateCustomPrompt } from '../../apis/api/experiments/api';

const CONFIG = {
  condition: {
    label: 'condition',
    placeholder: 'Is this product only for kids?',
    visible: true,
    textLimit: 100,
  },
  answer: {
    label: 'answer',
    placeholder: `Penguin Switch is suitable for both children and adults, offering a variety of games.
∙ Why recommend it for adults: Not only popular games like Penguin Run and Penguin Jump, but also fitness games are available.
∙ It’s a product that can be useful for all age groups!`,
    height: '220px',
    visible: true,
    textLimit: 300,
  },
};

const options = [
  { value: 'company', label: 'Company' },
  { value: 'persona', label: 'Persona' },
  { value: 'cs', label: 'CS' },
  { value: 'product', label: 'Product' },
];

export const PromptEditor = (props) => {
  const { editingPrompt, setEditingPrompt, resetEditingPrompt, closePromptModal } = props;
  const [promptInput, setPromptInput] = useState({
    id: null,
    type: editingPrompt?.type,
    condition: editingPrompt?.conditionText,
    answer: editingPrompt?.exampleText,
    activated: true,
  });
  const enableSave = promptInput?.condition && promptInput?.answer;

  const handleChangeEditorTextArea = (e) => {
    const { id, value } = e.target;
    const trimmedValue = value.trim();

    if (trimmedValue.length > CONFIG[id].textLimit) {
      return;
    }

    setPromptInput({ ...promptInput, [id]: trimmedValue });
  };

  const handleSaveEditor = () => {
    const switchType = (type) => {
      switch (type) {
        case 'company':
          return 'basicSettingData';
        case 'persona':
          return 'basicSettingData';
        case 'product':
          return 'productSettingData';
        case 'cs':
          return 'customerServiceSettingData';
      }
    };
    const promptSettinType = switchType(promptInput?.type);
    const prevPromptDeployed = JSON.parse(sessionStorage.getItem('prompt-data-deployed'));
    const isEditingNewPrompt = promptSettinType !== 'basicSettingData' && promptInput.id === null;
    const isEditingBasicPrompt = promptSettinType === 'basicSettingData';
    const basicSettingDataPromptId = prevPromptDeployed?.basicSettingData[0]?.id;
    const editingIndex = prevPromptDeployed[promptSettinType].findIndex((prompt) => {
      if (isEditingBasicPrompt) {
        return prompt.type === promptInput.type;
      }
      return prompt.id === promptInput.id;
    });

    let payload = {
      ...promptInput,
      activated: true,
    };

    if (isEditingNewPrompt) {
      prevPromptDeployed[promptSettinType].push(payload);
    } else if (editingIndex !== -1) {
      payload = isEditingBasicPrompt
        ? {
            ...prevPromptDeployed[promptSettinType][editingIndex],
            ...payload,
            id: basicSettingDataPromptId,
          }
        : {
            ...prevPromptDeployed[promptSettinType][editingIndex],
            ...payload,
          };
      prevPromptDeployed[promptSettinType][editingIndex] = payload;
    }

    sessionStorage.setItem('prompt-data-deployed', JSON.stringify(prevPromptDeployed));
    updateCustomPrompt(promptSettinType, payload);

    closePromptModal();
  };

  const handleChangePromptType = (type) => {
    setEditingPrompt((prev) => ({
      ...prev,
      type,
    }));
  };

  return (
    <div>
      <Select options={options} value={promptInput?.type} onChange={handleChangePromptType} />
      <div className='spacing-16' />
      <textarea
        id={CONFIG.condition.label}
        placeholder={CONFIG.condition.placeholder}
        value={promptInput?.condition}
        className={`${unitsStyle.SquaredAccodianList__Textarea} textarea`}
        style={{ height: '45px', resize: 'none' }}
        onChange={handleChangeEditorTextArea}
        maxLength='100'
      />
      <div className='spacing-16' />
      <textarea
        id={CONFIG.answer.label}
        placeholder={CONFIG.answer.placeholder}
        value={promptInput?.answer}
        className={`${unitsStyle.SquaredAccodianList__Textarea} textarea`}
        style={{ height: '300px', resize: 'none' }}
        onChange={handleChangeEditorTextArea}
        maxLength='300'
      />
      <div className='spacing-16' />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
        <CancelButton onClick={resetEditingPrompt} />
        <ApplyButton enableSave={enableSave} onClick={handleSaveEditor} />
      </div>
    </div>
  );
};
