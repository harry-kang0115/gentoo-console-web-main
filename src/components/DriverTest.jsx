import { useRef, useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import "../style/driverCustom.css";

const DriverTest = (props) => {
  const { sendPostMessageToChatPreview, setIsSpotlightActive, autoStartTour = false } = props;
  const tourRef = useRef(null);
  const currentStepRef = useRef(0);

  useEffect(() => {
    const handleMessage = (e) => {
      if (e.origin !== "https://accio-webclient-git-feat-grow-82-waddle.vercel.app") return;
      if (e.data.type === "streamEnd" && e.data.streamType === 'tutorial-sendSampleText') {
        console.log("streamEnd", e.data);
        tourRef.current?.drive(currentStepRef.current + 1);
      }

      if (currentStepRef.current === 1 && e.data.type === "streamEnd") {
          console.log("drive 3");
          console.log("currentStepRef.current", currentStepRef.current);
          currentStepRef.current = tourRef.current.getActiveIndex();
          console.log("tourRef.current.getActiveIndex()", tourRef.current.getActiveIndex());
          tourRef.current?.drive(3);
      }

      if (e.data.type === "streamEnd" && e.data.streamType === 'tutorial-enterGentooFeedbackDone') {
        console.log("drive 4");
        console.log("currentStepRef.current", currentStepRef.current);
        currentStepRef.current = tourRef.current.getActiveIndex();
        console.log("tourRef.current.getActiveIndex()", tourRef.current.getActiveIndex());
        tourRef.current?.drive(4);
    }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  useEffect(() => {
    // mount 시 자동으로 startTour 실행 (autoStartTour가 true일 때만)
    if (currentStepRef.current === 0 && autoStartTour) {
      startTour();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartTour]);

  const startTour = () => {
    if (setIsSpotlightActive) setIsSpotlightActive(true);
    const tour = driver({
      showProgress: true,
      allowClose: true,
      nextBtnText: "다음",
      doneBtnText: "완료",
      overlayColor: "rgba(0,0,0,0)",
      steps: [
        {
          element: "#chat-preview-sampleText",
          popover: {
            title: '<span>사용자 입장에서 대화 시작하기</span>',
            description: "예시 문구를 클릭하여 사용자 입장에서 젠투와 대화를 시작해보세요. 다음을 누르면 예시가 자동 입력돼요.",
            side: "bottom",
            align: "end",
            showButtons: ['next'],
            onNextClick: () => {
              sendPostMessageToChatPreview('sendSampleText');
              currentStepRef.current = tourRef.current.getActiveIndex();
              tourRef.current.destroy();
            },
          },
        },
        {
          element: "#chat-preview-input",
          popover: {
            title: '<span>관리자 입장에서 가이드라인 제공하기</span>',
            description: "젠투에게 가이드라인을 써달라고 요청할 수도 있어요. 가볍게 시작해볼까요? 다음을 누르면 예시 문장이 자동 입력돼요.",
            side: "bottom",
            align: "end",
            showButtons: ['next'],
            onNextClick: () => {
              sendPostMessageToChatPreview('enterGentooRequest');
              currentStepRef.current = tourRef.current.getActiveIndex(); // 1
              tourRef.current?.drive(currentStepRef.current + 1); // 2 시작해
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
            align: "end",
            showButtons: ['next'],
            onNextClick: () => {
              sendPostMessageToChatPreview('enterGentooFeedback');
              console.log("젠투에게 피드백하기 완료:", "currentStepRef.current", currentStepRef.current, "tourRef.current.getActiveIndex()", tourRef.current.getActiveIndex());
              tourRef.current.destroy();
            },
          },
        },
        // {
        //   element: "#chat-preview-sendButton",
        //   popover: {
        //     title: '<span>메세지 전송하기</span>',
        //     description: "입력창 오른쪽 전송 아이콘을 눌러 메세지를 보내보세요.",
        //     side: "top",
        //     align: "end",
        //   },
        // },
        {
          element: "#applyButton",
          popover: {
            title: '<span>가이드라인 적용하기</span>',
            description: "'적용하기' 버튼을 누르면 작성한 내용이 젠투에 반영되고 실제로 활용돼요.",
            side: "bottom",
            align: "end",
            showButtons: ['done'],
            onDoneClick: () => {
              localStorage.setItem('gentoo_tour_skipped', 'true');
              tourRef.current.destroy();
            },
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
