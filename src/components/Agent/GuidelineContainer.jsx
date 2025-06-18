import { useEffect, useState } from 'react';

import { LIMIT_PROMPT_AMOUNT } from '../../data/promptData.js';
import customPromptStyle from '../../style/customPrompt.module.scss';
import Toast from '../Units/Toast.jsx';
import { ConfirmModal } from '../Units/Modal.jsx';
import AddButton from '../Units/AddButton.jsx';
import unitsStyle from '../../style/units.module.css';
import { useTranslation } from 'react-i18next';
import { convertGuidelineTypeOptions } from '../../apis/api/utils.js';
import { useNavigate } from 'react-router-dom';
import { handleSendGuidelineUpdate } from '../../apis/api/guildlines/utils.js';

const GuidelineContainer = (props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    guidelines,
    openPromptModal,
    updateEditingPrompt,
    updateGuidelineMutation,
    deleteGuildlineMutation,
    isOverGuidelineCountLimit,
    setIsOverGuidelineCountLimit,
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
    setDeleteTargetGuideline({ id, type });
  };

  const basicSettingData = guidelines?.basicSettingData;
  const introductionGuildline = guidelines?.basicSettingData?.introduction;
  const personaGuildline = guidelines?.basicSettingData?.persona;
  const productGuildlines = guidelines?.productSettingData.sort((a, b) => b.id.localeCompare(a.id));
  const productPromptCount = productGuildlines?.length || 0;
  const customerServiceGuildlines = guidelines?.customerServiceSettingData.sort((a, b) =>
    b.id.localeCompare(a.id),
  );
  const customerServicePromptCount = customerServiceGuildlines?.length || 0;
  const totalGuidelineCount = productPromptCount + customerServicePromptCount;
  // const isOverGuidelineCountLimit = totalGuidelineCount >= LIMIT_PROMPT_AMOUNT.total;
  const productCsGuildlines = productGuildlines
    ?.concat(customerServiceGuildlines)
    ?.sort((a, b) => b.id.localeCompare(a.id));

  useEffect(() => {
    setIsOverGuidelineCountLimit(totalGuidelineCount >= LIMIT_PROMPT_AMOUNT.total);
  }, [totalGuidelineCount]);

  const handleDeleteGuidelineClick = (deleteTarget) => {
    const isBasicGuideline = deleteTarget.type === 'company' || deleteTarget.type === 'persona';

    if (isBasicGuideline) {
      const payload = {
        id: deleteTarget.id,
        type: deleteTarget.type,
        condition: '',
        answer: '',
        activated: false,
      };
      updateGuidelineMutation.mutate({
        type: 'basicSettingData',
        payload,
        prevIntroducton: basicSettingData?.introduction,
        prevPersona: basicSettingData?.persona,
      });
    } else {
      deleteGuildlineMutation.mutate(deleteTarget.id);
    }
  };

  const handleEditGuidelineClick = (prevGuideline) => {
    console.log('[GuidelineContainer] handleEditGuidelineClick', prevGuideline);
    const isBasicGuideline = prevGuideline.type === 'company' || prevGuideline.type === 'persona';
    handleSendGuidelineUpdate(prevGuideline);
    // openPromptModal();
    updateEditingPrompt({
      id: prevGuideline.id || '',
      type: prevGuideline.type,
      conditionText: isBasicGuideline ? prevGuideline.conditionText : prevGuideline.condition,
      answerText: isBasicGuideline ? prevGuideline.answerText : prevGuideline.answer,
      exampleText: isBasicGuideline ? prevGuideline.exampleText : prevGuideline.answer,
    });
    navigate(`/home?mode=admin`);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        flexGrow: 1,
        flexShrink: 1,
        padding: '0',
        overflow: 'hidden',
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'end' }}>
            <p className='h6 fc-gray-700'>{t('customPrompt.basicSettings')}</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
            <BasicSettingItem
              title={t('customPrompt.companyIntro')}
              content={introductionGuildline}
              onClickGuildline={() =>
                handleEditGuidelineClick({
                  id: basicSettingData?.id,
                  type: 'company',
                  conditionText: t('customPrompt.companyIntro'),
                  answerText: introductionGuildline,
                  exampleText: introductionGuildline,
                })
              }
              onClickDeleteButton={() =>
                updateDeleteTargetGuideline(basicSettingData?.id, 'company')
              }
            />
            <BasicSettingItem
              title={t('customPrompt.persona')}
              content={personaGuildline}
              onClickGuildline={() =>
                handleEditGuidelineClick({
                  id: basicSettingData?.id,
                  type: 'persona',
                  conditionText: t('customPrompt.persona'),
                  answerText: personaGuildline,
                  exampleText: personaGuildline,
                })
              }
              onClickDeleteButton={() =>
                updateDeleteTargetGuideline(basicSettingData?.id, 'persona')
              }
            />
          </div>
        </div>
        <div className='spacing-32' />
        <div
          style={{
            width: '100%',
            height: 'fit-content',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'end' }}>
              <p className='h6 fc-gray-700'>{t('customPrompt.guidelines')}</p>
              <p className='h12 fc-gray-500'>
                {totalGuidelineCount}/{LIMIT_PROMPT_AMOUNT.total}
              </p>
            </div>
            {!isOverGuidelineCountLimit && (
              <AddButton
                text={t('customPrompt.addGuideline')}
                style={{ width: 'fit-content' }}
                onClick={openPromptModal}
                disabled={isOverGuidelineCountLimit}
              />
            )}
          </div>
        </div>
        <div className='spacing-12' />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <p className='h10 fc-gray-500'>{t('customPrompt.guidelineDesc1')}</p>
          <p className='h10 fc-gray-500'>{t('customPrompt.guidelineDesc2')}</p>
        </div>
      </div>
      <div className='spacing-12' />
      <div className={unitsStyle.Divider} />
      <div
        className='show-scrollbar'
        style={{
          width: '100%',
          maxHeight: '55vh',
          padding: '12px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          overflowY: 'auto',
        }}
      >
        {productCsGuildlines && (
          <GuildlineList
            items={productCsGuildlines}
            openPromptModal={openPromptModal}
            onClickGuildline={handleEditGuidelineClick}
            onClickDeleteButton={updateDeleteTargetGuideline}
          />
        )}
      </div>
      {isToastVisible && (
        <div className={customPromptStyle.Toast__Container}>
          <Toast
            status={'success'}
            message={t('customPrompt.updateSuccess')}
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
            title={t('customPrompt.deletePrompt')}
            subText={t('customPrompt.deletePromptDesc')}
            submitFunc={() => {
              handleDeleteGuidelineClick(deleteTargetGuideline);
            }}
            cancelFunc={() => setIsDeleteModalVisible(false)}
            setIsModalVisible={setIsDeleteModalVisible}
            confirmText={t('customPrompt.deletePromptBtn')}
            cancelText={t('customPrompt.deletePromptCancel')}
            buttonColor={'#EC3E48'}
          />
        </div>
      )}
    </div>
  );
};

const BasicSettingItem = (props) => {
  const { title, content, onClickGuildline, onClickDeleteButton } = props;
  const hasContent = content?.length > 0;
  const contentSlice = content?.length > 20 ? `${content.slice(0, 20)}...` : content;
  const { t } = useTranslation();

  return (
    <div
      className='bg-hover-gray'
      style={{
        width: '100%',
        minWidth: '170px',
        border: hasContent ? '1px solid #D1D5DB' : '1px dashed #E0E0E0',
        borderRadius: '8px',
        padding: '18px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        cursor: 'pointer',
      }}
      onClick={onClickGuildline}
    >
      <p
        className={`h10 ${hasContent ? 'fc-gray-800' : 'fc-gray-500'}`}
        style={{
          marginRight: '12px',
          fontWeight: 'bold',
          width: '240px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </p>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <p className={`h10 ${hasContent ? 'fc-gray-600' : 'fc-gray-500'}`}>
          {hasContent
            ? contentSlice
            : `${title === t('customPrompt.companyIntro') ? t('customPrompt.addCompanyIntro') : title === t('customPrompt.persona') ? t('customPrompt.addPersonaIntro') : t('customPrompt.addGuidelines')}`}
        </p>
        {hasContent && (
          <img
            src='/img/units/trashcan-icon-g500.png'
            width={20}
            height={20}
            className='pointer'
            onClick={(e) => {
              e.stopPropagation();
              onClickDeleteButton();
            }}
            alt='trashcan-icon'
          />
        )}
      </div>
    </div>
  );
};

const GuildlineItem = (props) => {
  const { type, title, content, onClickGuildline, onClickDeleteButton } = props;
  return (
    <div
      className='bg-hover-gray'
      style={{
        minWidth: '350px',
        border: '1px solid #D1D5DB',
        borderRadius: '8px',
        padding: '18px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        cursor: 'pointer',
      }}
      onClick={onClickGuildline}
    >
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <span
          style={{
            display: 'inline-block',
            background: '#F3F4F6',
            color: '#6B7280',
            borderRadius: '8px',
            padding: '4px 8px',
            fontSize: '12px',
            fontWeight: 500,
            verticalAlign: 'middle',
          }}
        >
          {convertGuidelineTypeOptions(type)}
        </span>
        <p
          className='h10 fc-gray-800'
          style={{
            display: 'inline',
            fontWeight: 'bold',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {/* {title.length > 50 ? `${title.slice(0, 50)}...` : title} */}
          {title}
        </p>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <p
          className='h10 fc-gray-600'
          style={{
            paddingLeft: '4px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {/* {content.length > 60 ? `${content.slice(0, 60)}...` : content} */}
          {content}
        </p>
        <img
          src='/img/units/trashcan-icon-g500.png'
          width={20}
          height={20}
          className='pointer'
          onClick={(e) => {
            e.stopPropagation();
            onClickDeleteButton();
          }}
          alt='trashcan-icon'
        />
      </div>
    </div>
  );
};

const GuildlineList = (props) => {
  const { items, openPromptModal, onClickGuildline, onClickDeleteButton } = props;
  const { t } = useTranslation();
  if (!items || items.length === 0) {
    return (
      <div
        className='bg-hover-gray'
        style={{
          width: '100%',
          minWidth: '170px',
          border: '1px dashed #E0E0E0',
          borderRadius: '8px',
          padding: '0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          cursor: 'pointer',
        }}
        onClick={openPromptModal}
      >
        <p className='h10 fc-gray-500' style={{ fontWeight: 'bold' }}>
          {t('customPrompt.addGuidelines')}
        </p>
        <img
          src='/img/units/add-icon-gray.png'
          width={20}
          height={20}
          alt='add-guideline'
          style={{ opacity: 0.5 }}
        />
      </div>
    );
  }

  return (
    <>
      {items.map((item) => (
        <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <GuildlineItem
            type={item.type}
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

export default GuidelineContainer;
