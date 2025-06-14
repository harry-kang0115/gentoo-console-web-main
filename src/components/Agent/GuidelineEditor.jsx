import { useEffect, useState } from 'react';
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
  const { editingPrompt, closePromptModal, updateGuildlineMutation, basicGuideline, isAdminMode } = props;
  const [promptInput, setPromptInput] = useState({
    id: editingPrompt?.id,
    type: editingPrompt?.type,
    condition: editingPrompt?.conditionText,
    answer: editingPrompt?.exampleText,
    activated: true,
  });
  const [contentStream, setContentStream] = useState('');
  const [titleStream, setTitleStream] = useState('');
  const enableSave = promptInput?.condition && promptInput?.answer;
  const isBasicGuideline = promptInput?.type === 'company' || promptInput?.type === 'persona';
  const contentTitle = isBasicGuideline
  ? promptInput?.type === 'company'
  ? t('customPrompt.companyIntro')
  : t('customPrompt.persona')
  : t('customPrompt.content');
  const contentPlaceholder = isBasicGuideline
  ? promptInput?.type === 'company'
  ? t('customPrompt.addCompanyIntro')
  : t('customPrompt.addPersonaIntro')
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
  
  useEffect(() => {
    const handler = (event) => {
      if (event.data.type === 'guidelineContent') {
        console.log('event.data.content @ GuidelineEditor', event.data.content);
        setContentStream((prev) => {
          const newContent = prev + event.data.content;
          setPromptInput((old) => ({
            ...old,
            answer: newContent,
          }));
          return newContent;
        });
      }
      if (event.data.type === 'guidelineTitle') {
        console.log('event.data.title @ GuidelineEditor', event.data.title);
        setTitleStream((prev) => {
          const newTitle = prev + event.data.title;
          setPromptInput((old) => ({
            ...old,
            condition: newTitle,
          }));
          return newTitle;
        });
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);
  
  return (
    <div style={{ position: 'relative' }}>
      {!isBasicGuideline && (
        <TemplateGuidelineEditor promptInput={promptInput} handleChangeEditorTextArea={handleChangeEditorTextArea} contentTitle={contentTitle} contentPlaceholder={contentPlaceholder} closePromptModal={closePromptModal} enableSave={enableSave} handleSaveEditor={handleSaveEditor} />
      )}
      <div className='spacing-12' />
      <BasicGuidelineEditor promptInput={promptInput} handleChangeEditorTextArea={handleChangeEditorTextArea} handleChangePromptType={handleChangePromptType} contentTitle={contentTitle} contentPlaceholder={contentPlaceholder} closePromptModal={closePromptModal} enableSave={enableSave} handleSaveEditor={handleSaveEditor} />
    </div>
  );
};

const TemplateGuidelineEditor = (props) => {
  const { t } = useTranslation();
  const { promptInput, handleChangeEditorTextArea, handleChangePromptType, contentTitle, contentPlaceholder, closePromptModal, enableSave, handleSaveEditor } = props;
  return (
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
        className={`${unitsStyle.SquaredAccodianList__Textarea}`}
        style={{ height: '45px', resize: 'none' }}
        onChange={handleChangeEditorTextArea}
        maxLength='100'
      />
    </>
  )
}

const BasicGuidelineEditor = (props) => {
  const { promptInput, handleChangeEditorTextArea, handleChangePromptType, contentTitle, contentPlaceholder, closePromptModal, enableSave, handleSaveEditor } = props;
  return (
    <>
     <p className='h6 fc-gray-700' style={{ fontWeight: 700 }}>
        {contentTitle}
      </p>
      <div className='spacing-12' />
      <textarea
        id={CONFIG.answer.label}
        placeholder={contentPlaceholder}
        value={promptInput?.answer}
        className={`${unitsStyle.SquaredAccodianList__Textarea}`}
        style={{ height: '250px', resize: 'none' }}
        onChange={handleChangeEditorTextArea}
        maxLength='500'
      />
      <div className='spacing-16' />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
        <CancelButton onClick={closePromptModal} />
        <ApplyButton enableSave={enableSave} onClick={handleSaveEditor} />
      </div>
    </>
  )
}