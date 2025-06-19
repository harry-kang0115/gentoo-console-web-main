import { useEffect, useState } from 'react';
import customPromptStyle from '../../style/customPrompt.module.scss';
import AddButton from '../Units/AddButton';
import Modal from '../Units/Modal';
import { GuidelineEditor } from './GuidelineEditor';
import { TEMPLATE_ICON_MAP } from '../../data/promptData';
import {
  fetchGuildlineTemplates,
  fetchGuildlineTemplateDetail,
} from '../../apis/api/guildlines/api';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { handleSendGuidelineUpdate } from '../../apis/api/guildlines/utils';

const DEFAULT_TEMPLATE = {
  id: 0,
  templateCode: '',
  type: '',
  conditionText: '',
  slots: [],
};

export const CreateGuidelineModal = (props) => {
  const {
    editingPrompt,
    setEditingPrompt,
    updateEditingPrompt,
    isPromptModalOpen,
    closePromptModal,
    updateGuildlineMutation,
    basicGuideline,
    isAdminMode,
    setIsAdminMode,
  } = props;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEditingPrompt = editingPrompt.type !== '';
  const [promptTemplates, setPromptTemplates] = useState([DEFAULT_TEMPLATE]);
  useEffect(() => {
    const fetchTemplates = async () => {
      const response = await fetchGuildlineTemplates();
      setPromptTemplates(response);
    };
    fetchTemplates();
  }, []);

  const handlePromptDirectInput = () => {
    setEditingPrompt((prev) => ({
      ...prev,
      id: null,
      type: 'product',
    }));
    closePromptModal();
    setIsAdminMode(true);
    navigate('/home?mode=admin');
  };

  return (
    <Modal
      isOpen={isPromptModalOpen}
      onClose={closePromptModal}
      height='800px'
      title={
        <>
          <img src='/img/units/onboarding-title.png' width={24} height={24} alt='test-title' />
          <p className='h4 fc-gray-700'>{t('customPrompt.addGuidelines')}</p>
        </>
      }
      headerChildren={
        !isEditingPrompt && (
          <AddButton text={t('customPrompt.directInput')} onClick={handlePromptDirectInput} />
        )
      }
    >
      {/* {isEditingPrompt ? (
        <GuidelineEditor
          editingPrompt={editingPrompt}
          setEditingPrompt={setEditingPrompt}
          closePromptModal={closePromptModal}
          updateGuildlineMutation={updateGuildlineMutation}
          basicGuideline={basicGuideline}
          isAdminMode={isAdminMode}
        />
      ) : (
        <PromptTemplates
          promptTemplates={promptTemplates}
          updateEditingPrompt={updateEditingPrompt}
          basicGuideline={basicGuideline}
        />
      )} */}
      <PromptTemplates
        promptTemplates={promptTemplates}
        updateEditingPrompt={updateEditingPrompt}
        basicGuideline={basicGuideline}
        closePromptModal={closePromptModal}
        setIsAdminMode={setIsAdminMode}
      />
    </Modal>
  );
};

export const PromptTemplates = (props) => {
  const { promptTemplates, updateEditingPrompt, basicGuideline, closePromptModal, setIsAdminMode } = props;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const basicPromptTemplates = promptTemplates?.filter(
    (template) => template?.type === 'company' || template?.type === 'persona',
  );
  const csPromptTemplates = promptTemplates?.filter((template) => template?.type === 'cs');
  const productPromptTemplates = promptTemplates?.filter(
    (template) => template?.type === 'product',
  );

  const handleClickTemplate = async (template) => {
    const templateData = await fetchGuildlineTemplateDetail(template.templateCode);
    const isBasicGuidelineClicked =
      templateData?.type === 'company' || templateData?.type === 'persona';
    handleSendGuidelineUpdate(templateData);
    updateEditingPrompt({
      id: isBasicGuidelineClicked ? basicGuideline?.id : null,
      templateCode: templateData?.templateCode,
      type: templateData?.type,
      conditionText: templateData?.conditionText,
      exampleText: templateData?.exampleText,
      answerText: templateData?.answerText,
      slots: templateData?.slots,
    });
    closePromptModal();
    setIsAdminMode(true);
    navigate('/home?mode=admin');
  };

  if (!promptTemplates) {
    return <div>No templates found</div>;
  }

  return (
    <div style={{ padding: '10px 24px' }}>
      <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
        {t('customPrompt.guidelineTemplate')}
      </p>
      <div className='spacing-16' />
      <p className='h7 fc-gray-600'>{t('customPrompt.templateDesc')}</p>
      <div className='spacing-32' />
      <hr className='Divider' style={{ margin: '0 0 32px 0' }} />
      {/* <div>
        <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
          기본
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
      </div> */}
      {/* <div className='spacing-16' /> */}
      <div>
        <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
          {t('customPrompt.conversationGuide')}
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
          {t('customPrompt.faq')}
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
  const iconSrc = TEMPLATE_ICON_MAP[templateCode] || TEMPLATE_ICON_MAP.default;

  return (
    <button
      type='button'
      className={`${customPromptStyle.TemplateCard} bg-hover-gray`}
      onClick={onClick}
    >
      <div className={customPromptStyle.TemplateCard__IconWrap}>
        <img src={iconSrc} width={22} height={22} alt='template-icon' />
      </div>
      <div className={customPromptStyle.TemplateCard__Content}>
        <p className={customPromptStyle.TemplateCard__Title}>{conditionText}</p>
      </div>
    </button>
  );
};
