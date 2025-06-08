import { ErrorMessage } from '../../components/Units/Alerts.jsx';
import { useTranslation } from 'react-i18next';

export const getErrorMessage = (location) => {
  const { t } = useTranslation();
  // temp exceptional for dlst
  const partnerType = sessionStorage.getItem('ptt');
  if (partnerType === 'dlst') return;

  let text;
  let state;
  const initializeState = sessionStorage.getItem('initializeState');
  const isAnalyticsReady = sessionStorage.getItem('isAnalytisReady');
  const isDeployed = JSON.parse(sessionStorage.getItem('isDeployed'));
  const userAccessLevel = sessionStorage.getItem('l');
  const isExpired = JSON.parse(sessionStorage.getItem('isExp'));

  if (isExpired) {
    state = 'expired';
  } else if (isDeployed) {
    state = 'deployed';
  } else if (Number(initializeState) < 2) {
    state = 'loading';
  } else if (Number(initializeState) === 2) {
    state = 'ready';
  }

  const textData = {
    '/home': {
      loading: t('general.errorMessage.loading'),
      ready: null,
      expired: t('general.errorMessage.expired'),
      deployed: null,
    },
    '/home/dashboard': {
      loading:
        t('general.errorMessage.deployed'),
      ready:
        t('general.errorMessage.deployed'),
      expired:
        t('general.errorMessage.deployed'),
      deployed: null,
    },
    '/home/analytics': {
      loading: t('general.errorMessage.deployed'),
      ready: t('general.errorMessage.deployed'),
      expired: t('general.errorMessage.deployed'),
      deployed: null,
    },
    '/home/experiment': {
      loading: t('general.errorMessage.dataTraining'),
      ready: null,
      expired: null,
      deployed: null,
    },
  };

  switch (location) {
    case '/home':
      text = textData['/home'][state];
      break;
    case '/home/dashboard':
      text = textData['/home/dashboard'][state];
      break;
    case '/home/analytics':
      text = textData['/home/analytics'][state];
      break;
    case '/home/experiment':
      text = textData['/home/experiment'][state];
      break;
    default:
      break;
  }

  if (text) {
    return <ErrorMessage text={text} />;
  }
};

export const validateInput = (type, value, password) => {
  let exp;
  let res;
  switch (type) {
    case 'email':
      exp = /^[a-zA-Z0-9+-\_.]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
      res = new RegExp(exp).test(value);
      return res;
    case 'password':
      exp = /^[a-zA-Z0-9\{\}\[\]\/?.,;:|\)*~`!^\-_+<>@\#$%&\\\=\(\'\"]{8,16}$/;
      res = new RegExp(exp).test(value);
      return res;
    case 'passwordConfirm': {
      const passwordVal = password || document.getElementById('signup-input-1')?.value;
      res = passwordVal === value;
      return res;
    }
    case 'accessCode':
      exp = /^[a-zA-Z0-9]{6,6}$/;
      res = new RegExp(exp).test(value);
      return res;
    default:
      res = value.length > 0;
      return false;
  }
};
