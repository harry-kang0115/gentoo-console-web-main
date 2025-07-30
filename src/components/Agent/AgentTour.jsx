import { useEffect, useRef } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import '../../style/driverCustom.css';
import { TOUR_CONFIG, TOUR_STEPS } from './constants/tourConfig';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';

const AgentTour = ({
  sendPostMessageToChatPreview,
  shouldAutoStart = false,
  tourRef,
  currentStepRef,
  onFinishTour,
}) => {
  const { trackEvent } = usePostHogTracking();
  const hasTrackedFirstStep = useRef(false);

  const handleChatPreviewMessage = (e) => {
    if (e.origin !== TOUR_CONFIG.CHAT_PREVIEW_ORIGIN) return;

    const { type, streamType } = e.data;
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
          sendPostMessageToChatPreview('sendSampleText');
          currentStepRef.current = tourRef.current.getActiveIndex();
          tourRef.current.destroy();
          trackEvent('tour_step_completed', {
            tour_type: 'agent_guideline',
            step: 'SEND_SAMPLE_TEXT',
          });
          break;
        case 1:
          sendPostMessageToChatPreview('enterGentooRequest');
          currentStepRef.current = tourRef.current.getActiveIndex();
          tourRef.current?.drive(currentStepRef.current + 1);
          trackEvent('tour_step_completed', {
            tour_type: 'agent_guideline',
            step: 'ENTER_GENTOO_REQUEST',
          });
          break;
        case 3:
          sendPostMessageToChatPreview('enterGentooFeedback');
          tourRef.current.destroy();
          trackEvent('tour_step_completed', {
            tour_type: 'agent_guideline',
            step: 'ENTER_GENTOO_FEEDBACK',
          });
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

    const tour = driver({
      ...TOUR_CONFIG.DRIVER_OPTIONS,
      steps: tourStepsWithHandlers,
    });

    tourRef.current = tour;
    tour.drive();

    if (!hasTrackedFirstStep.current) {
      trackEvent('tour_started', {
        tour_type: 'agent_guideline',
        step: 'STARTED',
      });
      hasTrackedFirstStep.current = true;
    }
  };

  return null;
};

export default AgentTour;
