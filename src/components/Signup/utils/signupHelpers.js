import { stripHyphens } from '../../../apis/services/utils.jsx';

/**
 * Cafe24 스토어 정보를 SignupV2용 payload로 변환
 */
export const transformCafe24StoreToSignupPayload = (storeInfo, baseSignupUser) => {
  const {
    email,
    mall_url: mallUrl,
    phone: phoneNumber,
    company_name: partnerCompanyName,
    president_name: manager,
    base_domain: baseDomain,
  } = storeInfo.store;

  const normalizedMallUrl =
    mallUrl && mallUrl.trim() !== ''
      ? mallUrl
      : baseDomain
        ? baseDomain.startsWith('http')
          ? baseDomain
          : `https://${baseDomain}`
        : '';

  return {
    ...baseSignupUser,
    provider: 'cafe24',
    email,
    mallUrl: normalizedMallUrl,
    phoneNumber: stripHyphens(phoneNumber),
    partnerCompanyName,
    manager,
  };
};

/**
 * SignupV2 entry 트래킹을 위한 데이터 추출
 */
export const extractTrackingData = (signupPayload) => {
  const { provider, email, mallUrl, phoneNumber, partnerCompanyName, manager } = signupPayload;
  return {
    provider,
    email,
    mallUrl,
    phoneNumber,
    partnerCompanyName,
    manager,
  };
};


export const transformGodomallStoreToSignupPayload = (storeInfo, baseSignupUser) => {
  const {
    email,
    mallUrl,
    phoneNumber,
    partnerCompanyName,
    manager,
  } = storeInfo;

  const normalizedMallUrl =
    mallUrl?.startsWith('http')
      ? mallUrl
      : `https://${mallUrl}`;

  return {
    ...baseSignupUser,
    provider: 'godomall',
    email,
    mallUrl: normalizedMallUrl,
    phoneNumber: stripHyphens(phoneNumber),
    partnerCompanyName,
    manager,
  };
};