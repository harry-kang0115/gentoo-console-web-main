export const INITIAL_SIGNUP_STEP = 1;
export const INITIAL_PASSWORD = '12345';

export const INITIAL_SIGNUP_USER = {
  provider: '',
  email: '',
  password: INITIAL_PASSWORD,
  partnerCompanyName: '',
  mallUrl: '',
  manager: '',
  phoneNumber: '',
  tosVersion: '',
  tosAgree: true,
  isTest: false,
  // isInitialAutoDeploy: true,
};

export const EMAIL_REGEX = /^[a-zA-Z0-9+\-_.]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

export const PRIVACY_POLICY_URL = 'https://www.gentooai.com/?mode=privacy';
