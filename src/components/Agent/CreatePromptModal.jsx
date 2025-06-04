import { useEffect, useState } from 'react';
import customPromptStyle from '../../style/customPrompt.module.scss';
import AddButton from '../Units/AddButton';
import Modal from '../Units/Modal';
import { PromptEditor } from './PromptEditor';

export const CreatePromptModal = (props) => {
  const { isTestModalOpen, setIsTestModalOpen } = props;
  const [editingPrompt, setEditingPrompt] = useState({
    id: '',
    type: '',
    condition: '',
    exampleText: '',
    answer: '',
    slots: [],
  });
  const isEditingPrompt = editingPrompt.type !== '';
  const [promptTemplates, setPromptTemplates] = useState([]);
  const companyPromptTemplates = promptTemplates.filter((template) => template?.type === 'company');
  const csPromptTemplates = promptTemplates.filter((template) => template?.type === 'cs');
  const productPromptTemplates = promptTemplates.filter((template) => template?.type === 'product');

  useEffect(() => {
    const fetchPromptTemplates = async () => {
      const response = await fetch('http://localhost:3000/api/custom-prompt-templates?locale=ko');
      const data = await response.json();
      console.log('data', data);
      setPromptTemplates(data.data);
    };
    fetchPromptTemplates();
  }, []);

  const handlePromptDirectInput = () => {
    setEditingPrompt((prev) => ({
      ...prev,
      type: 'product',
    }));
  };

  const resetEditingPrompt = () => {
    setEditingPrompt({
      id: '',
      type: '',
      condition: '',
      exampleText: '',
      answer: '',
      slots: [],
    });
  };

  return (
    <Modal
      isOpen={isTestModalOpen}
      onClose={() => setIsTestModalOpen(false)}
      title={
        <>
          <img src='/img/units/onboarding-title.png' width={24} height={24} alt='test-title' />
          <p className='h4 fc-gray-700'>프롬프트 추가하기</p>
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
        />
      ) : (
        <PromptTemplates
          companyPromptTemplates={companyPromptTemplates}
          csPromptTemplates={csPromptTemplates}
          productPromptTemplates={productPromptTemplates}
          setEditingPrompt={setEditingPrompt}
        />
      )}
    </Modal>
  );
};

export const PromptTemplates = (props) => {
  const { companyPromptTemplates, csPromptTemplates, productPromptTemplates, setEditingPrompt } =
    props;

  const handleClickTemplate = async (template) => {
    const response = await fetch(
      `http://localhost:3000/api/custom-prompt-templates/${template.id}`,
    );
    const templateData = await response.json();

    setEditingPrompt({
      id: templateData?.data?.id,
      type: templateData?.data?.type,
      condition: templateData?.data?.conditionText,
      exampleText: templateData?.data?.exampleText,
      answer: templateData?.data?.answer,
      slots: templateData?.data?.slots,
    });
  };

  return (
    <div style={{ padding: '10px 24px' }}>
      <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
        프롬프트 템플릿
      </p>
      <div className='spacing-16' />
      <p className='h7 fc-gray-600'>프롬프트 템플릿으로 쉽게 작성해보세요.</p>
      <div className='spacing-32' />
      <hr className='Divider' style={{ margin: '0 0 32px 0' }} />
      <div>
        <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
          Company
        </p>
        <div className={customPromptStyle.TemplateCardGrid}>
          {companyPromptTemplates?.map((template, index) => (
            <TemplateCard
              key={index}
              conditionText={template?.conditionText}
              onClick={() => handleClickTemplate(template)}
            />
          ))}
        </div>
      </div>
      <div className='spacing-16' />
      <div>
        <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
          Product
        </p>
        <div className={customPromptStyle.TemplateCardGrid}>
          {productPromptTemplates?.map((template, index) => (
            <TemplateCard
              key={index}
              conditionText={template?.conditionText}
              onClick={() => handleClickTemplate(template)}
            />
          ))}
        </div>
      </div>
      <div className='spacing-16' />
      <div>
        <p className='h5 fc-gray-700' style={{ fontWeight: 700 }}>
          CS
        </p>
        <div className={customPromptStyle.TemplateCardGrid}>
          {csPromptTemplates?.map((template, index) => (
            <TemplateCard
              key={index}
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
  const { conditionText, onClick } = props;
  return (
    <button type='button' className={customPromptStyle.TemplateCard} onClick={onClick}>
      <div className={customPromptStyle.TemplateCard__IconWrap}>
        <img src='/img/units/sparkles.png' width={20} height={20} alt='sparkles' />
      </div>
      <div className={customPromptStyle.TemplateCard__Content}>
        <p className={customPromptStyle.TemplateCard__Title}>{conditionText}</p>
      </div>
    </button>
  );
};
