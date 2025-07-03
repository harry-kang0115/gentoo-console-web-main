import { useEffect, useState } from 'react';

import { LIMIT_PROMPT_AMOUNT } from '../../data/promptData.js';
import customPromptStyle from '../../style/customPrompt.module.css';
import Toast from '../Units/Toast.jsx';
import { ConfirmModal } from '../Units/Modal.jsx';
import AddButton from '../Units/AddButton.jsx';
import unitsStyle from '../../style/units.module.css';
import { useTranslation } from 'react-i18next';
import { convertGuidelineTypeOptions } from '../../apis/api/utils.js';
import { useNavigate } from 'react-router-dom';
import { handleSendGuidelineUpdate } from '../../apis/api/guildlines/utils.js';
import { CustomTooltip } from '../Units/CustomTooltip.jsx';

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
    setIsEditingGuideline,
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
  const [filterList, setFilterList] = useState([{
    id: 0, name: 'All', visible: true
  }, {
    id: 1, name: 'Instruction', visible: productPromptCount > 0
  }, {
    id: 2, name: 'FAQ', visible: customerServicePromptCount > 0
  }]);
  const [selectedFilter, setSelectedFilter] = useState(0);

  useEffect(() => {
    setIsOverGuidelineCountLimit(totalGuidelineCount >= LIMIT_PROMPT_AMOUNT.total);
  }, [totalGuidelineCount]);

  useEffect(() => {
    console.log(guidelines);
  }, [guidelines]);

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
    <div className={customPromptStyle.GuidelineContainer__Wrap}>
      <div className={customPromptStyle.GuidelineContainer__BasicSettings}>
        <p className='h6 fc-gray-700'>{t('customPrompt.basicSettings')}</p>
        <div className={customPromptStyle.GuidelineContainer__BasicSettings__Body}>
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
      <div className={customPromptStyle.GuidelineContainer__GuidelineSettings}>
        <div className={customPromptStyle.GuidelineContainer__GuidelineSettings__Head}>
          <div className={customPromptStyle.GuidelineContainer__GuidelineSettings__Head__Text}>
            <p className='h6 fc-gray-700'>{t('customPrompt.guidelines')}</p>
            <div className='spacing-4'/>
            <CustomTooltip tipText={t('customPrompt.guidelineTooltip')} />
            <div className='spacing-12'/>
            <p className='h12 fc-gray-500'>
              {totalGuidelineCount}/{LIMIT_PROMPT_AMOUNT.total}
            </p>
          </div>
          <div className={customPromptStyle.GuidelineContainer__GuidelineSettings__Head__Stuff}>
            <div className={customPromptStyle.GuidelineContainer__GuidelineSettings__FilterWrap}>
              {filterList.filter((filter) => filter.visible).map((filter) => (
                <div 
                  key={filter.id}
                  className={`${selectedFilter === filter.id ? customPromptStyle.GuidelineContainer__GuidelineSettings__Filter__selected : customPromptStyle.GuidelineContainer__GuidelineSettings__Filter__default}`}
                  onClick={() => setSelectedFilter(filter.id)}
                >
                  <p>{filter.name}</p>
                </div>
              ))}
            </div>
            {!isOverGuidelineCountLimit && (
              <AddButton
                text={t('customPrompt.addGuideline')}
                style={{ width: 'fit-content' }}
                hasIcon={true}
                onClick={openPromptModal}
                disabled={isOverGuidelineCountLimit}
              />
            )}
          </div>
        </div>
        <div className={customPromptStyle.GuidelineContainer__GuidelineSettings__Body}>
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
                setIsEditingGuideline={setIsEditingGuideline}
              />
            )}
          </div>
        </div>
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
      className={`${hasContent ? customPromptStyle.BasicSettingItem__Item__active : customPromptStyle.BasicSettingItem__Item__disabled}`}
      onClick={onClickGuildline}
    >
      <div className={customPromptStyle.BasicSettingItem__TextWrap}>
        <p className={`h8 ${hasContent ? 'fc-gray-800' : 'fc-gray-500'}`}>
          {title}
        </p>
        <p className='h10 fc-gray-500'>
          {hasContent
            ? contentSlice
            : `${title === t('customPrompt.companyIntro') ? t('customPrompt.addCompanyIntro') : title === t('customPrompt.persona') ? t('customPrompt.addPersonaIntro') : t('customPrompt.addGuidelines')}`}
        </p>
      </div>
      <img
        src={`${hasContent ? '/img/units/trashcan-icon-g500.png' : '/img/units/add-icon-gray.png'}`}
        width={20}
        height={20}
        className='pointer'
        onClick={(e) => {
          if (hasContent) {
            e.stopPropagation();
            onClickDeleteButton();
          }
        }}
        alt='trashcan-icon'
      />
    </div>
  );
};

const GuildlineItem = (props) => {
  const { type, title, content, onClickGuildline, onClickDeleteButton, setIsEditingGuideline } = props;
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
  const { items, openPromptModal, onClickGuildline, onClickDeleteButton, setIsEditingGuideline } = props;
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
            onClickGuildline={() => {
              setIsEditingGuideline(true);
              onClickGuildline(item);
            }}
            onClickDeleteButton={() => onClickDeleteButton(item.id, item.type)}
            setIsEditingGuideline={setIsEditingGuideline}
          />
        </div>
      ))}
    </>
  );
};

export default GuidelineContainer;
