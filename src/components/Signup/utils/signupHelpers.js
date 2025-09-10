import { stripHyphens } from '../../../apis/services/utils.jsx';

/**
 * Cafe24 스토어 정보를 SignupV2용 payload로 변환
 */
export const transformCafe24StoreToSignupPayload = (storeInfo, baseSignupUser) => {
  const {
    mallId,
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

  const safeEmail = 
    (!email || email.trim() === '') 
      ? mallId+'@noemail.cafe24.com'
      : email;

  return {
    ...baseSignupUser,
    provider: 'cafe24',
    email: safeEmail,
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
    godomallMallId,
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

  const safeEmail = 
    (!email || email.trim() === '') 
      ? godomallMallId+'@noemail.godomall.com'
      : email;

  return {
    ...baseSignupUser,
    provider: 'godomall',
    email: safeEmail,
    mallUrl: normalizedMallUrl,
    phoneNumber: stripHyphens(phoneNumber),
    partnerCompanyName,
    manager,
  };
};