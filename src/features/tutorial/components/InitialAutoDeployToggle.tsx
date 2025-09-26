import IconCheck from "@/components/Units/IconCheck";
import { updateShopInfo } from "@/apis/api/shop/api";
import { usePartnerStore } from "@/shared/store/partnerStore";
import { useState, useEffect } from "react";
import { usePostHogTracking } from "@/hooks/usePostHogTracking";

interface InitialAutoDeployToggleProps {
  shopId: string;
  isInitialAutoDeploy: boolean;
  isTrainingCompleted: boolean;
}

export const InitialAutoDeployToggle = (props: InitialAutoDeployToggleProps) => {
  const { shopId, isInitialAutoDeploy, isTrainingCompleted } = props;
  const isDeployed = usePartnerStore(state => state.isDeployed);
  const [isEnabledInitialAutoDeploy, setIsEnabledInitialAutoDeploy] = useState(isInitialAutoDeploy);
  const { trackEvent } = usePostHogTracking();

  useEffect(() => {
    setIsEnabledInitialAutoDeploy(isInitialAutoDeploy);
  }, [isInitialAutoDeploy]);

  if (isTrainingCompleted && !isInitialAutoDeploy) {
    return null;
  }

  const handleToggleClick = async () => {
    if (isDeployed) {
      return;
    }
    const originalValue = isEnabledInitialAutoDeploy;
    const paramsToUpdate = !originalValue;

    setIsEnabledInitialAutoDeploy(paramsToUpdate);

    try {
      if (shopId) {
        await updateShopInfo(shopId as string, { isInitialAutoDeploy: paramsToUpdate });
      }
      trackEvent("tutorial_auto_deploy_toggle", {
        before: originalValue,
        after: paramsToUpdate,
      });
    } catch (error) {
      setIsEnabledInitialAutoDeploy(originalValue);
    }
  };

  return (
    <div style={{
      display: 'flex',
      padding: '12px 16px',
      justifyContent: 'space-between',
      alignItems: 'center',
      alignSelf: 'stretch',
      borderRadius: '10px',
      backgroundColor: 'var(--gray-gray100, #F5F5F5)',
      marginBottom: '12px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            {isDeployed && (
              <IconCheck
                fill={isDeployed ? '#666' : '#D9D9D9'}
                title={isDeployed ? '첫 배포 완료' : '첫 배포 예약'}
              />
            )}
            <div style={{
              fontSize: '12px',
              fontWeight: '800',
              color: '#666',
            }}>
              {isDeployed ? '첫 배포 완료' : '첫 배포 예약'}
            </div>
          </div>
          <div style={{
            fontSize: '12px',
            color: '#666'
          }}>
            {isDeployed
              ? '젠투가 쇼핑몰에 배포되었습니다. 남은 단계를 완료하여 내 쇼핑몰에 더욱 최적화된 젠투를 만나보세요.'
              : '데이터 학습이 끝나면 젠투가 쇼핑몰에 자동 배포되어 고객에게 보여집니다'}
          </div>
        </div>
      </div>
      {isDeployed ? null : (
        <div
          style={{
            width: '44px',
            height: '24px',
            borderRadius: '12px',
            backgroundColor: isEnabledInitialAutoDeploy ? '#0CBD48' : '#D9D9D9',
            position: 'relative',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onClick={handleToggleClick}
        >
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: '#FFF',
            position: 'absolute',
            top: '2px',
            left: isEnabledInitialAutoDeploy ? '22px' : '2px',
            transition: 'all 0.2s ease',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }} />
        </div>
      )}
    </div>
  );
};
