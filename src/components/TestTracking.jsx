import { usePostHogTracking } from '../hooks/usePostHogTracking';

const TestTracking = () => {
  const { trackEvent, identifyUser, TRACKING_EVENTS } = usePostHogTracking();

  const handleTestLogin = () => {
    identifyUser('test-user-123', {
      email: 'test@example.com',
      partner_type: 'shopify',
      plan_type: 'premium',
    });
    
    trackEvent(TRACKING_EVENTS.user.LOGIN, {
      login_method: 'test',
      partner_type: 'shopify',
    });
    
    console.log('Test login event sent!');
  };

  const handleTestInternalLogin = () => {
    identifyUser('internal-user-123', {
      email: 'dev@gentooai.com',
      partner_type: 'shopify',
      plan_type: 'premium',
    });
    
    trackEvent(TRACKING_EVENTS.user.LOGIN, {
      login_method: 'internal_test',
      partner_type: 'shopify',
    });
    
    console.log('Internal user login event sent! (should be filtered)');
  };

  const handleTestForceTrack = () => {
    identifyUser('internal-user-123', {
      email: 'dev@gentooai.com',
      partner_type: 'shopify',
      plan_type: 'premium',
    });
    
    trackEvent(TRACKING_EVENTS.user.LOGIN, {
      login_method: 'force_track',
      partner_type: 'shopify',
      forceTrack: true, // 내부 사용자도 강제로 트래킹
    });
    
    console.log('Force track event sent! (should be tracked even for internal user)');
  };

  const handleTestGuideline = () => {
    trackEvent(TRACKING_EVENTS.guideline.CREATED, {
      guideline_type: 'custom',
      guideline_id: 'test-guideline-123',
    });
    
    console.log('Test guideline event sent!');
  };

  const handleTestError = () => {
    trackEvent(TRACKING_EVENTS.error.OCCURRED, {
      error_context: 'test_error',
      error_message: 'This is a test error',
    });
    
    console.log('Test error event sent!');
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <h3>PostHog 트래킹 테스트</h3>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button type="button" onClick={handleTestLogin} style={{ padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}>
          테스트 로그인
        </button>
        <button type="button" onClick={handleTestInternalLogin} style={{ padding: '10px', backgroundColor: '#ffc107', color: 'black', border: 'none', borderRadius: '4px' }}>
          내부 사용자 로그인 (필터링됨)
        </button>
        <button type="button" onClick={handleTestForceTrack} style={{ padding: '10px', backgroundColor: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px' }}>
          강제 트래킹
        </button>
        <button type="button" onClick={handleTestGuideline} style={{ padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}>
          테스트 가이드라인 생성
        </button>
        <button type="button" onClick={handleTestError} style={{ padding: '10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}>
          테스트 에러
        </button>
      </div>
      <p style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
        개발자 도구 콘솔에서 이벤트 전송 확인 가능
      </p>
    </div>
  );
};

export default TestTracking; 