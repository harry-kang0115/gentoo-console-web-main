import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getShopifyRedirectLoginToken, postShopifyRedirect } from '../apis/api/auth/api';
import { storeInitData } from '../apis/services/init';
import i18n from '../i18n.jsx';

const RedirectShopify = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const shopifySessionToken = searchParams.get('token');
  const shopifyAppName = searchParams.get('appName');
  localStorage.setItem('lang', 'en');
  console.log('lang', localStorage.getItem('lang'));
  i18n.changeLanguage('en');

  useEffect(() => {
    const checkShopifyRedirect = async () => {
      if (!shopifySessionToken || !shopifyAppName) {
        navigate('/');
        return;
      }

      const responseUrl = await getShopifyRedirectLoginToken(shopifySessionToken, shopifyAppName);
      let params;
      try {
        params = new URL(responseUrl).searchParams;
      } catch (error) {
        console.error('Invalid URL format:', error);
        navigate('/');
        return;
      }

      const consoleLoginToken = params.get('shopifyRedirect');
      const partnerData = await postShopifyRedirect(consoleLoginToken);
      if (partnerData) {
        storeInitData(partnerData);
        navigate('/home');
        return;
      }
    };

    checkShopifyRedirect();
  }, []);

  return;
};

export default RedirectShopify;
