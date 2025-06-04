import { useEffect, useState } from 'react';
import Modal from '../Units/Modal';
import AddButton from '../Units/AddButton';
import customPromptStyle from '../../style/customPrompt.module.scss';

export const PromptTemplates = (props) => {
  const { isTestModalOpen, setIsTestModalOpen } = props;
  const [promptTemplates, setPromptTemplates] = useState([]);

  useEffect(() => {
    const fetchPromptTemplates = async () => {
      const response = await fetch('http://localhost:3000/api/custom-prompt-templates?locale=ko');
      const data = await response.json();
      setPromptTemplates(data.data);
    };
    fetchPromptTemplates();
  }, []);

  const companyPromptTemplates = promptTemplates.filter((template) => template?.type === 'company');
  console.log('companyPromptTemplates', companyPromptTemplates);
  const csPromptTemplates = promptTemplates.filter((template) => template?.type === 'cs');
  const productPromptTemplates = promptTemplates.filter((template) => template?.type === 'product');

  console.log('promptTemplates', promptTemplates);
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
      headerChildren={<AddButton text='직접 입력하기' onClick={() => setIsTestModalOpen(true)} />}
    >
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
                onClick={() => console.log('click')}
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
                onClick={() => console.log('click')}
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
                onClick={() => console.log('click')}
              />
            ))}
          </div>
        </div>
      </div>
    </Modal>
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
