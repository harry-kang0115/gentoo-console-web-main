import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getAccountInfo } from '../apis/api/auth/api';
import { storeInitData } from '../apis/services/init';
import { getTutorialStatus } from '../apis/api/tutorial/api';
import { useQueryClient } from '@tanstack/react-query';
import { TUTORIAL_PARTNER_TYPES } from '../components/Tutorial/constants/tutorialConfig';
import { mapPartnerInfoToStore } from '../shared/utils/mapPartnerInfoToStore';

const Transaction = () => {
  const queryString = window.location.search;
  const [searchParams, setSearchParams] = new useSearchParams(queryString);
  const queryClient = useQueryClient();
  
  const accountObj = {
    provider: searchParams.get('provider'),
    isPartner: JSON.parse(searchParams.get('isPartner')),
    isRedirect: JSON.parse(searchParams.get('isRedirect')),
    partnerId: searchParams.get('partnerId'),
    shopId: searchParams.get('shopId'),
    mallId: searchParams.get('mallId'),
    godomallMallId: searchParams.get('godomallMallId'),
    email: searchParams.get('email'),
    phone: searchParams.get('phone'),
    shopUserId: searchParams.get('userId'),
    shopName: searchParams.get('shopName'),
    companyName: searchParams.get('companyName'),
    presidentName: searchParams.get('presidentName'),
    mallUrl: searchParams.get('mallUrl'),
    baseDomain: searchParams.get('baseDomain'),
  };

  sessionStorage.setItem('accountObj', JSON.stringify(accountObj));
  const partnerId = searchParams.get('partnerId');

  const navigate = useNavigate();

  useEffect(() => {
    if (partnerId) {
      sessionStorage.setItem('ptid', partnerId);
      getAccountInfo(partnerId)
        .then((res) => {
          storeInitData(res);
          mapPartnerInfoToStore(res);
          if (TUTORIAL_PARTNER_TYPES.includes(res.partnerType)) {
            queryClient.fetchQuery({
              queryKey: ['tutorialStatus', partnerId],
              queryFn: () => getTutorialStatus(partnerId),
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
          } else {
            navigate('/home');
          }
        });
    } else if (accountObj.isRedirect) {
      if (accountObj.isPartner) {
        navigate('/login');
      } else {
        console.log('navigate signup/v2', 'partnerId', partnerId, 'accountObj', accountObj);
        if (accountObj.provider === 'cafe24') {
          navigate('/signup/v2');
        } else {
          navigate('/signup');
        }
      }
    } else {
      if (accountObj.isPartner) {
        navigate('/login');
        // TODO: 자동 로그인 추가
      } else {
        navigate('/login');
      }
    }
  }, []);
  return null;
};

export default Transaction;
