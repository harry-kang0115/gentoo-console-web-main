import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getAccountInfo } from '../../apis/api/auth/api';
import { 
  postRequestBillingKey, 
  postRequestOrder 
} from '../../apis/api/payment/api';
import { storeInitData } from '../../apis/services/init';
import plansStyle from '../../style/plans.module.css';
import { useTranslation } from 'react-i18next';
import { mapPartnerInfoToStore } from '@/shared/utils/mapPartnerInfoToStore';

// customerKey, authKey
// https://docs.tosspayments.com/reference#authkey%EB%A1%9C-%EC%B9%B4%EB%93%9C-%EB%B9%8C%EB%A7%81%ED%82%A4-%EB%B0%9C%EA%B8%89
export const BillingLoading = (props) => {
  const { setBillingLoadingDone, setBillingLoadingSuccess } = props;
  const queryString = window.location.search;
  const [searchParams, setSearchParams] = new useSearchParams(queryString);
  const { t } = useTranslation();
  const customerKey = searchParams.get('customerKey');
  const authKey = searchParams.get('authKey');
  const shopId = sessionStorage.getItem('sid');
  const ptid = sessionStorage.getItem('ptid');
  const clickedCtaInfo = JSON.parse(sessionStorage.getItem('clickedCtaInfo')) || null;
  const isPaymentFlow = !!clickedCtaInfo;
  const currentBillingType = sessionStorage.getItem('planBillingType');

  useEffect(() => {
    const processBilling = async () => {
      try {
        const response = await postRequestBillingKey(
          shopId,
          authKey,
          customerKey,
          clickedCtaInfo?.billingType ?? currentBillingType,
        );

        if (response?.data?.success) {
          if (isPaymentFlow) {
            await postRequestOrder(shopId, clickedCtaInfo?.planType, clickedCtaInfo?.billingType);
          }

          setTimeout(() => {
            setBillingLoadingDone(true);
            setBillingLoadingSuccess(true);
            getAccountInfo(ptid)
              .then((res) => {
                storeInitData(res);
                mapPartnerInfoToStore(res);
              })
              .catch((err) => {
                console.log('getAccountInfo error: ', err);
              });
          }, 500);
        } else {
          setBillingLoadingDone(true);
          setBillingLoadingSuccess(false);
        }
      } catch (err) {
        console.log('BillingLoading error: ', err);
        setBillingLoadingDone(true);
        setBillingLoadingSuccess(false);
      } finally {
        sessionStorage.removeItem('clickedCtaInfo');
      }
    };

    processBilling();
  }, []);

  return (
    <div className={plansStyle.BillingLoading__Container}>
      <img src='/img/units/spinner_80px.gif' width={80} height={80} alt='loading' />
      <div className='spacing-32' />
      <p className='h4 fc-gray-700'>
        {t('settings.plan.inProgress')}
        <br />
        {t('settings.plan.inProgressDesc')}
      </p>
    </div>
  );
};
