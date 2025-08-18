import { feCustomErrorCode } from "@/data/errorCode";

interface HandleSetErrorToastMessageProps {
    errorCode: string;
    setErrorToastMessage: (message: string) => void;
    setErrorToastHasCta?: (hasCta: boolean) => void;
}

export const handleSetErrorToastMessage = (props: HandleSetErrorToastMessageProps) => {
    const { errorCode, setErrorToastMessage, setErrorToastHasCta } = props;

    if (setErrorToastHasCta) {
        if (errorCode === feCustomErrorCode.designModeFetchError.code) {
            setErrorToastHasCta(false);
        } else {
            setErrorToastHasCta(true);
        }
    }
  
    if (!errorCode) {
        setErrorToastMessage('general.toast.fallbackError');
        return;
    }

    switch (errorCode) {
        case feCustomErrorCode.designModeDeployError.code:
            setErrorToastMessage(feCustomErrorCode.designModeDeployError.message);
            break;
        case feCustomErrorCode.designModeFetchError.code:
            setErrorToastMessage(feCustomErrorCode.designModeFetchError.message);
            break;
        default:
            setErrorToastMessage('general.toast.fallbackError');
            break;
    }
};