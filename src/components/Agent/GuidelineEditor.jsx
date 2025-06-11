import { useState } from 'react';
import unitsStyle from '../../style/units.module.css';
import { ApplyButton } from '../Units/ApplyButton';
import { CancelButton } from '../Units/CancelButton';
import { Select } from '../Units/Select';
import { switchGuildlineTypeForMutation } from '../../apis/api/utils';
import { useTranslation } from 'react-i18next';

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
∙ It's a product that can be useful for all age groups!`,
    height: '220px',
    visible: true,
    textLimit: 300,
  },
};

const options = [
  { value: 'product', label: 'Product' },
  { value: 'cs', label: 'CS' },
];

export const GuidelineEditor = (props) => {
  const { t } = useTranslation();
  const { editingPrompt, closePromptModal, updateGuildlineMutation, basicGuideline } = props;
  const [promptInput, setPromptInput] = useState({
    id: editingPrompt?.id,
    type: editingPrompt?.type,
    condition: editingPrompt?.conditionText,
    answer: editingPrompt?.exampleText,
    activated: true,
  });
  const enableSave = promptInput?.condition && promptInput?.answer;
  const isBasicGuideline = promptInput?.type === 'company' || promptInput?.type === 'persona';
  const contentTitle = isBasicGuideline
    ? promptInput?.type === 'company'
      ? t('customPrompt.companyIntro')
      : t('customPrompt.persona')
    : t('customPrompt.content');
  const contentPlaceholder = isBasicGuideline
    ? promptInput?.type === 'company'
      ? t('customPrompt.companyContentPlaceholder')
      : t('customPrompt.personaContentPlaceholder')
    : t('customPrompt.editorContentPlaceholder');

  const handleChangeEditorTextArea = (e) => {
    const { id, value } = e.target;
    setPromptInput({ ...promptInput, [id]: value });
  };

  const handleSaveEditor = () => {
    const promptSettinType = switchGuildlineTypeForMutation(promptInput?.type);
    const payload = {
      ...promptInput,
      activated: true,
    };
    updateGuildlineMutation.mutate({
      type: promptSettinType,
      payload,
      prevIntroducton: basicGuideline?.introduction,
      prevPersona: basicGuideline?.persona,
    });
  };

  const handleChangePromptType = (type) => {
    setPromptInput((prev) => ({
      ...prev,
      type,
    }));
  };

  return (
    <div style={{ position: 'relative' }}>
      {!isBasicGuideline && (
        <>
          <p className='h6 fc-gray-700' style={{ fontWeight: 700 }}>
            {t('customPrompt.category')}
          </p>
          <div className='spacing-12' />
          <Select options={options} value={promptInput?.type} onChange={handleChangePromptType} />
          <div className='spacing-12' />
          <p className='h6 fc-gray-700' style={{ fontWeight: 700 }}>
            {t('customPrompt.title')}
          </p>
          <div className='spacing-12' />
          <textarea
            id={CONFIG.condition.label}
            placeholder={t('customPrompt.editorTitlePlaceholder')}
            value={promptInput?.condition}
            className={`${unitsStyle.SquaredAccodianList__Textarea} textarea`}
            style={{ height: '45px', resize: 'none' }}
            onChange={handleChangeEditorTextArea}
            maxLength='100'
          />
        </>
      )}
      <div className='spacing-12' />
      <p className='h6 fc-gray-700' style={{ fontWeight: 700 }}>
        {contentTitle}
      </p>
      <div className='spacing-12' />
      <textarea
        id={CONFIG.answer.label}
        placeholder={contentPlaceholder}
        value={promptInput?.answer}
        className={`${unitsStyle.SquaredAccodianList__Textarea} textarea`}
        style={{ height: '250px', resize: 'none' }}
        onChange={handleChangeEditorTextArea}
        maxLength='500'
      />
      <div className='spacing-16' />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
        <CancelButton onClick={closePromptModal} />
        <ApplyButton enableSave={enableSave} onClick={handleSaveEditor} />
      </div>
    </div>
  );
};
