// 내부 사용자 설정 관리 유틸리티

// 내부 사용자 ID 목록 (실제 내부 사용자 ID로 교체)
export const INTERNAL_USER_IDS = [
  'internal_dev_1',
  'internal_dev_2',
  'internal_test_1',
  // 실제 내부 사용자 ID 추가
];

// 내부 사용자 설정 함수들
export const setInternalUserFlag = (isInternal = true) => {
  sessionStorage.setItem('isInternalUser', isInternal.toString());
};

export const clearInternalUserFlag = () => {
  sessionStorage.removeItem('isInternalUser');
};

export const isInternalUser = () => {
  // 1. 세션 스토리지 플래그 확인
  const sessionFlag = sessionStorage.getItem('isInternalUser');
  if (sessionFlag === 'true') {
    return true;
  }

  // 2. 사용자 ID 확인
  const userId = sessionStorage.getItem('userId');
  if (userId && INTERNAL_USER_IDS.includes(userId)) {
    return true;
  }

  // 3. 환경변수 확인
  const envFlag = import.meta.env.VITE_IS_INTERNAL_USER === 'true';
  if (envFlag) {
    return true;
  }

  // 4. URL 파라미터 확인 (개발용)
  const urlParams = new URLSearchParams(window.location.search);
  const urlFlag = urlParams.get('internal') === 'true';
  if (urlFlag) {
    return true;
  }

  return false;
};

// 개발 환경에서 내부 사용자 플래그 설정
export const setupInternalUserForDevelopment = () => {
  if (import.meta.env.MODE === 'development') {
    // 개발 환경에서는 자동으로 내부 사용자로 설정
    setInternalUserFlag(true);
    console.log('[Internal User] Development mode: Set as internal user');
  }
};

// URL 파라미터로 내부 사용자 토글
export const toggleInternalUserFromURL = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const internalParam = urlParams.get('internal');
  
  if (internalParam === 'true') {
    setInternalUserFlag(true);
    console.log('[Internal User] Set as internal user via URL parameter');
  } else if (internalParam === 'false') {
    setInternalUserFlag(false);
    console.log('[Internal User] Set as external user via URL parameter');
  }
}; 