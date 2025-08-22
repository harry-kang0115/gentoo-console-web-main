export const usagePlans = [
  {
    planId: 'STARTER',
    name: 'Starter',
    description: '월간 방문자 1만 명 내외, 시작 단계의 쇼핑몰에 추천',
    monthlyPrice: 9.9,
    yearlyPrice: 9.9,
    discount: 0,
    ctaLink: 'https://g2vp5qyhsnt.typeform.com/to/BvdjFpLX',
    tier: 0,
  },
  {
    planId: 'LITE',
    name: 'Lite',
    description: '빠르게 성장하고 전환율 향상을 기대하는 쇼핑몰에 추천',
    monthlyPrice: 30,
    yearlyPrice: 30,
    discount: 0,
    ctaLink: 'https://g2vp5qyhsnt.typeform.com/to/BvdjFpLX',
    tier: 1,
  },
  {
    planId: 'PRO',
    name: 'Pro',
    description: '월간 방문자 5만 명 내외, 성장 단계 초기 쇼핑몰에 적합',
    monthlyPrice: 90,
    yearlyPrice: 72,
    discount: 20,
    ctaLink: 'https://g2vp5qyhsnt.typeform.com/to/BvdjFpLX',
    tier: 2,
  },
  {
    planId: 'ADVANCED',
    name: 'Advanced',
    description: '초개인화로 고객 경험을 차별화하는 쇼핑몰에 추천',
    monthlyPrice: 180,
    yearlyPrice: 144,
    discount: 20,
    ctaLink: 'https://g2vp5qyhsnt.typeform.com/to/ilhrxNdB',
    tier: 3,
  },
  {
    planId: 'EXPERT',
    name: 'Expert',
    description: '커스텀 기능으로 복잡한 비즈니스 니즈까지 구현하는 쇼핑몰에 추천',
    monthlyPrice: -1,
    yearlyPrice: -1,
    discount: 0,
    ctaLink: 'https://g2vp5qyhsnt.typeform.com/to/H8dwMulP',
    tier: 4,
  },
];

export const dataSubTables = [
  {
    id: 'PRODUCT_DATA',
    subTableTitle: '상품 데이터 활용',
    subTableItems: [
      {
        id: 'BASIC_USAGE',
        subTableRow: '기본 사용량 (대화 건수)',
        itemValueIsText: true,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: '기본 제공 2천 건',
          },
          {
            planId: 'LITE',
            value: '기본 제공 1만 건',
          },
          {
            planId: 'PRO',
            value: '기본 제공 3만 건',
          },
          {
            planId: 'ADVANCED',
            value: '기본 제공 3만 건',
          },
          {
            planId: 'EXPERT',
            value: '기본 제공 3만 건',
          },
        ],
      },
      {
        id: 'PRODUCT_COUNT',
        subTableRow: '상품 수',
        itemValueIsText: true,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: '5천 개'
          },
          {
            planId: 'LITE',
            value: '1만 개',
          },
          {
            planId: 'PRO',
            value: '5만 개',
          },
          {
            planId: 'ADVANCED',
            value: '10만 개',
          },
          {
            planId: 'EXPERT',
            value: '10만 개',
          },
        ],
      },
      {
        id: 'PRODUCT_IMAGE',
        subTableRow: '상품 상세 이미지',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'PRODUCT_REVIEW',
        subTableRow: '상품 리뷰',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: false,
          },
          {
            planId: 'LITE',
            value: false,
          },
          {
            planId: 'PRO',
            value: false,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'PRODUCT_UPDATE',
        subTableRow: '상품 데이터 업데이트',
        itemValueIsText: true,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: '1회 / 일',
          },
          {
            planId: 'LITE',
            value: '1회 / 일',
          },
          {
            planId: 'PRO',
            value: '1회 / 일',
          },
          {
            planId: 'ADVANCED',
            value: '1회 / 일',
          },
          {
            planId: 'EXPERT',
            value: '1회 / 일',
          },
        ],
      },
    ],
  },
  {
    id: 'CUSTOM_DATA',
    subTableTitle: '특화 데이터 활용',
    subTableItems: [
      {
        id: 'GUIDELINE_COUNT',
        subTableRow: '가이드라인 수',
        itemValueIsText: true,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: '최대 15개',
          },
          {
            planId: 'LITE',
            value: '최대 30개',
          },
          {
            planId: 'PRO',
            value: '최대 50개',
          },
          {
            planId: 'ADVANCED',
            value: '최대 50개',
          },
          {
            planId: 'EXPERT',
            value: '최대 50개',
          },
        ],
      },
      {
        id: 'REAL_TIME_DATA',
        subTableRow: '실시간 인기/조회/판매량',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
    ],
  },
  {
    id: 'USER_DATA',
    subTableTitle: '유저 데이터 활용',
    subTableItems: [
      {
        id: 'CURRENT_SESSION_DATA',
        subTableRow: '유저 현재 세션 데이터',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'PURCHASE_HISTORY',
        subTableRow: '유저 구매 내역',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: false,
          },
          {
            planId: 'LITE',
            value: false,
          },
          {
            planId: 'PRO',
            value: false,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'USER_INFO',
        subTableRow: '유저 인적 정보',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: false,
          },
          {
            planId: 'LITE',
            value: false,
          },
          {
            planId: 'PRO',
            value: false,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'VISIT_SESSION_DATA',
        subTableRow: '유저 방문 세션 기록',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: false,
          },
          {
            planId: 'LITE',
            value: false,
          },
          {
            planId: 'PRO',
            value: false,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
    ],
  },
  {
    id: 'ADDITIONAL_DATA',
    subTableTitle: '추가 데이터 활용',
    subTableItems: [
      {
        id: 'REAL_TIME_SEARCH',
        subTableRow: '상품 단위 쿠폰/할인',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: false,
          },
          {
            planId: 'LITE',
            value: false,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'USER_COUPON',
        subTableRow: '유저 단위 쿠폰/할인',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: false,
          },
          {
            planId: 'LITE',
            value: false,
          },
          {
            planId: 'PRO',
            value: false,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
    ],
  },
  {
    id: 'CONVERSATION_SETTINGS',
    subTableTitle: '대화 설정',
    subTableItems: [
      {
        id: 'CONTEXT_MEMORY',
        subTableRow: '대화 내 맥락 기억',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'GREETING_SETTING',
        subTableRow: '그리팅(시작 문구) 설정',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'EXAMPLE_PROMPT',
        subTableRow: '예시 문구 설정',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'BLOCK_ABNORMAL_CONVERSATION',
        subTableRow: '이상 대화 감지 및 차단',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
    ],
  },
];

export const consoleSubTables = [
  {
    id: 'INTERFACE_SETTINGS',
    subTableTitle: '인터페이스 설정',
    subTableItems: [
      {
        id: 'CHAT_ROOM_DESIGN',
        subTableRow: '채팅장 디자인 설정',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'FLOATING_BUTTON_SETTINGS',
        subTableRow: '플로팅 버튼 위치 및 문구 설정',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
    ],
  },
  {
    id: 'DASHBOARD_ANALYSIS',
    subTableTitle: '대시보드 및 분석',
    subTableItems: [
      {
        id: 'PERFORMANCE_DASHBOARD',
        subTableRow: '성과 대시보드',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'CONVERSATION_ANALYSIS',
        subTableRow: '대화 데이터 분석',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: true,
          },
          {
            planId: 'LITE',
            value: true,
          },
          {
            planId: 'PRO',
            value: true,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'CONVERSATION_INSIGHT_REPORT',
        subTableRow: '대화 인사이트 리포트',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: false,
          },
          {
            planId: 'LITE',
            value: false,
          },
          {
            planId: 'PRO',
            value: false,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
    ],
  },
];

export const extensionSubTables = [
  {
    id: 'CUSTOM_FUNCTION',
    subTableTitle: '고객사 특화 기능',
    subTableItems: [
      {
        id: 'LEAD_FORM',
        subTableRow: '리드폼, 입력폼',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: false,
          },
          {
            planId: 'LITE',
            value: false,
          },
          {
            planId: 'PRO',
            value: false,
          },
          {
            planId: 'ADVANCED',
            value: true,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
      {
        id: 'CUSTOM_FUNCTION',
        subTableRow: '고객사 맞춤형 기능 지원',
        itemValueIsText: false,
        subTableItemList: [
          {
            planId: 'STARTER',
            value: false,
          },
          {
            planId: 'LITE',
            value: false,
          },
          {
            planId: 'PRO',
            value: false,
          },
          {
            planId: 'ADVANCED',
            value: false,
          },
          {
            planId: 'EXPERT',
            value: true,
          },
        ],
      },
    ],
  },
];