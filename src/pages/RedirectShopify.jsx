import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getShopifyRedirectLoginToken, postShopifyRedirect } from '../apis/api/auth/api';
import { storeInitData } from '../apis/services/init';
import i18n from '../i18n.jsx';
import { getTutorialStatus } from '@/features/tutorial/apis/api';
import { useQueryClient } from '@tanstack/react-query';
import { mapPartnerInfoToStore } from '@/shared/utils/mapPartnerInfoToStore';

const RedirectShopify = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const shopifySessionToken = searchParams.get('token');
  const shopifyAppName = searchParams.get('appName');
  localStorage.setItem('lang', 'en');
  i18n.changeLanguage('en');
  const queryClient = useQueryClient();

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
        mapPartnerInfoToStore(partnerData);
        queryClient.fetchQuery({
          queryKey: ['tutorialStatus', partnerData.partnerId],
          queryFn: () => getTutorialStatus(partnerData.partnerId),
          staleTime: 1000 * 60 * 1,
          gcTime: 1000 * 60 * 2,
        }).then((res) => {
          const stepsArray = Object.values(res.steps || {});
          const progress = Math.round(
            stepsArray.filter((step) => step.status === 'completed').length / stepsArray.length * 100
          );
          if ((progress === 100) && (res.stepUpdate === false)) {
            navigate('/home');
          } else {
            navigate('/home/tutorial');
          }
        })
        return;
      }
    };

    checkShopifyRedirect();
  }, []);

  return null;
};

export default RedirectShopify;
