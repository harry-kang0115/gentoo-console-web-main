import { usePostHog } from 'posthog-js/react';
import { useCallback, useRef } from 'react';

export const TRACKING_EVENTS = {
  user: {
    LOGIN: 'user_login',
    SIGNUP: 'user_signup',
    LOGOUT: 'user_logout',
  },
  guideline: {
    CREATED: 'guideline_created',
    UPDATED: 'guideline_updated',
    DELETED: 'guideline_deleted',
    EDITOR_OPENED: 'guideline_editor_opened',
  },
  chatbot: {
    SETTING_CHANGED: 'chatbot_setting_changed',
    POSITION_UPDATED: 'chatbot_position_updated',
    DEPLOYED: 'chatbot_deployed',
  },
  dashboard: {
    VIEWED: 'dashboard_viewed',
    DATE_RANGE_CHANGED: 'date_range_changed',
  },
  analytics: {
    VIEWED: 'analytics_viewed',
    DATE_RANGE_CHANGED: 'date_range_changed',
  },
  payment: {
    PLAN_CLICKED: 'plan_clicked',
    SUCCESS: 'payment_success',
    FAILED: 'payment_failed',
  },
  error: {
    OCCURRED: 'error_occurred',
  },
  tutorial: {
    STARTED: 'tutorial_started',
    COMPLETED: 'tutorial_completed',
  },
};

export const USER_PROPERTIES = {
  PARTNER_TYPE: 'partner_type',
  PLAN_TYPE: 'plan_type',
  ACCESS_LEVEL: 'access_level',
  SHOP_ID: 'shop_id',
  SHOP_NAME: 'shop_name',
  IS_DEPLOYED: 'is_deployed',
  INITIALIZE_STATE: 'initialize_state',
  IS_INTERNAL_USER: 'is_internal_user',
  USER_EMAIL: 'user_email',
  USER_ROLE: 'user_role',
  IS_PAID: 'is_paid',
};

// 평소에는 true로 두고, 개발 중 로깅이 너무 많을 때 false로 변경
const ENABLE_TRACKING_IN_DEV = true; // 개발자가 제어하는 플래그

export const usePostHogTracking = () => {
  const posthog = usePostHog();
  const lastTrackedPage = useRef(null);
  const lastTrackedTime = useRef(0);
  const checkIsInternalUser = () => {
    const isInternalUser = localStorage.getItem('isInternalUser');
    if (isInternalUser === 'true') {
      return true;
    }
    if (isInternalUser === 'false') {
      return false;
    }

    const internalOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'https://dev-console.gentooai.com',
      'https://stage-console.gentooai.com',
    ];
    const isInternalOrigin = internalOrigins.includes(window.location.origin);
    localStorage.setItem('isInternalUser', isInternalOrigin.toString());
    return isInternalOrigin;
  };

  const isInternalUser = checkIsInternalUser();

  const identifyUser = useCallback(
    (userEmail, properties = {}) => {
      if (!posthog || !ENABLE_TRACKING_IN_DEV) return;

      const shopName = sessionStorage.getItem('shopName');
      const shopId = sessionStorage.getItem('sid');
      const personIdentifier = shopName || shopId;
      const partnerType = sessionStorage.getItem('ptt');
      const planType = sessionStorage.getItem('planType');
      const accessLevel = sessionStorage.getItem('l');
      const isPaid = Number(accessLevel) > 0;
      posthog.identify(personIdentifier, {
        [USER_PROPERTIES.PARTNER_TYPE]: partnerType,
        [USER_PROPERTIES.PLAN_TYPE]: planType,
        [USER_PROPERTIES.ACCESS_LEVEL]: accessLevel,
        [USER_PROPERTIES.SHOP_ID]: shopId,
        [USER_PROPERTIES.SHOP_NAME]: shopName,
        [USER_PROPERTIES.IS_DEPLOYED]: sessionStorage.getItem('isDeployed'),
        [USER_PROPERTIES.INITIALIZE_STATE]: sessionStorage.getItem('initializeState'),
        [USER_PROPERTIES.IS_INTERNAL_USER]: isInternalUser,
        [USER_PROPERTIES.USER_EMAIL]: userEmail,
        [USER_PROPERTIES.USER_ROLE]: isInternalUser ? 'internal' : 'customer',
        [USER_PROPERTIES.IS_PAID]: isPaid,
        ...properties,
      });
    },
    [posthog, ENABLE_TRACKING_IN_DEV, isInternalUser],
  );

  const trackEvent = useCallback(
    (eventName, properties = {}) => {
      if (!posthog || !ENABLE_TRACKING_IN_DEV) return;

      const defaultProperties = {
        partner_type: sessionStorage.getItem('ptt'),
        partner_id: sessionStorage.getItem('ptid'),
        shop_id: sessionStorage.getItem('sid'),
        shop_name: sessionStorage.getItem('shopName'),
        plan_type: sessionStorage.getItem('planType'),
        access_level: sessionStorage.getItem('l'),
        is_deployed: sessionStorage.getItem('isDeployed'),
        initialize_state: sessionStorage.getItem('initializeState'),
        is_internal_user: isInternalUser,
        user_email: sessionStorage.getItem('email'),
        user_role: isInternalUser ? 'internal' : 'customer',
        timestamp: new Date().toISOString(),
      };

      posthog.capture(eventName, {
        ...defaultProperties,
        ...properties,
      });
    },
    [posthog, ENABLE_TRACKING_IN_DEV, isInternalUser],
  );

  const trackPageView = useCallback(
    (pageName, properties = {}) => {
      if (!ENABLE_TRACKING_IN_DEV) return;

      const now = Date.now();
      const pageKey = `${pageName}-${JSON.stringify(properties)}`;

      const isSamePage = lastTrackedPage.current === pageKey;
      const isWithinOneSecond = now - lastTrackedTime.current < 1000;

      if (isSamePage && isWithinOneSecond) {
        console.log(`[PostHog] Skipping duplicate page view: ${pageName}`);
        return;
      }

      lastTrackedPage.current = pageKey;
      lastTrackedTime.current = now;

      trackEvent('page_viewed', {
        page_name: pageName,
        ...properties,
      });
    },
    [trackEvent, ENABLE_TRACKING_IN_DEV],
  );

  const trackError = useCallback(
    (error, context = {}) => {
      if (!ENABLE_TRACKING_IN_DEV) return;

      trackEvent(TRACKING_EVENTS.error.OCCURRED, {
        error_message: error.message,
        error_stack: error.stack,
        error_name: error.name,
        ...context,
      });
    },
    [trackEvent, ENABLE_TRACKING_IN_DEV],
  );

  return {
    identifyUser,
    trackEvent,
    trackPageView,
    trackError,
    TRACKING_EVENTS,
    USER_PROPERTIES,
  };
};
