import { usePostHog } from 'posthog-js/react';
import { useCallback, useRef } from 'react';

// 이벤트 이름 상수
export const TRACKING_EVENTS = {
  // 인증 관련
  USER_LOGIN: 'user_login',
  USER_SIGNUP: 'user_signup',
  USER_LOGOUT: 'user_logout',
  
  // 가이드라인 관련
  GUIDELINE_CREATED: 'guideline_created',
  GUIDELINE_UPDATED: 'guideline_updated',
  GUIDELINE_DELETED: 'guideline_deleted',
  GUIDELINE_EDITOR_OPENED: 'guideline_editor_opened',
  
  // 채팅 위젯 관련
  WIDGET_SETTING_CHANGED: 'widget_setting_changed',
  WIDGET_POSITION_UPDATED: 'widget_position_updated',
  WIDGET_DEPLOYED: 'widget_deployed',
  
  // 대시보드 관련
  DASHBOARD_VIEWED: 'dashboard_viewed',
  ANALYTICS_VIEWED: 'analytics_viewed',
  DATE_RANGE_CHANGED: 'date_range_changed',
  
  // 결제 관련
  PLAN_UPGRADED: 'plan_upgraded',
  PLAN_DOWNGRADED: 'plan_downgraded',
  PAYMENT_FAILED: 'payment_failed',
  
  // 튜토리얼 관련
  TUTORIAL_STARTED: 'tutorial_started',
  TUTORIAL_COMPLETED: 'tutorial_completed',
  TUTORIAL_STEP_COMPLETED: 'tutorial_step_completed',
  
  // 실험 관련
  EXPERIMENT_FEATURE_TOGGLED: 'experiment_feature_toggled',
  
  // 에러 관련
  ERROR_OCCURRED: 'error_occurred',
};

// 사용자 속성 상수
export const USER_PROPERTIES = {
  PARTNER_TYPE: 'partner_type',
  PLAN_TYPE: 'plan_type',
  ACCESS_LEVEL: 'access_level',
  SHOP_ID: 'shop_id',
  IS_DEPLOYED: 'is_deployed',
  INITIALIZE_STATE: 'initialize_state',
  IS_INTERNAL_USER: 'is_internal_user',
  USER_EMAIL: 'user_email',
  USER_ROLE: 'user_role',
};

export const usePostHogTracking = () => {
  const posthog = usePostHog();
  const lastTrackedPage = useRef(null);
  const lastTrackedTime = useRef(0);

  // 내부 사용자 식별 방법들
  const INTERNAL_USER_IDS = [
    'internal_user_1',
    'internal_user_2',
    // 내부 사용자 ID 목록
  ];

  const INTERNAL_IP_RANGES = [
    '192.168.1.',
    '10.0.0.',
    // 내부 IP 대역
  ];

  const checkIsInternalUser = () => {
    // 1. 사용자 ID 기반 확인
    const userId = sessionStorage.getItem('userId');
    if (INTERNAL_USER_IDS.includes(userId)) {
      return true;
    }

    // 2. 환경변수 기반 확인
    const isInternalEnv = import.meta.env.VITE_IS_INTERNAL_USER === 'true';
    if (isInternalEnv) {
      return true;
    }

    // 3. 세션 스토리지 플래그 확인
    const isInternalFlag = sessionStorage.getItem('isInternalUser') === 'true';
    if (isInternalFlag) {
      return true;
    }

    return false;
  };

  const identifyUser = useCallback((userId, properties = {}) => {
    if (!posthog) return;
    
    const userEmail = properties[USER_PROPERTIES.USER_EMAIL] || sessionStorage.getItem('email');
    const isInternalUser = checkIsInternalUser(userEmail);
    
    posthog.identify(userId, {
      [USER_PROPERTIES.PARTNER_TYPE]: sessionStorage.getItem('ptt'),
      [USER_PROPERTIES.PLAN_TYPE]: sessionStorage.getItem('planType'),
      [USER_PROPERTIES.ACCESS_LEVEL]: sessionStorage.getItem('l'),
      [USER_PROPERTIES.SHOP_ID]: sessionStorage.getItem('sid'),
      [USER_PROPERTIES.IS_DEPLOYED]: sessionStorage.getItem('isDeployed'),
      [USER_PROPERTIES.INITIALIZE_STATE]: sessionStorage.getItem('initializeState'),
      [USER_PROPERTIES.IS_INTERNAL_USER]: isInternalUser,
      [USER_PROPERTIES.USER_EMAIL]: userEmail,
      [USER_PROPERTIES.USER_ROLE]: isInternalUser ? 'internal' : 'customer',
      ...properties,
    });
  }, [posthog]);

  const trackEvent = useCallback((eventName, properties = {}) => {
    if (!posthog) return;
    
    const isInternalUser = checkIsInternalUser();
    
    // 환경변수로 내부 사용자 트래킹 제어
    const shouldTrackInternalUsers = import.meta.env.VITE_TRACK_INTERNAL_USERS === 'true';
    
    // 내부 사용자의 경우 이벤트 전송을 건너뛰거나 별도 플래그 추가
    const shouldTrack = !isInternalUser || shouldTrackInternalUsers || properties.forceTrack === true;
    
    const userEmail = sessionStorage.getItem('email');
    
    if (!shouldTrack) {
      console.log(`[PostHog] Skipping event "${eventName}" for internal user: ${userEmail}`);
      return;
    }
    const defaultProperties = {
      partner_type: sessionStorage.getItem('ptt'),
      partner_id: sessionStorage.getItem('ptid'),
      shop_id: sessionStorage.getItem('sid'),
      plan_type: sessionStorage.getItem('planType'),
      access_level: sessionStorage.getItem('l'),
      is_deployed: sessionStorage.getItem('isDeployed'),
      initialize_state: sessionStorage.getItem('initializeState'),
      is_internal_user: isInternalUser,
      user_email: userEmail,
      user_role: isInternalUser ? 'internal' : 'customer',
      timestamp: new Date().toISOString(),
    };

    posthog.capture(eventName, {
      ...defaultProperties,
      ...properties,
    });
  }, [posthog]);

  const trackPageView = useCallback((pageName, properties = {}) => {
    const now = Date.now();
    const pageKey = `${pageName}-${JSON.stringify(properties)}`;
    
    // 같은 페이지를 1초 내에 다시 트래킹하지 않음
    if (lastTrackedPage.current === pageKey && now - lastTrackedTime.current < 1000) {
      console.log(`[PostHog] Skipping duplicate page view: ${pageName}`);
      return;
    }
    
    lastTrackedPage.current = pageKey;
    lastTrackedTime.current = now;
    
    trackEvent('page_viewed', {
      page_name: pageName,
      ...properties,
    });
  }, [trackEvent]);

  const trackError = useCallback((error, context = {}) => {
    trackEvent(TRACKING_EVENTS.ERROR_OCCURRED, {
      error_message: error.message,
      error_stack: error.stack,
      error_name: error.name,
      ...context,
    });
  }, [trackEvent]);

  return {
    identifyUser,
    trackEvent,
    trackPageView,
    trackError,
    TRACKING_EVENTS,
    USER_PROPERTIES,
  };
}; 