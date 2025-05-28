import { useNavigate, useSearchParams } from 'react-router-dom';
import { getShopifyAdminRedirectLoginToken, postShopifyAdminRedirect } from '../apis/api/auth/api';
import { useEffect } from 'react';
import { storeInitData } from '../apis/services/init';

const RedirectShopify = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const shopifySessionToken = searchParams.get('token');
  console.log("shopifySessionToken", shopifySessionToken);

  useEffect(() => {
    const checkShopifyRedirect = async () => {
      const responseUrl = await getShopifyAdminRedirectLoginToken(shopifySessionToken);

      let params;
      try {
        params = new URL(responseUrl).searchParams;
      } catch (error) {
        console.error('Invalid URL format:', error);
        navigate('/');
        return;
      }

      const consoleRedirectToken = params.get('shopifyRedirect');
      console.log("consoleRedirectToken", consoleRedirectToken);
      const partnerData = await postShopifyAdminRedirect(consoleRedirectToken);
      console.log("partnerData", partnerData);

      if (partnerData) {
        storeInitData(partnerData);
        navigate('/home');
        return;
      }
    };

    checkShopifyRedirect();
  }, []);

  return <div>RedirectShopify</div>;
};

export default RedirectShopify;
