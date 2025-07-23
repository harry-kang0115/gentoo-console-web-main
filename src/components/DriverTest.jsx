import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import "../style/driverCustom.css";

const DriverTest = () => {
  const startTour = () => {
    const tour = driver({
      showProgress: true,
      allowClose: true,
      nextBtnText: "다음",
      prevBtnText: "이전",
      doneBtnText: "완료",
      steps: [
        {
          element: "#chat-preview-container",
          popover: {
            title: '<span>대화 시작하기</span>',
            description: "예시 문구를 클릭하여 사용자 입장에서 젠투와 대화를 시작해보세요. 다음을 누르면 예시가 자동 입력돼요.",
            side: "bottom",
            align: "end",
          },
        },
        {
          element: "#chat-preview-input",
          popover: {
            title: '<span>가이드라인 요청하기</span>',
            description: "젠투에게 가이드라인을 써달라고 요청할 수도 있어요. 가볍게 시작해볼까요? 다음을 누르면 예시 문장이 자동 입력돼요.",
            side: "bottom",
            align: "end",
          },
        },
      ],
    });
    // <span class="driver-popover-tip-badge">Tip</span>
    tour.drive();
  };

  return (
    <div style={{ padding: 40 }}>
      <h2 id="test-highlight" style={{ marginBottom: 20 }}>
        driver.js 테스트 하이라이트 영역
      </h2>
      <button id="test-button" onClick={startTour} type="button">
        투어 시작
      </button>
    </div>
  );
};

export default DriverTest;
