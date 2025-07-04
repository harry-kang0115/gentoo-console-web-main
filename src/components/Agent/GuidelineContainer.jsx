import { useEffect, useRef, useState } from 'react';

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
    isUpdatedToastVisible,
    setIsUpdatedToastVisible,
  } = props;
  const [isDeletedToastVisible, setIsDeletedToastVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deleteTargetGuideline, setDeleteTargetGuideline] = useState({
    id: null,
    type: null,
  });
  
  const lastToastTrigger = useRef(null);

  // Track which toast was most recently triggered
  useEffect(() => {
    if (isDeletedToastVisible) {
      lastToastTrigger.current = 'delete';
    }
  }, [isDeletedToastVisible]);

  useEffect(() => {
    if (isUpdatedToastVisible) {
      lastToastTrigger.current = 'update';
    }
  }, [isUpdatedToastVisible]);

  // 토스트 겹치는 경우 handling
  useEffect(() => {
    if (isDeletedToastVisible && isUpdatedToastVisible) {
      if (lastToastTrigger.current === 'delete') {
        setIsUpdatedToastVisible(false);
      } else {
        setIsDeletedToastVisible(false);
      }
    }
  }, [isDeletedToastVisible, isUpdatedToastVisible, setIsUpdatedToastVisible]);

  const openDeleteModal = () => {
    setIsDeleteModalVisible(true);
  };
  const updateDeleteTargetGuideline = (id, type) => {
    openDeleteModal();
    setDeleteTargetGuideline({ id, type });
  };

  const [basicSettingData, setBasicSettingData] = useState(null);
  const [introductionGuildline, setIntroductionGuildline] = useState('');
  const [personaGuildline, setPersonaGuildline] = useState('');
  const [productGuildlines, setProductGuildlines] = useState([]);
  const [customerServiceGuildlines, setCustomerServiceGuildlines] = useState([]);
  const [productPromptCount, setProductPromptCount] = useState(0);
  const [customerServicePromptCount, setCustomerServicePromptCount] = useState(0);
  const [totalGuidelineCount, setTotalGuidelineCount] = useState(0);
  const [productCsGuildlines, setProductCsGuildlines] = useState([]);
  // const isOverGuidelineCountLimit = totalGuidelineCount >= LIMIT_PROMPT_AMOUNT.total;
  const [filterList, setFilterList] = useState([{
    id: 0, name: 'All', visible: true
  }, {
    id: 1, name: 'Instruction', visible: false
  }, {
    id: 2, name: 'FAQ', visible: false
  }]);
  const [selectedFilter, setSelectedFilter] = useState(0);
  const [filteredGuidelines, setFilteredGuidelines] = useState([]);

  useEffect(() => {
    setIsOverGuidelineCountLimit(totalGuidelineCount >= LIMIT_PROMPT_AMOUNT.total);
  }, [totalGuidelineCount]);

  useEffect(() => {    
    if (!guidelines) {
      return;
    }
    
    setBasicSettingData(guidelines?.basicSettingData);
    setIntroductionGuildline(guidelines?.basicSettingData?.introduction);
    setPersonaGuildline(guidelines?.basicSettingData?.persona);
    
    const newProductGuildlines = guidelines?.productSettingData?.sort((a, b) => b.id.localeCompare(a.id)) || [];
    const newCustomerServiceGuildlines = guidelines?.customerServiceSettingData?.sort((a, b) => b.id.localeCompare(a.id)) || [];
    
    setProductGuildlines(newProductGuildlines);
    setCustomerServiceGuildlines(newCustomerServiceGuildlines);
    
    const newProductPromptCount = newProductGuildlines.length;
    const newCustomerServicePromptCount = newCustomerServiceGuildlines.length;
    
    setProductPromptCount(newProductPromptCount);
    setCustomerServicePromptCount(newCustomerServicePromptCount);
    setTotalGuidelineCount(newProductPromptCount + newCustomerServicePromptCount);
    
    const newProductCsGuildlines = newProductGuildlines
      .concat(newCustomerServiceGuildlines)
      .sort((a, b) => b.id.localeCompare(a.id));
      
    setProductCsGuildlines(newProductCsGuildlines);
    
    if (selectedFilter === 0) {
      setFilteredGuidelines(newProductCsGuildlines);
    } else if (selectedFilter === 1) {
      setFilteredGuidelines(newProductGuildlines);
    } else if (selectedFilter === 2) {
      setFilteredGuidelines(newCustomerServiceGuildlines);
    }
    
    // Update filter visibility
    setFilterList([{
      id: 0, name: 'All', visible: true
    }, {
      id: 1, name: 'Instruction', visible: ((newProductPromptCount > 0) && (newCustomerServicePromptCount > 0))
    }, {
      id: 2, name: 'FAQ', visible: ((newProductPromptCount > 0) && (newCustomerServicePromptCount > 0))
    }]);
  }, [guidelines, selectedFilter]);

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
    setIsDeletedToastVisible(true);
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
              {totalGuidelineCount} / {LIMIT_PROMPT_AMOUNT.total}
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
          {productCsGuildlines && (
            <GuildlineList
              items={filteredGuidelines}
              openPromptModal={openPromptModal}
              onClickGuildline={handleEditGuidelineClick}
              onClickDeleteButton={updateDeleteTargetGuideline}
              setIsEditingGuideline={setIsEditingGuideline}
            />
          )}
        </div>
      </div>
      {isDeletedToastVisible && (
        <Toast
          status={'success'}
          message={t('customPrompt.deleteSuccess')}
          isLinkable={false}
          hasCloseButton={false}
          isVisible={isDeletedToastVisible}
          setIsVisible={setIsDeletedToastVisible}
        />
      )}
      {isUpdatedToastVisible && (
        <Toast
          status={'success'}
          message={t('customPrompt.changeApplied')}
          isLinkable={false}
          hasCloseButton={true}
          isVisible={isUpdatedToastVisible}
          setIsVisible={setIsUpdatedToastVisible}
        />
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
        <p className='h10 fc-gray-500' style={{ width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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
      className={customPromptStyle.GuidelineItem__Container} 
      onClick={onClickGuildline}
    >
      <div className={customPromptStyle.GuidelineItem__Table}>
        <div className={customPromptStyle.GuidelineItem__Table__Head}>
          <div className={customPromptStyle.GuidelineItem__Label}>
            <p className='h13 fc-gray-600'>
              {convertGuidelineTypeOptions(type)}
            </p>
          </div>
          <p className='h8 fc-gray-800' style={{ width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {title}
          </p>
        </div>
        <p className='h10 fc-gray-500' style={{ width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {content}
        </p>
      </div>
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
  );
};

const GuildlineList = (props) => {
  const { items, openPromptModal, onClickGuildline, onClickDeleteButton, setIsEditingGuideline } = props;
  const { t } = useTranslation();
  const guidelineListRef = useRef(null);
  const [isAtTop, setIsAtTop] = useState(true);
  const [isAtBottom, setIsAtBottom] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (guidelineListRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = guidelineListRef.current;
        if (scrollHeight === clientHeight) {
          setIsAtTop(true);
          setIsAtBottom(true);
          return;
        }
        const atTop = scrollTop <= 1;
        setIsAtTop(atTop);
        const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
        setIsAtBottom(atBottom);
      }
    };

    const currentRef = guidelineListRef.current;
    if (currentRef) {
      handleScroll();
      currentRef.addEventListener('scroll', handleScroll);
      
      return () => {
        currentRef.removeEventListener('scroll', handleScroll);
      };
    }
  }, [items])

  return (
    <div 
      className={customPromptStyle.GuidelineList__Wrap}
      ref={guidelineListRef}
    >
      {(!items || items.length === 0) ? (
        <div 
          className={customPromptStyle.GuidelineList__Empty}
          onClick={openPromptModal}
        >
          <img src='/img/units/empty.png' alt='empty-icon' width={64} height={33} />
          <div className='spacing-4' />
          <p className='h7 fc-gray-500'>No Guidelines found</p>
          <div className='spacing-12' />
          <div className={customPromptStyle.GuidelineList__Empty__Button}>
            <p className='h6 fc-gray-500'>
              {t('customPrompt.addGuidelines')}
            </p>
            <div className='spacing-2' />
            <img src='/img/units/add-icon-gray.png' alt='add-icon' width={16} height={16} />
          </div>
        </div>
      ) : (
        <>
        {items.map((item) => (
            <GuildlineItem
              key={item.id}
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
        ))}
        {!isAtTop && <div className={customPromptStyle.GuidelineList__ContainerFade__top} />}
        {!isAtBottom && <div className={customPromptStyle.GuidelineList__ContainerFade__bottom} />}
        </>
    )}
    </div>
  );
};

export default GuidelineContainer;
