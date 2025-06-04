import { useEffect } from 'react';
import Modal from '../Units/Modal';

export const PromptTemplates = (props) => {
  const { isTestModalOpen, setIsTestModalOpen } = props;

  useEffect(() => {
    const fetchPromptTemplates = async () => {
      const response = await fetch('http://localhost:3000/api/custom-prompt-templates');
      const data = await response.json();
    };
    fetchPromptTemplates();
  }, []);

  return (
    <Modal
      isOpen={isTestModalOpen}
      onClose={() => setIsTestModalOpen(false)}
      title={
        <>
          <img src='/img/units/onboarding-title.png' width={24} height={24} alt='test-title' />
          <p className='h4 fc-gray-700'>테스트 모달</p>
        </>
      }
      footer={
        <button type='button' className='Button__primary' onClick={() => setIsTestModalOpen(false)}>
          <p className='h6 fc-white'>확인</p>
        </button>
      }
    >
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <p className='h5 fc-gray-700'>모달 컴포넌트 테스트</p>
        <div className='spacing-16' />
        <p className='h7 fc-gray-600'>
          이 모달은 Modal 컴포넌트의 재사용성을 테스트하기 위한 예시입니다.
          <br />
          ESC 키나 배경 클릭으로 닫을 수 있습니다.
        </p>
      </div>
    </Modal>
  );
};
