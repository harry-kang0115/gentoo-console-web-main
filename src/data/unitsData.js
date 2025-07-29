export const chatBotInitSettings = {
  profileImg: '/img/units/gentoo-symbol.png',
  name: '젠투',
  colorCode: [
    {
      hex: '#154cca',
      rgb: {
        r: 21,
        g: 76,
        b: 202,
        a: 1,
      },
      red: 21,
      green: 76,
      blue: 202,
      alpha: 1,
    },
    {
      hex: '#bbc8e5',
      rgb: {
        r: 187,
        g: 200,
        b: 229,
        a: 1,
      },
      red: 187,
      green: 200,
      blue: 229,
      alpha: 1,
    },
    {
      hex: '#e0e6f3',
      rgb: {
        r: 224,
        g: 230,
        b: 243,
        a: 1,
      },
      red: 224,
      green: 230,
      blue: 243,
      alpha: 1,
    },
  ],
  greetingMessage: '안녕하세요 🧐 어떤 상품을 찾아드릴까요? 젠투가 추천해드릴게요.',
  carouselType: 'single',
  exceptKeyword: [],
  examples: ['예시문구1', '예시문구2', '예시문구3'],
  position: {
    top: null,
    bottom: 66,
    left: null,
    right: 0,
  },
  mobilePosition: {
    top: null,
    bottom: 66,
    left: null,
    right: 0,
  },
  avatar: {
    profileAsset: '',
    floatingAsset: '',
    loadingAsset: {
      expand: '',
      shrink: '',
    },
    avatarId: '',
    type: '',
  },
};

export const experimentInitSettings = {
  detailedResponse: {
    value: null,
    activated: false,
    title: '더 자세히 답변하기',
    description:
      '젠투의 기본 답변 길이를 3문장에서 최대 5문장으로 늘려, 더 풍부하고 자세한 답변을 제공하도록 하는 기능입니다',
  },
  customPrompt: {
    value: null,
    activated: false,
    title: '커스텀 프롬프트 설정하기',
    description:
      '원하는 대화 스타일과 목적에 맞게 에이전트의 응답 방식을 설정하여 우리 쇼핑몰에 최적화된 에이전트를 만들어보세요',
  },
};
