export const TOUR_CONFIG = {
  CHAT_PREVIEW_ORIGIN: 'https://accio-webclient-git-feat-grow-82-waddle.vercel.app',
  DRIVER_OPTIONS: {
    showProgress: true,
    allowClose: true,
    nextBtnText: '다음',
    doneBtnText: '완료',
    overlayColor: '#000',
    stagePadding: 10,
    stageRadius: 25,
  },
  LOCAL_STORAGE_KEYS: {
    TOUR_COMPLETION: 'gentoo_tour_done',
  },
  MESSAGE_TYPES: {
    STREAM_END: 'streamEnd',
    SEND_BUTTON_CLICK: 'sendButtonClickInTour',
  },
  STREAM_TYPES: {
    SEND_SAMPLE_TEXT: 'tour-sendSampleText',
    ENTER_GENTOO_FEEDBACK_DONE: 'tour-enterGentooFeedbackDone',
  },
  POST_MESSAGE_TYPES: {
    SEND_SAMPLE_TEXT: 'sendSampleText',
    ENTER_GENTOO_REQUEST: 'enterGentooRequest',
    ENTER_GENTOO_FEEDBACK: 'enterGentooFeedback',
  },
};

export const TOUR_STEPS = [
  {
    element: '#chat-preview-container',
    popover: {
      title: '<span>고객처럼 젠투와 대화해볼까요?</span>',
      description:
        '미리 쇼핑몰에 적용될 젠투를 체험해보세요. 다음 버튼을 누르면 예시 문장이 자동으로 입력됩니다.',
      side: 'bottom',
      align: 'center',
      showButtons: ['close', 'next'],
    },
  },
  {
    element: '#chat-preview-container',
    popover: {
      title: '<span>젠투 훈련시키기</span>',
      description:
        '젠투를 체험해보고, 바로 젠투에게 답변 가이드라인을 알려줄 수 있어요. 다음을 누르면 예시 문장이 자동 입력됩니다.',
      side: 'bottom',
      align: 'end',
      showButtons: ['close', 'next'],
    },
  },
  {
    element: '#chat-preview-container',
    popover: {
      title: '<span>메세지 전송하기</span>',
      description: '입력창 오른쪽 전송 아이콘을 눌러 메세지를 보내보세요.',
      side: 'top',
      align: 'end',
      showButtons: [],
    },
  },
  {
    element: '#chat-preview-container',
    popover: {
      title: '<span>젠투에게 피드백하기</span>',
      description:
        "'배송 지연 문구를 추가해줘' 처럼 내용을 구체적으로 요청해보세요. 다음을 누르면 예시 문장이 자동 입력돼요.",
      side: 'right',
      align: 'end',
      showButtons: ['close', 'next'],
    },
  },
  {
    element: '#applyButton',
    popover: {
      title: '<span>가이드라인 적용하기</span>',
      description: "'적용하기' 버튼을 누르면 작성한 내용이 젠투에 반영되고 실제로 활용돼요.",
      side: 'bottom',
      align: 'end',
      showButtons: ['close', 'done'],
    },
  },
];
