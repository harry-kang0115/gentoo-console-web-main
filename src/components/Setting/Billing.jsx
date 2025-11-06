import { loadTossPayments } from '@tosspayments/tosspayments-sdk';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  getPaymentInfoAndBillingRecord, 
  postRequestBillingCustomerKey 
} from '../../apis/api/payment/api';
import { getFormattedNumberValue } from '../../apis/api/utils';
import style from '../../style/billing.module.css';
import { BillingLoading } from '../Plans/BillingLoading';
import Toast from '../Units/Toast';
import { useTranslation } from 'react-i18next';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import { feCustomErrorCode } from '../../data/errorCode';
import { usePartnerStore } from '../../shared/store/partnerStore';
import { useBillingStore } from '../../shared/store/billingStore';
import { getFormattedDate } from '../../apis/api/utils';

const Billing = () => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  const { shopId, accessLevel } = usePartnerStore();
  const { planBillingType, planType } = useBillingStore();

  const [subscribingPlanStartDate, setSubscribingPlanStartDate] = useState();
  const [subscribingPlanEndDate, setSubscribingPlanEndDate] = useState();
  const [billingRecordList, setBillingRecordList] = useState([]);
  const [nextBillingDate, setNextBillingDate] = useState();
  const [billingMethod, setBillingMethod] = useState({});
  const [showAllBillingHistory, setShowAllBillingHistory] = useState(false);

  // 토스 정기결제 카드 재등록 process 용
  const monthlyClientKey = import.meta.env.VITE_TOSS_PAYMENT_TEST_MONTHLY_BILLING_CLIENT_KEY;
  const annualClientKey = import.meta.env.VITE_TOSS_PAYMENT_TEST_ANNUAL_BILLING_CLIENT_KEY;
  // 토스 정기결제 카드 재등록 후 redirect 용
  const queryString = window.location.search;
  const [searchParams, setSearchParams] = new useSearchParams(queryString);
  const authKey = searchParams.get('authKey') || null;  // success 시 받는 authKey
  const code = searchParams.get('code') || null;        // fail 시 받는 code
  const message = searchParams.get('message') || null;  // fail 시 받는 message
  
  const [billingLoadingDone, setBillingLoadingDone] = useState(false);
  const [billingLoadingSuccess, setBillingLoadingSuccess] = useState(false);
  const [hasNewAuthKey, setHasNewAuthKey] = useState(false);
  const billingAuthKey = sessionStorage.getItem('billingAuthKey') || null;
  
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');
  const [isDownloadToastVisible, setIsDownloadToastVisible] = useState(false);
  const [invoiceDownloaded, setInvoiceDownloaded] = useState(false);

  const billingTableColumns = [
    t('settings.billing.date'),
    t('settings.billing.plan'),
    t('settings.billing.amount'),
    t('settings.billing.status'),
    t('settings.billing.receipt'),
    t('settings.billing.invoice'),
  ];

  useEffect(() => {
    trackPageView?.('billing');
  }, [trackPageView]);

  useEffect(() => {
    getPaymentInfoAndBillingRecord(shopId)
      .then((response) => {
        setPaymentInfoAndBillingRecordWithData(response.data);
      })
      .catch((error) => {
        handleSetErrorToastMessage(feCustomErrorCode.billingHistoryError.code);
        setIsErrorToastVisible(true);
      });
  }, [billingLoadingDone]);

  useEffect(() => {
    if (!billingAuthKey && authKey) {
      setHasNewAuthKey(true);
      sessionStorage.setItem('billingAuthKey', authKey);
    } else if (billingAuthKey && authKey && billingAuthKey !== authKey) {
      setHasNewAuthKey(true);
      sessionStorage.setItem('billingAuthKey', authKey);
    }
  }, [authKey, billingAuthKey]);

  useEffect(() => {
    if ((code && message) || (authKey && billingLoadingDone)) {
      setIsToastVisible(true);
    }
  }, [code, message, authKey, billingLoadingDone]);

  const setPaymentInfoAndBillingRecordWithData = (responseData) => {
    if (responseData) {
      setSubscribingPlanStartDate(responseData.plan?.startDate);
      setSubscribingPlanEndDate(responseData.plan?.endDate);
      setNextBillingDate(responseData.plan?.nextBillingDate);

      setBillingMethod(responseData.billingMethod);
      setBillingRecordList(responseData.billingRecords?.sort((a, b) => new Date(b.date) - new Date(a.date)) || []);
    }
  }

  async function requestTossBillingAuthReplace() {
    // clear parameters first
    setSearchParams({}, { replace: true });
    // initialize payment
    const response = await postRequestBillingCustomerKey(shopId);
    const tossPayments = await loadTossPayments(planBillingType === 'MONTHLY' ? monthlyClientKey : annualClientKey);
    const payment = tossPayments.payment({
      customerKey: response.data.customerKey,
    });
    // 결제를 요청하기 전에 orderId, amount를 서버에 저장하세요.
    // 결제 과정에서 악의적으로 결제 금액이 바뀌는 것을 확인하는 용도입니다.
    await payment
      .requestBillingAuth({
        method: 'CARD', // 자동결제(빌링)는 카드만 지원합니다
        successUrl: `${window.location.origin}/setting/billing`, // 요청이 성공하면 리다이렉트되는 URL
        failUrl: `${window.location.origin}/setting/billing`,    // 요청이 실패하면 리다이렉트되는 URL
      })
      .catch((error) => {
        console.error('Error requesting billing auth replace:', error);
      });
  }

  const processInvoiceDownload = (url) => {
    setIsDownloadToastVisible(true);
    setInvoiceDownloaded(true);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'invoice.pdf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSetErrorToastMessage = (errorCode) => {
    if (!errorCode) {
      setErrorToastMessage('general.toast.fallbackError');
      return;
    }

    switch (errorCode) {
      case feCustomErrorCode.billingHistoryError.code:
        setErrorToastMessage(feCustomErrorCode.billingHistoryError.message);
        break;
      default:
        setErrorToastMessage('general.toast.fallbackError');
        break;
    }
  }

  const showCorrespondingToast = (props) => {
    const {
      isToastVisible,
      billingLoadingSuccess,
      isDownloadToastVisible,
      invoiceDownloaded,
      isErrorToastVisible,
    } = props;

    if (isToastVisible && !billingLoadingSuccess) {
      return (
        <Toast
          status={'error'}
          message={t('settings.billing.updatePaymentMethodFailed')}
          isLinkable={false}
          isVisible={isToastVisible}
          setIsVisible={setIsToastVisible}
        />
      )
    }
    if (isToastVisible && billingLoadingSuccess) {
      return (
        <Toast
          status={'success'}
          message={t('settings.billing.updatePaymentMethodSuccess')}
          isLinkable={false}
          isVisible={isToastVisible}
          setIsVisible={setIsToastVisible}
        />
      )
    }
    if (isDownloadToastVisible && invoiceDownloaded) {
      return (
        <Toast
          status={'success'}
          message={t('settings.billing.downloadInvoiceSuccess')}
          isLinkable={false}
          isVisible={isDownloadToastVisible}
          setIsVisible={setIsDownloadToastVisible}
        />
      )
    }
    if (isErrorToastVisible) {
      return (
        <Toast
          status={'warning'}
          message={errorToastMessage}
          isLinkable={false}
          isVisible={isErrorToastVisible}
          setIsVisible={setIsErrorToastVisible}
        />
      )
    }
  }

  return (
    <div className={style.Billing__Container}>
      {authKey && !billingLoadingDone && hasNewAuthKey ? (
        <BillingLoading
          setBillingLoadingDone={setBillingLoadingDone}
          setBillingLoadingSuccess={setBillingLoadingSuccess}
        />
      ) : (
        <>
          <div className={style.Billing__UnitBox}>
            <div className={style.Billing__UsagePlan__Header}>
              <p className='h6 fc-gray-600'>{t('settings.billing.myPlan')}</p>
              <div className='spacing-8' />
              <div className={style.Billing__UsagePlan__PlanName}>
                <p className='h3 fc-gray-800'>
                  {planType.charAt(0).toUpperCase() + planType.slice(1).toLowerCase()}
                </p>
                <div className='spacing-8' />
                {accessLevel !== 0 && (
                  <div className={style.Billing__UsagePlan__PlanBadge}>
                    <p className='h11 fc-gray-500'>
                      {planBillingType === 'MONTHLY'
                        ? t('settings.billing.monthlyPayment')
                        : t('settings.billing.annualPayment')}
                    </p>
                  </div>
                )}
              </div>
              <div className='spacing-24' />
              <p className='h7 fc-gray-600'>
                {(accessLevel === 0 || !subscribingPlanStartDate || !subscribingPlanEndDate) ? 
                  `${t('settings.billing.planPeriod')}: - ` : 
                  `${t('settings.billing.planPeriod')}: ${getFormattedDate(subscribingPlanStartDate, 'full', '/')} - ${getFormattedDate(subscribingPlanEndDate, 'full', '/')}`
                }
              </p>
              <div className='spacing-4' />
              <p className='h7 fc-gray-600'>
                {(accessLevel === 0 || !nextBillingDate) ? 
                  `${t('settings.billing.nextPaymentDate')}: - ` : 
                  `${t('settings.billing.nextPaymentDate')}: ${getFormattedDate(nextBillingDate, 'full', '/')}`
                }
              </p>
            </div>
          </div>
          <div className='spacing-24' />
          <div className={style.Billing__UnitBox}>
            <p className='h6 fc-gray-600'>{t('settings.billing.paymentMethod')}</p>
            <div className='spacing-32' />
            <div className={style.Billing__BillingContainer__Body}>
              <p className='h7 fc-gray-600'>{t('settings.billing.cardInfo')}</p>
              <div className='spacing-8' />
              <p className='h7 fc-gray-800'>
                {billingMethod?.cardInfo ? billingMethod.cardInfo : '-'}
              </p>
              <div className='spacing-16' />
              <p className='h7 fc-gray-600'>{t('settings.billing.name')}</p>
              <div className='spacing-8' />
              <p className='h7 fc-gray-800'>
                {billingMethod?.name ? billingMethod.name : '-'}
              </p>
              {accessLevel !== 0 && (
                <>
                  <div className='spacing-32' />
                  <div
                    className={style.Billing__BillingContainer__EditButton}
                    onClick={requestTossBillingAuthReplace}
                  >
                    <img src='/img/units/icon-pencil-gray600.png' alt='edit' width={16} height={16} />
                    <div className='spacing-4' />
                    <p className='h7 fc-gray-600'>{t('settings.billing.updatePaymentMethod')}</p>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className='spacing-24' />
          <div className={style.Billing__UnitBox}>
            <p className='h6 fc-gray-600'>{t('settings.billing.paymentHistory')}</p>
            <div className='spacing-32' />
            <div className={style.Billing__BillingTable__TableContainer}>
              <div className={style.Billing__BillingTable__TableHeader}>
                {billingTableColumns.map((column, index) => (
                  <div
                    key={index}
                    className={style.Billing__BillingTable__TableItem}
                    style={{ width: `${100 / billingTableColumns.length}%` }}
                  >
                    <p className='h7 fc-gray-600'>{column}</p>
                  </div>
                ))}
              </div>
              {billingRecordList
                .filter((_, idx) => showAllBillingHistory || idx < 6)
                .map((data, idx) => (
                  <div key={idx} className={style.Billing__BillingTable__TableBody}>
                    <div
                      className={style.Billing__BillingTable__TableItem}
                      style={{ width: `${100 / billingTableColumns.length}%` }}
                    >
                      <p className='h7 fc-gray-800'>{getFormattedDate(data.date, 'full', '-')}</p>
                    </div>
                    <div
                      className={style.Billing__BillingTable__TableItem}
                      style={{ width: `${100 / billingTableColumns.length}%` }}
                    >
                      <p className='h7 fc-gray-800'>{data.itemName}</p>
                    </div>
                    <div
                      className={style.Billing__BillingTable__TableItem}
                      style={{ width: `${100 / billingTableColumns.length}%` }}
                    >
                      <p className='h7 fc-gray-800'>{getFormattedNumberValue(data.amount)}원</p>
                    </div>
                    <div
                      className={style.Billing__BillingTable__TableItem}
                      style={{ width: `${100 / billingTableColumns.length}%` }}
                    >
                      <div
                        className={
                          data.status === 'SUCCESS'
                            ? style.Billing__BillingTable__BillingLabel__success
                            : ((data.status === 'CANCELED') || data.status === 'CANCEL' )
                              ? style.Billing__BillingTable__BillingLabel__cancel 
                              : style.Billing__BillingTable__BillingLabel__failed
                        }
                      >
                        <p
                          className={`h11 ${data.status === 'SUCCESS' 
                            ? 'fc-positive-900' 
                            : ((data.status === 'CANCELED') || data.status === 'CANCEL') 
                              ? 'fc-review' 
                              : 'fc-warning'}`}
                        >
                          {data.status === 'SUCCESS'
                            ? t('settings.billing.paymentSuccess')
                            : ((data.status === 'CANCELED') || data.status === 'CANCEL') 
                              ? t('settings.billing.paymentCancel')
                              : t('settings.billing.paymentFailed')}
                        </p>
                      </div>
                    </div>
                    <div
                      className={style.Billing__BillingTable__TableItem}
                      style={{ width: `${100 / billingTableColumns.length}%` }}
                    >
                      <img
                        src='/img/units/icon-open-in-new-tab.png'
                        alt='receipt'
                        width={24}
                        height={24}
                        onClick={() => {
                          if (data.receiptUrl) {
                            window.open(data.receiptUrl, '_blank');
                          }
                        }}
                        className='pointer'
                      />
                    </div>
                    <div
                      className={style.Billing__BillingTable__TableItem}
                      style={{ width: `${100 / billingTableColumns.length}%` }}
                    >
                      {data.invoiceUrl && (
                        <img
                          src='/img/units/icon-download.png'
                          alt='invoice'
                          width={24}
                          height={24}
                          onClick={() => {
                            processInvoiceDownload(data.invoiceUrl);
                          }}
                          className='pointer'
                        />
                      )}
                    </div>
                  </div>
                ))}
              {billingRecordList.length === 0 && (
                <>
                  <div className='spacing-8' />
                  <div className='spacing-40' />
                </>
              )}
              {billingRecordList.length > 6 && !showAllBillingHistory && (
                <>
                  <div className='spacing-16' />
                  <div
                    className={style.Billing__BillingTable__ViewAllButton}
                    onClick={() => setShowAllBillingHistory(true)}
                  >
                    <img src='/img/units/custom-expand.png' alt='expand' width={16} height={16} />
                    <div className='spacing-8' />
                    <p className='h7 fc-gray-600'>{t('settings.billing.more')}</p>
                  </div>
                </>
              )}
            </div>
            <div className='spacing-16' />
          </div>
        </>
      )}
    {showCorrespondingToast({
      isToastVisible, 
      billingLoadingSuccess, 
      isDownloadToastVisible, 
      invoiceDownloaded, 
      isErrorToastVisible
    })
    }
    </div>
  );
};

export default Billing;
