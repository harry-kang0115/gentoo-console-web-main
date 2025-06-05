import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import {
  fetchCustomPrompt,
  updateCustomPrompt,
  deleteCustomPrompt,
} from '../../apis/api/experiments/api';
import { LIMIT_PROMPT_AMOUNT } from '../../data/promptData';
import customPromptStyle from '../../style/customPrompt.module.css';
import Toast from '../Units/Toast';
// import { SquaredAccodianList } from './Accodian';
import { ConfirmModal } from './Modal';
import AddButton from './AddButton.jsx';

const CustomPrompt = (props) => {
  const { openPromptModal, editingPrompt, setEditingPrompt, updateEditingPrompt } = props;
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [deleteListId, setDeleteListId] = useState(null);
  const [deleteListType, setDeleteListType] = useState(null);
  const queryClient = useQueryClient();

  const shopId = sessionStorage.getItem('sid');
  const clickedListInfo = JSON.parse(sessionStorage.getItem('clickedListInfo')) || {
    configType: '',
    configList: [],
    listIndex: 0,
  };
  // const [promptAmount, setPromptAmount] = useState({
  //   basicSettingData: { current: 0, limit: limitPromptAmount.basicSettingData },
  //   productSettingData: { current: 0, limit: limitPromptAmount.productSettingData },
  //   customerServiceSettingData: { current: 0, limit: limitPromptAmount.customerServiceSettingData },
  //   total: { current: 0, limit: limitPromptAmount.total },
  // });

  const {
    data: guildlines,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['guidelines', shopId],
    queryFn: () => fetchCustomPrompt(shopId),
    enabled: !!shopId,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });

  const updateGuildlineMutation = useMutation({
    mutationFn: ({ type, payload }) => updateCustomPrompt(type, payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['guidelines', shopId]);
      // 토스트 등 추가 처리
    },
    onError: (err) => {
      // 에러 토스트 등
    },
  });

  const deleteGuildlineMutation = useMutation({
    mutationFn: (id) => deleteCustomPrompt(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['guidelines', shopId]);
      // 토스트 등 추가 처리
    },
    onError: (err) => {
      // 에러 토스트 등
    },
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isError) {
    return <div>Error</div>;
  }

  const basicSettingData = guildlines?.basicSettingData;
  const introductionGuildline = guildlines?.basicSettingData?.introduction;
  const personaGuildline = guildlines?.basicSettingData?.persona;
  const basicPromptCount = (introductionGuildline ? 1 : 0) + (personaGuildline ? 1 : 0);
  const productGuildlines = guildlines?.productSettingData;
  const productPromptCount = productGuildlines?.length || 0;
  const customerServiceGuildlines = guildlines?.customerServiceSettingData;
  const customerServicePromptCount = customerServiceGuildlines?.length || 0;
  const totalPromptCount = basicPromptCount + productPromptCount + customerServicePromptCount;

  // useEffect(() => {
  //   fetchCustomPrompt().then((data) => {
  //     const promptDataDeployed = {
  //       basicSettingData: data.basicSettingData
  //         ? [
  //             {
  //               id: data.basicSettingData.id,
  //               type: 'company',
  //               activated: data.basicSettingData.activated,
  //               condition: data.basicSettingData.introduction,
  //               answer: '',
  //             },
  //             {
  //               id: data.basicSettingData.id,
  //               type: 'persona',
  //               activated: data.basicSettingData.activated,
  //               condition: data.basicSettingData.persona,
  //               answer: '',
  //             },
  //           ]
  //         : customPromptDataInitial.basicSettingData,
  //       productSettingData: data.productSettingData || [],
  //       customerServiceSettingData: data.customerServiceSettingData || [],
  //     };
  //     sessionStorage.setItem('prompt-data-deployed', JSON.stringify(promptDataDeployed));

  //     const newPromptAmount = {
  //       basicSettingData: {
  //         current:
  //           Number(data?.basicSettingData?.introduction.length > 0) +
  //           Number(data?.basicSettingData?.persona.length > 0),
  //         limit: limitPromptAmount.basicSettingData,
  //       },
  //       productSettingData: {
  //         current: data?.productSettingData?.length || 0,
  //         limit: limitPromptAmount.productSettingData,
  //       },
  //       customerServiceSettingData: {
  //         current: data?.customerServiceSettingData?.length || 0,
  //         limit: limitPromptAmount.customerServiceSettingData,
  //       },
  //     };

  //     newPromptAmount.total = {
  //       current:
  //         newPromptAmount.basicSettingData.current +
  //         newPromptAmount.productSettingData.current +
  //         newPromptAmount.customerServiceSettingData.current,
  //       limit: limitPromptAmount.total,
  //     };

  //     setPromptAmount(newPromptAmount);
  //   });
  // }, []);

  const handleDeleteAccodian = (configType, listType, id) => {
    if (configType === 'basicSettingData') {
      const promptDataDeployed = JSON.parse(sessionStorage.getItem('prompt-data-deployed'));
      const payload =
        listType === 'company'
          ? promptDataDeployed.basicSettingData[0]
          : promptDataDeployed.basicSettingData[1];
      payload.id = id;
      payload.activated = Boolean(false);
      payload.condition = '';

      updateCustomPrompt(configType, payload);
    } else {
      deleteCustomPrompt(id)
        .then((res) => {
          setTimeout(() => {
            sessionStorage.setItem(
              'clickedListInfo',
              JSON.stringify({
                configType: '',
                configList: [],
                listIndex: 0,
              }),
            );
          }, 100);
        })
        .catch((err) => {
          console.log('err', err);
        });
    }
  };

  const handleClickGuildline = (prevGuildline) => {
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
              handleClickGuildline({
                id: basicSettingData.id,
                type: 'company',
                conditionText: '회사 소개',
                answerText: introductionGuildline,
                exampleText: introductionGuildline,
              })
            }
            onClickDeleteButton={() => console.log('delete')}
          />
        )}
        {personaGuildline && (
          <GuildlineItem
            title='페르소나'
            content={personaGuildline}
            onClickGuildline={() =>
              handleClickGuildline({
                id: basicSettingData.id,
                type: 'persona',
                conditionText: '페르소나',
                answerText: personaGuildline,
                exampleText: personaGuildline,
              })
            }
            onClickDeleteButton={() => console.log('delete')}
          />
        )}
        {productGuildlines && (
          <GuildlineList
            items={productGuildlines}
            onClickGuildline={handleClickGuildline}
            onClickDeleteButton={() => console.log('delete')}
          />
        )}
        {customerServiceGuildlines && (
          <GuildlineList
            items={customerServiceGuildlines}
            onClickGuildline={handleClickGuildline}
            onClickDeleteButton={() => console.log('delete')}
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
      {isDeleteModalVisible && deleteListId && (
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
              handleDeleteAccodian(clickedListInfo.configType, deleteListType, deleteListId);
              setDeleteListId(null);
              setDeleteListType(null);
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
      onClick={onClickGuildline}
    >
      <p className='h10 fc-gray-800' style={{ fontWeight: 'bold' }}>
        {title}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p className='h10 fc-gray-600'>{content.slice(0, 70)}</p>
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
  console.log('GuildlineList items', items);
  return (
    <>
      {items.map((item) => (
        <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <GuildlineItem
            title={item.condition}
            content={item.answer}
            onClickGuildline={() => onClickGuildline(item)}
            onClickDeleteButton={onClickDeleteButton}
          />
        </div>
      ))}
    </>
  );
};

export default CustomPrompt;
