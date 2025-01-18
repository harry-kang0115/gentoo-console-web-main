import React, { useState, useEffect } from "react";
import { Prompt, useLocation, useHistory } from "react-router-dom";
import {ConfirmModal} from "./Modal";

const CustomPrompt = ({ props }) => {
  const { isBlocked, isModalOpen, setIsModalOpen } = props;
  const location = useLocation();
  const history = useHistory();
  const [lastLocation, setLastLocation] = useState(location);
  const [confirmedNavigation, setConfirmedNavigation] = useState(false);
  const [shouldUnload, setShouldUnload] = useState(false);

  const showModal = (nextLocation) => {
    // We will add this function in a later section
    openModal();
    setLastLocation(nextLocation);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setShouldUnload(false);
  };

  const openModal = () => {
    setIsModalOpen(true);
  };

  const handleBlockedRoute = (nextLocation) => {
    if (!confirmedNavigation && isBlocked) {
      showModal(nextLocation);
      return false;
    }

    return true;
  };

  const handleConfirmNavigationClick = () => {
    // We will add this function in a later section
    closeModal();
    setConfirmedNavigation(true);
  };

  // Block react routes
  useEffect(() => {
    if (confirmedNavigation && lastLocation) {
      // Navigate to the previous blocked location with your navigate function
      history.push(lastLocation.pathname);
    }
  }, [confirmedNavigation, lastLocation, history]);

  // Block non-react routes
  useEffect(() => {
    const unload = (event) => {
      if (isBlocked && !shouldUnload) {
        // eslint-disable-next-line no-param-reassign
        event.returnValue = '변경사항이 저장되지 않을 수 있습니다';
      }
      if (shouldUnload) {
        // eslint-disable-next-line no-param-reassign
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", unload);

    return () => window.removeEventListener("beforeunload", unload);
  }, [isBlocked, shouldUnload]);

  return (
    <>
        <Prompt when message={handleBlockedRoute} />
        { isModalOpen && 
            <ConfirmModal 
                title={'페이지를 나가시겠습니까?'} 
                subText={'변경사항이 저장되지 않을 수 있습니다'} 
                submitFunc={handleConfirmNavigationClick} 
                cancelFunc={closeModal}
                setIsModalVisible={setIsModalOpen}
                confirmText={'나가기'}
                cancelText={'취소'}
            /> 
        }
    </>
  );
};


//export default CustomPrompt;