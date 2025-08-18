export interface GlobalToastContextType {
  showLoadingToast: (message: string, onTimeout?: () => void) => void;
  hideLoadingToast: () => void;
  isLoadingToastVisible: boolean;
}
