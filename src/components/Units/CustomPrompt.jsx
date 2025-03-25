
import { useState } from 'react';
import { SquaredAccodianList } from './Accodian';

const CustomPrompt = () => {
  const [isDockOpen, setIsDockOpen] = useState(false);
  const [isContentOpen, setIsContentOpen] = useState(false);

  const accodianConfig = [
    {
      type: 'basicSetting',
      accodianText: '기본 설정',
      tooltip: true,
      tooltipText: '기본 설정 tooltip',
      accodianContent: [
        {
          inputType: 'textarea',
          inputLabel: `회사 소개`,
          recommended: true,
          recommendedText: '권장',
          inputPlaceholder: '젠투몰은 남극을 비롯한 전세계 펭귄들을 위한 온라인 패션 플랫폼입니다. 다양한 펭귄 종들이 필요로 하는 필수 아이템을 한곳에서 편리하게 만나볼 수 있으며, 인공지능 기반의 스타일 추천 시스템과 맞춤형 커스터마이징 서비스를 통해 고객들에게 차별화된 쇼핑 경험을 제공합니다.',
          tooltip: true,
          tooltipText: 'Custom Prompt tooltip',
        },
        {
          inputType: 'textarea',
          inputLabel: `페르소나 설정`,
          recommended: false,
          recommendedText: '선택',
          inputPlaceholder: '너는 젠투몰의 친근하고 전문적인 퍼스널 쇼퍼야. 우리 고객들은 주로 20대 패션에 관심이 많은 펭귄이야. 답변할 때는 친근하지만 세련된 톤으로 이야기해 줘.',
          tooltip: true,
          tooltipText: 'Custom Prompt tooltip',
        },
      ]
    },
    {
      type: 'productSetting',
      accodianText: '상품 관련',
      tooltip: true,
      tooltipText: '상품 관련 tooltip',
      accodianContent: [
        {
          inputType: 'input',
          inputLabel: `질문 / 조건`,
          recommended: false,
          recommendedText: '',
          inputPlaceholder: '질문 또는 조건을 한 문장으로 입력해 주세요',
          tooltip: true,
          tooltipText: 'Custom Prompt tooltip',
        },
        {
          inputType: 'textarea',
          inputLabel: `답변`,
          recommended: false,
          recommendedText: '',
          inputPlaceholder: `∙ 질문 / 조건 : 특정 카테고리 상품을 추천받을 때
∙ 답변 : '생선': ['무게(kg)', '원산지', '영양성분'], '얼음': ['무게(kg)']를 포함한다

∙ 질문 / 조건 : 아이들만 쓰는 제품인가요?
∙ 답변 :  펭귄 스위치는 다양한 게임을 즐길 수 있어 어린이뿐만 아니라 성인들에게도 적합한 제품입니다.  
  ∙ ✔️ 성인들에게 추천하는 이유: 펭귄 달리기, 펭귄 점프 같은 인기 게임뿐만 아니라 피트니스 게임도 가능해요   
  ∙ 모든 연령대에서 유용하게 사용할 수 있는 제품이에요! 😊`,
          tooltip: true,
          tooltipText: 'Custom Prompt tooltip',
        },
      ]
    },
  ]
  return (
    <>
      <div
        style={{ position: 'fixed', top: '12px', right: '32px', width: '24px', height: '24px', borderRadius: '4px', overflow: 'hidden' }}
        onMouseOver={(e) => {
          e.target.style.backgroundColor = '#efefef';
        }}
        onMouseOut={(e) => {
          e.target.style.backgroundColor = 'transparent';
        }}
        onClick={() => {
          setIsDockOpen(!isDockOpen);
        }}
      >
        <img src={isDockOpen ? '/img/chatPreview/dock-open.png' : '/img/chatPreview/dock-close.png'} width={24} height={24} />
      </div>
      <div style={{ width: isDockOpen ? '50%' : '0px', minWidth: isDockOpen ? '505px' : '0px', height: '100%', backgroundColor: 'cornflowerblue', transition: 'width 0.3s ease-in-out' }}>
        <SquaredAccodianList headerTitle='Custom Prompt' accodianConfig={accodianConfig} compProps={{ isContentOpen: isContentOpen, setIsContentOpen: setIsContentOpen }} />
      </div>
    </>
  )
}

export const CustomPromptContent = () => {
  return (
    <div>
      <p>Custom Prompt</p>
    </div>
  )
}

export default CustomPrompt;