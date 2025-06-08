import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getAccountInfo } from '../../apis/api/auth/api';
import { requestBillingKey, requestBillingKeyReplace } from '../../apis/api/payment/api';
import { storeInitData } from '../../apis/services/init';
import plansStyle from '../../style/plans.module.css';
import { useTranslation } from 'react-i18next';

export const BillingLoading = (props) => {
  const { billingReplace = false, setBillingLoadingDone, setBillingLoadingSuccess } = props;
  const queryString = window.location.search;
  const [searchParams, setSearchParams] = new useSearchParams(queryString);
  const { t } = useTranslation();
  const customerKey = searchParams.get('customerKey');
  const authKey = searchParams.get('authKey');
  const shopId = sessionStorage.getItem('sid');
  const ptid = sessionStorage.getItem('ptid');
  const clickedCtaInfo = JSON.parse(sessionStorage.getItem('clickedCtaInfo')) || null;

  useEffect(() => {
    if (billingReplace) {
      requestBillingKeyReplace(shopId, authKey, customerKey)
        .then((res) => {
          if (res.success) {
            setTimeout(() => {
              setBillingLoadingDone(true);
              setBillingLoadingSuccess(true);
            }, 500);
          } else {
            setBillingLoadingDone(true);
            setBillingLoadingSuccess(false);
          }
        })
        .catch((err) => {
          console.log('requestBillingKeyReplace error: ', err);
          setBillingLoadingDone(true);
          setBillingLoadingSuccess(false);
        });
    } else {
      requestBillingKey(
        shopId,
        authKey,
        customerKey,
        clickedCtaInfo?.planType,
        clickedCtaInfo?.billingType,
      )
        .then((res) => {
          if (res.success) {
            setTimeout(() => {
              setBillingLoadingDone(true);
              setBillingLoadingSuccess(true);
              // update user info
              getAccountInfo(ptid)
                .then((res) => storeInitData(res))
                .catch((err) => {
                  console.log('getAccountInfo error: ', err);
                });
            }, 500);
          } else {
            setBillingLoadingDone(true);
            setBillingLoadingSuccess(false);
          }
        })
        .catch((err) => {
          console.log('requestBillingKey error: ', err);
          setBillingLoadingDone(true);
          setBillingLoadingSuccess(false);
        })
        .finally(() => {
          sessionStorage.removeItem('clickedCtaInfo');
        });
    }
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
