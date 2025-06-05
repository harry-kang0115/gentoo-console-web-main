import { useEffect, useState } from 'react';
import customPromptStyle from '../../style/customPrompt.module.scss';
import AddButton from '../Units/AddButton';
import Modal from '../Units/Modal';
import { PromptEditor } from './PromptEditor';
import { TEMPLATE_ICON_MAP } from '../../data/promptData';

export const CreatePromptModal = (props) => {
  const {
    editingPrompt,
    setEditingPrompt,
    updateEditingPrompt,
    resetEditingPrompt,
    isPromptModalOpen,
    closePromptModal,
    updateGuildlineMutation,
    basicGuideline,
  } = props;

  const isEditingPrompt = editingPrompt.type !== '';
  const [promptTemplates, setPromptTemplates] = useState([]);

  useEffect(() => {
    const fetchPromptTemplates = async () => {
      const response = await fetch('http://localhost:3000/api/custom-prompt-templates?locale=ko');
      const data = await response.json();
      setPromptTemplates(data.templates);
    };
    fetchPromptTemplates();
  }, []);

  const handlePromptDirectInput = () => {
    setEditingPrompt((prev) => ({
      ...prev,
      type: 'product',
    }));
  };

  return (
    <Modal
      isOpen={isPromptModalOpen}
      onClose={closePromptModal}
      height='800px'
      title={
        <>
          <img src='/img/units/onboarding-title.png' width={24} height={24} alt='test-title' />
          <p className='h4 fc-gray-700'>Add Agent Guide Line</p>
        </>
      }
      headerChildren={
        !isEditingPrompt && <AddButton text='직접 입력하기' onClick={handlePromptDirectInput} />
      }
    >
      {isEditingPrompt ? (
        <PromptEditor
          editingPrompt={editingPrompt}
          setEditingPrompt={setEditingPrompt}
          resetEditingPrompt={resetEditingPrompt}
          closePromptModal={closePromptModal}
          updateGuildlineMutation={updateGuildlineMutation}
          basicGuideline={basicGuideline}
        />
      ) : (
        <PromptTemplates
          promptTemplates={promptTemplates}
          updateEditingPrompt={updateEditingPrompt}
          basicGuideline={basicGuideline}
        />
      )}
    </Modal>
  );
};

export const PromptTemplates = (props) => {
  const { promptTemplates, updateEditingPrompt, basicGuideline } = props;
  const basicPromptTemplates = promptTemplates?.filter(
    (template) => template?.type === 'company' || template?.type === 'persona',
  );
  const csPromptTemplates = promptTemplates?.filter((template) => template?.type === 'cs');
  const productPromptTemplates = promptTemplates?.filter(
    (template) => template?.type === 'product',
  );

  const handleClickTemplate = async (template) => {
    const response = await fetch(
      `http://localhost:3000/api/custom-prompt-templates/${template.templateCode}?locale=ko`,
    );
    const templateData = await response.json();
    const isBasicGuidelineClicked =
      templateData?.type === 'company' || templateData?.type === 'persona';

    updateEditingPrompt({
      id: isBasicGuidelineClicked ? basicGuideline?.id : null,
      templateCode: templateData?.templateCode,
      type: templateData?.type,
      conditionText: templateData?.conditionText,
      exampleText: templateData?.exampleText,
      answerText: templateData?.answerText,
      slots: templateData?.slots,
    });
  };

  if (!promptTemplates) {
    return <div>No templates found</div>;
  }

  return (
    <div style={{ padding: '10px 24px' }}>
      <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
        Guide Line Template
      </p>
      <div className='spacing-16' />
      <p className='h7 fc-gray-600'>Create agent guidelines easily with our best templates</p>
      <div className='spacing-32' />
      <hr className='Divider' style={{ margin: '0 0 32px 0' }} />
      <div>
        <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
          Basic
        </p>
        <div className={customPromptStyle.TemplateCardGrid}>
          {basicPromptTemplates?.map((template, index) => (
            <TemplateCard
              key={index}
              templateCode={template?.templateCode}
              conditionText={template?.conditionText}
              onClick={() => handleClickTemplate(template)}
            />
          ))}
        </div>
      </div>
      <div className='spacing-16' />
      <div>
        <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
          Instructions
        </p>
        <div className={customPromptStyle.TemplateCardGrid}>
          {productPromptTemplates?.map((template, index) => (
            <TemplateCard
              key={index}
              templateCode={template?.templateCode}
              conditionText={template?.conditionText}
              onClick={() => handleClickTemplate(template)}
            />
          ))}
        </div>
      </div>
      <div className='spacing-16' />
      <div>
        <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
          FAQ
        </p>
        <div className={customPromptStyle.TemplateCardGrid}>
          {csPromptTemplates?.map((template, index) => (
            <TemplateCard
              key={index}
              templateCode={template?.templateCode}
              conditionText={template?.conditionText}
              onClick={() => handleClickTemplate(template)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export const TemplateCard = (props) => {
  const { conditionText, templateCode, onClick } = props;
  console.log('templateCode', templateCode);
  const iconSrc = TEMPLATE_ICON_MAP[templateCode] || TEMPLATE_ICON_MAP.default;

  return (
    <button type='button' className={customPromptStyle.TemplateCard} onClick={onClick}>
      <div className={customPromptStyle.TemplateCard__IconWrap}>
        <img src={iconSrc} width={20} height={20} alt='template-icon' />
      </div>
      <div className={customPromptStyle.TemplateCard__Content}>
        <p className={customPromptStyle.TemplateCard__Title}>{conditionText}</p>
      </div>
    </button>
  );
};
