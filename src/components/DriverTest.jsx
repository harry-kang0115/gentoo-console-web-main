import { useRef, useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import "../style/driverCustom.css";

const DriverTest = (props) => {
  const { sendTestMessage } = props;
  const tourRef = useRef(null);
  const currentStepRef = useRef(0);

  useEffect(() => {
    const handleMessage = (e) => {
      if (e.origin !== "https://accio-webclient-git-feat-grow-82-waddle.vercel.app") return;
      if (e.data.type === "streamEnd") {
        tourRef.current?.drive(currentStepRef.current + 1);
      }
      if (e.data.type === "sendButtonClickInTutorial") {
        if (currentStepRef.current === 1) {
          console.log("제출 버튼 클릭", currentStepRef.current, '에', tourRef.current.getActiveIndex(), '할당');
          currentStepRef.current = tourRef.current.getActiveIndex();
          tourRef.current.destroy();
          tourRef.current?.drive(3);
        }
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const startTour = () => {
    const tour = driver({
      showProgress: true,
      allowClose: true,
      nextBtnText: "다음",
      // prevBtnText: "이전",
      doneBtnText: "완료",
      overlayColor: "rgba(0,0,0,0)",
      steps: [
        {
          element: "#chat-preview-sampleText",
          popover: {
            title: '<span>대화 시작하기</span>',
            description: "예시 문구를 클릭하여 사용자 입장에서 젠투와 대화를 시작해보세요. 다음을 누르면 예시가 자동 입력돼요.",
            side: "bottom",
            align: "end",
            onNextClick: () => {
              sendTestMessage(0);
              currentStepRef.current = tourRef.current.getActiveIndex();
              tourRef.current.destroy();
            },
          },
        },
        {
          element: "#chat-preview-input",
          popover: {
            title: '<span>가이드라인 요청하기</span>',
            description: "젠투에게 가이드라인을 써달라고 요청할 수도 있어요. 가볍게 시작해볼까요? 다음을 누르면 예시 문장이 자동 입력돼요.",
            side: "bottom",
            align: "end",
            onNextClick: () => {
              sendTestMessage(1);
              currentStepRef.current = tourRef.current.getActiveIndex();
              console.log("1 끝", currentStepRef.current);
              tourRef.current?.drive(currentStepRef.current + 1);
            },
          },
        },
        {
          element: "#chat-preview-sendButton",
          popover: {
            title: '<span>메세지 전송하기</span>',
            description: "입력창 오른쪽 전송 아이콘을 눌러 메세지를 보내보세요.",
            side: "top",
            align: "end",
            showButtons: [],
          },
        },
        {
          element: "#chat-preview-sendButton",
          popover: {
            title: '<span>젠투에게 피드백하기</span>',
            description: "'배송 지연 문구를 추가해줘' 처럼 내용을 구체적으로 요청해보세요. 다음을 누르면 예시 문장이 자동 입력돼요.",
            side: "right",
            align: "center",
          },
        },
        {
          element: "#chat-preview-sendButton",
          popover: {
            title: '<span>메세지 전송하기</span>',
            description: "입력창 오른쪽 전송 아이콘을 눌러 메세지를 보내보세요.",
            side: "top",
            align: "end",
          },
        },
        {
          element: "#applyButton",
          popover: {
            title: '<span>가이드라인 적용하기</span>',
            description: "'적용하기' 버튼을 누르면 작성한 내용이 젠투에 반영되고 실제로 활용돼요.",
            side: "bottom",
            align: "end",
          },
        },
      ],
    });
    tourRef.current = tour;
    tour.drive();
  };

  return (
    <div style={{ padding: 40 }}>
      <button id="test-button" onClick={startTour} type="button">
        투어 시작
      </button>
    </div>
  );
};

export default DriverTest;
