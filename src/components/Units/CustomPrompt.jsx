import { useState } from 'react';

import { LIMIT_PROMPT_AMOUNT } from '../../data/promptData';
import customPromptStyle from '../../style/customPrompt.module.css';
import Toast from '../Units/Toast';
// import { SquaredAccodianList } from './Accodian';
import { ConfirmModal } from './Modal';
import AddButton from './AddButton.jsx';

const CustomPrompt = (props) => {
  const {
    guildlines,
    openPromptModal,
    updateEditingPrompt,
    updateGuildlineMutation,
    deleteGuildlineMutation,
  } = props;
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deleteTargetGuideline, setDeleteTargetGuideline] = useState({
    id: null,
    type: null,
  });
  const openDeleteModal = () => {
    setIsDeleteModalVisible(true);
  };
  const updateDeleteTargetGuideline = (id, type) => {
    openDeleteModal();
    console.log('updateDeleteTarget', id, type);
    setDeleteTargetGuideline({ id, type });
  };
  // const [deleteListId, setDeleteListId] = useState(null);
  // const [deleteListType, setDeleteListType] = useState(null);

  // const clickedListInfo = JSON.parse(sessionStorage.getItem('clickedListInfo')) || {
  //   configType: '',
  //   configList: [],
  //   listIndex: 0,
  // };

  const basicSettingData = guildlines?.basicSettingData;
  const introductionGuildline = guildlines?.basicSettingData?.introduction;
  const personaGuildline = guildlines?.basicSettingData?.persona;
  const basicPromptCount = (introductionGuildline ? 1 : 0) + (personaGuildline ? 1 : 0);
  const productGuildlines = guildlines?.productSettingData;
  const productPromptCount = productGuildlines?.length || 0;
  const customerServiceGuildlines = guildlines?.customerServiceSettingData;
  const customerServicePromptCount = customerServiceGuildlines?.length || 0;
  const totalPromptCount = basicPromptCount + productPromptCount + customerServicePromptCount;

  const handleDeleteGuidelineClick = (deleteTarget) => {
    console.log('deleteTarget', deleteTarget);
    const isBasicGuideline = deleteTarget.type === 'company' || deleteTarget.type === 'persona';

    // if (configType === 'basicSettingData') {
    //   const promptDataDeployed = JSON.parse(sessionStorage.getItem('prompt-data-deployed'));
    //   const payload =
    //     listType === 'company'
    //       ? promptDataDeployed.basicSettingData[0]
    //       : promptDataDeployed.basicSettingData[1];
    //   payload.id = id;
    //   payload.activated = Boolean(false);
    //   payload.condition = '';
    if (isBasicGuideline) {
      const payload = {
        id: deleteTarget.id,
        type: deleteTarget.type,
        condition: '',
        answer: '',
        activated: false,
      };
      updateGuildlineMutation.mutate({
        type: 'basicSettingData',
        payload,
        prevIntroducton: basicSettingData?.introduction,
        prevPersona: basicSettingData?.persona,
      });
    } else {
      deleteGuildlineMutation.mutate(deleteTarget.id);
    }
  };

  const handleEditGuildlineClick = (prevGuildline) => {
    console.log('prevGuildline', prevGuildline);
    const isBasicGuildline = prevGuildline.type === 'company' || prevGuildline.type === 'persona';

    openPromptModal();
    updateEditingPrompt({
      id: prevGuildline.id,
      type: prevGuildline.type,
      conditionText: isBasicGuildline ? prevGuildline.conditionText : prevGuildline.condition,
      answerText: isBasicGuildline ? prevGuildline.answerText : prevGuildline.answer,
      exampleText: isBasicGuildline ? prevGuildline.exampleText : prevGuildline.answer,
    });
  };

  return (
    <div style={{ width: '100%', height: '100%', flexGrow: 1, flexShrink: 1 }}>
      <div
        style={{
          width: '100%',
          height: 'fit-content',
          display: 'flex',
          justifyContent: 'space-between',
          padding: '12px 32px',
        }}
      >
        <div
          style={{
            width: '100%',
            height: 'fit-content',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <p className='h6 fc-gray-700'>가이드라인</p>
            <p className='h12 fc-gray-500'>
              {totalPromptCount}/{LIMIT_PROMPT_AMOUNT.total}
            </p>
          </div>
          <div className='spacing-12' />
          <p className='h10 fc-gray-600'>
            가이드라인을 등록하면 젠투 에이전트가 바로 학습하여 대화에 반영합니다
          </p>
        </div>
        <AddButton text='가이드라인 추가' style={{ width: '180px' }} onClick={openPromptModal} />
      </div>
      <div className='spacing-12' />
      <div
        className='Divider'
        style={{ margin: '0 auto', width: '755px', height: '1px', backgroundColor: '#E0E0E0' }}
      />
      <div
        style={{
          width: '100%',
          height: 'fit-content',
          padding: '12px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {introductionGuildline && (
          <GuildlineItem
            title='회사 소개'
            content={introductionGuildline}
            onClickGuildline={() =>
              handleEditGuildlineClick({
                id: basicSettingData.id,
                type: 'company',
                conditionText: '회사 소개',
                answerText: introductionGuildline,
                exampleText: introductionGuildline,
              })
            }
            onClickDeleteButton={() => updateDeleteTargetGuideline(basicSettingData.id, 'company')}
          />
        )}
        {personaGuildline && (
          <GuildlineItem
            title='페르소나'
            content={personaGuildline}
            onClickGuildline={() =>
              handleEditGuildlineClick({
                id: basicSettingData.id,
                type: 'persona',
                conditionText: '페르소나',
                answerText: personaGuildline,
                exampleText: personaGuildline,
              })
            }
            onClickDeleteButton={() => updateDeleteTargetGuideline(basicSettingData.id, 'persona')}
          />
        )}
        {productGuildlines && (
          <GuildlineList
            items={productGuildlines}
            onClickGuildline={handleEditGuildlineClick}
            onClickDeleteButton={updateDeleteTargetGuideline}
          />
        )}
        {customerServiceGuildlines && (
          <GuildlineList
            items={customerServiceGuildlines}
            onClickGuildline={handleEditGuildlineClick}
            onClickDeleteButton={updateDeleteTargetGuideline}
          />
        )}
        {/* <SquaredAccodianList
            accodianUIConfig={accodianUIConfig}
            mode={mode}
            setMode={setMode}
            setPromptDataUpdateState={setPromptDataUpdateState}
            promptAmount={promptAmount}
            setIsDeleteModalVisible={setIsDeleteModalVisible}
            setIsEditModalVisible={setIsEditModalVisible}
            setDeleteListId={setDeleteListId}
            setDeleteListType={setDeleteListType}
            setIsToastVisible={setIsToastVisible}
          /> */}
      </div>
      {isToastVisible && (
        <div className={customPromptStyle.Toast__Container}>
          <Toast
            status={'success'}
            message={'성공적으로 업데이트 되었습니다'}
            isLinkable={false}
            isVisible={isToastVisible}
            setIsVisible={setIsToastVisible}
          />
        </div>
      )}
      {isDeleteModalVisible && deleteTargetGuideline.id && (
        <div
          style={{
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ConfirmModal
            title={'정말 삭제하시겠습니까?'}
            subText={'프롬프트를 삭제하면 되돌릴 수 없습니다'}
            submitFunc={() => {
              handleDeleteGuidelineClick(deleteTargetGuideline);
            }}
            cancelFunc={() => setIsDeleteModalVisible(false)}
            setIsModalVisible={setIsDeleteModalVisible}
            confirmText={'삭제하기'}
            cancelText={'취소하기'}
            buttonColor={'#EC3E48'}
          />
        </div>
      )}
    </div>
  );
};

const GuildlineItem = (props) => {
  const { title, content, onClickGuildline, onClickDeleteButton } = props;
  return (
    <div
      style={{
        border: '1px solid #E0E0E0',
        borderRadius: '8px',
        padding: '18px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        cursor: 'pointer',
      }}
    >
      <p className='h10 fc-gray-800' style={{ fontWeight: 'bold' }} onClick={onClickGuildline}>
        {title}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p className='h10 fc-gray-600' onClick={onClickGuildline}>
          {content.slice(0, 70)}
        </p>
        <img
          src='/img/units/trashcan-icon-g500.png'
          width={20}
          height={20}
          className='pointer'
          onClick={onClickDeleteButton}
          alt='trashcan-icon'
        />
      </div>
    </div>
  );
};

const GuildlineList = (props) => {
  const { items, onClickGuildline, onClickDeleteButton } = props;
  return (
    <>
      {items.map((item) => (
        <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <GuildlineItem
            title={item.condition}
            content={item.answer}
            onClickGuildline={() => onClickGuildline(item)}
            onClickDeleteButton={() => onClickDeleteButton(item.id, item.type)}
          />
        </div>
      ))}
    </>
  );
};

export default CustomPrompt;
