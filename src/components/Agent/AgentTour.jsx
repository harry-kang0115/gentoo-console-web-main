import { useEffect } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import '../../style/driverCustom.css';
import { TOUR_CONFIG, TOUR_STEPS } from './constants/tourConfig';

const AgentTour = ({
  sendPostMessageToChatPreview,
  // setIsSpotlightActive,
  shouldAutoStart = false,
  tourRef,
  currentStepRef,
  onFinishTour,
}) => {
  const handleChatPreviewMessage = (e) => {
    if (e.origin !== TOUR_CONFIG.CHAT_PREVIEW_ORIGIN) return;

    const { type, streamType } = e.data;
    console.log('e.data', e.data);
    if (
      type === TOUR_CONFIG.MESSAGE_TYPES.STREAM_END &&
      streamType === TOUR_CONFIG.STREAM_TYPES.SEND_SAMPLE_TEXT
    ) {
      tourRef.current?.drive(currentStepRef.current + 1);
    }

    if (currentStepRef.current > 0 && type === TOUR_CONFIG.MESSAGE_TYPES.SEND_BUTTON_CLICK) {
      tourRef.current?.destroy();
    }

    if (currentStepRef.current === 1 && type === TOUR_CONFIG.MESSAGE_TYPES.STREAM_END) {
      currentStepRef.current = tourRef.current.getActiveIndex();
      tourRef.current?.drive(3);
    }

    if (
      type === TOUR_CONFIG.MESSAGE_TYPES.STREAM_END &&
      streamType === TOUR_CONFIG.STREAM_TYPES.ENTER_GENTOO_FEEDBACK_DONE
    ) {
      currentStepRef.current = tourRef.current.getActiveIndex();
      tourRef.current?.drive(4);
    }
  };

  useEffect(() => {
    window.addEventListener('message', handleChatPreviewMessage);
    return () => window.removeEventListener('message', handleChatPreviewMessage);
  }, []);

  useEffect(() => {
    if (currentStepRef.current === 0 && shouldAutoStart) {
      startTour();
    }
  }, [shouldAutoStart]);

  const createStepHandlers = (stepIndex) => ({
    onNextClick: () => {
      switch (stepIndex) {
        case 0:
          console.log('step 0');
          sendPostMessageToChatPreview('sendSampleText');
          currentStepRef.current = tourRef.current.getActiveIndex();
          tourRef.current.destroy();
          break;
        case 1:
          console.log('step 1 - enterGentooRequest 호출됨');
          console.log('현재 tour 상태:', {
            currentStep: currentStepRef.current,
            activeIndex: tourRef.current?.getActiveIndex(),
            shouldAutoStart
          });
          sendPostMessageToChatPreview('enterGentooRequest');
          currentStepRef.current = tourRef.current.getActiveIndex();
          tourRef.current?.drive(currentStepRef.current + 1);
          break;
        case 3:
          console.log('step 3');
          sendPostMessageToChatPreview('enterGentooFeedback');
          tourRef.current.destroy();
          break;
        default:
          break;
      }
    },
    onCloseClick: () => onFinishTour(),
    onDoneClick: () => onFinishTour(),
  });

  const startTour = () => {
    const tourStepsWithHandlers = TOUR_STEPS.map((step, index) => ({
      ...step,
      popover: {
        ...step.popover,
        ...createStepHandlers(index),
      },
    }));
    console.log('tour', {
      ...TOUR_CONFIG.DRIVER_OPTIONS,
      steps: tourStepsWithHandlers,
    });
    const tour = driver({
      ...TOUR_CONFIG.DRIVER_OPTIONS,
      steps: tourStepsWithHandlers,
    });

    tourRef.current = tour;
    tour.drive();
  };

  return null;
};

export default AgentTour;
