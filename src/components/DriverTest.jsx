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
          element: "#test-highlight",
          popover: {
            title: '<span class="driver-popover-tip-badge">Tip</span> <span>TooltipTitle</span>',
            description: "TooltipBody",
            side: "bottom",
            align: "start",
          },
        },
        {
          element: "#test-button",
          popover: {
            title: '<span class="driver-popover-tip-badge">Tip</span> <span>투어 시작 버튼</span>',
            description: "이 버튼을 눌러 투어를 시작할 수 있습니다.",
          },
        },
      ],
    });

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
