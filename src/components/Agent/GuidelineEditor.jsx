import { useEffect, useState, useRef } from 'react';
import unitsStyle from '../../style/units.module.css';
import { ApplyButton } from '../Units/ApplyButton';
import { CancelButton } from '../Units/CancelButton';
import { Select } from '../Units/Select';
import { switchGuidelineTypeForMutation } from '../../apis/api/utils';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { handleSendGuidelineUpdate, handleSendResetQuery } from '../../apis/api/guildlines/utils';

const INITIAL_PROMPT_INPUT = {
  id: '',
  type: '',
  condition: '',
  answer: '',
  activated: true,
  templateCode: '',
};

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
  const { editingPrompt, closePromptModal, updateGuidelineMutation, basicGuideline, isOverGuidelineCountLimit, isEditingGuideline, setIsEditingGuideline } = props;
  console.log('[GuidelineEditor] editingPrompt', editingPrompt);
  const [promptInput, setPromptInput] = useState(() => ({
    id: editingPrompt?.id,
    type: editingPrompt?.type,
    condition: editingPrompt?.conditionText,
    answer: editingPrompt?.exampleText,
    activated: true,
    templateCode: editingPrompt?.templateCode,
  }));
  const [contentStream, setContentStream] = useState('');
  const [titleStream, setTitleStream] = useState('');
  const promptInputRef = useRef(promptInput);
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

  useEffect(() => {
    console.log('[GuidelineEditor] editingPrompt useEffect', editingPrompt);
    setPromptInput({
      id: editingPrompt?.id || '',
      type: editingPrompt?.type || 'product',
      condition: editingPrompt?.conditionText || '',
      answer: editingPrompt?.exampleText || '',
      activated: true,
      templateCode: editingPrompt?.templateCode || '',
    });
  }, [editingPrompt]);

  // const handleChangeEditorTextArea = (e) => {
  //   const { id, value } = e.target;
  //   setPromptInput({ ...promptInput, [id]: value });
  // };
  const handleChangeEditorTextArea = (e) => {
    const { id, value } = e.target;
    setPromptInput((prev) => {
      if (prev[id] === value) return prev; // 동일한 값이면 무시
      return { ...prev, [id]: value };
    });
  };
  // const handleChangeEditorTextArea = (e) => {
  //   const { id, value } = e.target;
  //   setPromptInput((prev) => {
  //     if (prev[id] === value) return prev;

  //     const updated = { ...prev, [id]: value };

  //     // guideline update to agent
  //     const iframe = document.getElementById('chat-preview-mobile');
  //     if (iframe) {
  //       iframe.contentWindow.postMessage({
  //         type: 'guidelineUpdate',
  //         content: id === 'answer' ? value : updated.answer,
  //         condition: id === 'condition' ? value : updated.condition,
  //       }, '*');
  //     }

  //     return updated;
  //   });
  // };

  // const handleSendGuidelineUpdate = () => {
  //   const iframe = document.getElementById('chat-preview-mobile');
  //   if (iframe) {
  //     iframe.contentWindow.postMessage({
  //       type: 'guidelineUpdate',
  //       id: promptInput.id,
  //       content: promptInput.answer,
  //       title: promptInput.condition,
  //     }, '*');
  //   }
  // };

  const handleSaveEditor = () => {
    const promptSettinType = switchGuidelineTypeForMutation(promptInput?.type);
    const payload = {
      ...promptInput,
      activated: true,
    };
    
    updateGuidelineMutation.mutate({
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

  // useEffect(() => {
  //   const iframe = document.getElementById('chat-preview-mobile');
  //   if (iframe && (promptInput?.answer || promptInput?.condition)) {
  //     iframe.contentWindow.postMessage({
  //       type: 'guidelineUpdate',
  //       content: promptInput.answer,
  //       condition: promptInput.condition,
  //     }, '*');
  //   }
  // }, [promptInput.answer, promptInput.condition]);

  useEffect(() => {
    promptInputRef.current = promptInput;
  }, [promptInput]);

  useEffect(() => {
    const handler = (event) => {
      if (event.data.guidelineIntent && event.data.guidelineIntent !== 'none') {
        setPromptInput((prev) => ({
          ...prev,
          answer: '',
          condition: '',
        }));
      }
      if (event.data.type === 'guidelineContent') {
        setPromptInput((prev) => ({
          ...prev,
          answer: prev.answer + event.data.content,
        }));
      }
      if (event.data.type === 'guidelineTitle') {
        setPromptInput((prev) => ({
          ...prev,
          condition: prev.condition + event.data.title,
        }));
      }
      if (event.data.type === 'streamEnd') {
        handleSendGuidelineUpdate(promptInputRef.current);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  // useEffect(() => {
  //   if (contentStream) {
  //     setPromptInput((prev) => ({
  //       ...prev,
  //       answer: contentStream,
  //     }));
  //   }
  // }, [contentStream]);

  // useEffect(() => {
  //   if (titleStream) {
  //     setPromptInput((prev) => ({
  //       ...prev,
  //       condition: titleStream,
  //     }));
  //   }
  // }, [titleStream]);

  // useEffect(() => {
  //   if (contentStream) {
  //     setPromptInput((prev) => {
  //       if (prev.answer === contentStream) return prev; // 값이 같으면 업데이트 안 함
  //       return {
  //         ...prev,
  //         answer: contentStream,
  //       };
  //     });
  //   }
  // }, [contentStream]);

  // useEffect(() => {
  //   if (titleStream) {
  //     setPromptInput((prev) => {
  //       if (prev.condition === titleStream) return prev;
  //       return {
  //         ...prev,
  //         condition: titleStream,
  //       };
  //     });
  //   }
  // }, [titleStream]);

  return (
    <div style={{ position: 'relative' }}>
      {!isBasicGuideline && (
        <TemplateGuidelineEditor
          promptInput={promptInput}
          handleChangeEditorTextArea={handleChangeEditorTextArea}
          handleChangePromptType={handleChangePromptType}
          contentTitle={contentTitle}
          contentPlaceholder={contentPlaceholder}
          closePromptModal={closePromptModal}
          enableSave={enableSave}
          handleSaveEditor={handleSaveEditor}
          isOverGuidelineCountLimit={isOverGuidelineCountLimit}
          isEditingGuideline={isEditingGuideline}
        />
      )}
      <div className='spacing-12' />
      <BasicGuidelineEditor
        promptInput={promptInput}
        handleChangeEditorTextArea={handleChangeEditorTextArea}
        handleChangePromptType={handleChangePromptType}
        contentTitle={contentTitle}
        contentPlaceholder={contentPlaceholder}
        closePromptModal={closePromptModal}
        enableSave={enableSave}
        handleSaveEditor={handleSaveEditor}
        setPromptInput={setPromptInput}
        setContentStream={setContentStream}
        setTitleStream={setTitleStream}
        isOverGuidelineCountLimit={isOverGuidelineCountLimit}
        isEditingGuideline={isEditingGuideline}
        setIsEditingGuideline={setIsEditingGuideline}
      />
    </div>
  );
};

const TemplateGuidelineEditor = (props) => {
  const { t } = useTranslation();
  const { promptInput, handleChangeEditorTextArea, handleChangePromptType, contentTitle, contentPlaceholder, closePromptModal, enableSave, handleSaveEditor, isOverGuidelineCountLimit, isEditingGuideline } = props;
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
        value={isOverGuidelineCountLimit && !isEditingGuideline ? '' : promptInput?.condition}
        className={`${unitsStyle.SquaredAccodianList__Textarea} ${isOverGuidelineCountLimit && !isEditingGuideline ? unitsStyle.SquaredAccodianList__Textarea__disabled : ''}`}
        style={{ height: '45px', resize: 'none' }}
        onChange={handleChangeEditorTextArea}
        maxLength='100'
        onBlur={() => handleSendGuidelineUpdate(promptInput)}
        disabled={isOverGuidelineCountLimit && !isEditingGuideline}
      />
    </>
  )
}

const BasicGuidelineEditor = (props) => {
  const navigate = useNavigate();
  const { 
    promptInput, 
    handleChangeEditorTextArea, 
    handleChangePromptType, 
    contentTitle, 
    contentPlaceholder, 
    closePromptModal, 
    enableSave, 
    handleSaveEditor, 
    setPromptInput, 
    setContentStream, 
    setTitleStream, 
    isOverGuidelineCountLimit,
    isEditingGuideline,
    setIsEditingGuideline,
  } = props;
  return (
    <>
      <p className='h6 fc-gray-700' style={{ fontWeight: 700 }}>
        {contentTitle}
      </p>
      <div className='spacing-12' />
      <textarea
        id={CONFIG.answer.label}
        placeholder={contentPlaceholder}
        value={isOverGuidelineCountLimit && !isEditingGuideline ? '' : promptInput?.answer}
        className={`${unitsStyle.SquaredAccodianList__Textarea} ${isOverGuidelineCountLimit && !isEditingGuideline ? unitsStyle.SquaredAccodianList__Textarea__disabled : ''}`}
        style={{ height: '250px', resize: 'none' }}
        onChange={handleChangeEditorTextArea}
        maxLength='500'
        onBlur={() => handleSendGuidelineUpdate(promptInput)}
        disabled={isOverGuidelineCountLimit && !isEditingGuideline}
      />
      <div className='spacing-16' />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
        <CancelButton onClick={() => {
          setPromptInput({ ...INITIAL_PROMPT_INPUT });
          setContentStream('');
          setTitleStream('');
          handleSendResetQuery();
          navigate('/home?mode=agent');
        }} />
        <ApplyButton 
          enableSave={enableSave}
          isOverGuidelineCountLimit={isOverGuidelineCountLimit && !isEditingGuideline}
          onClick={() => {
          handleSaveEditor();
          setPromptInput({ ...INITIAL_PROMPT_INPUT });
          setContentStream('');
          setTitleStream('');
          handleSendResetQuery();
          setIsEditingGuideline(false);
          navigate('/home?mode=agent');
        }} />
      </div>
    </>
  )
}