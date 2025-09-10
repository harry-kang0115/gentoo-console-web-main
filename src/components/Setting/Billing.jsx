import { loadTossPayments } from '@tosspayments/tosspayments-sdk';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getBillingHistory, requestBillingCustomerKey } from '../../apis/api/payment/api';
import { getFormattedNumberValue } from '../../apis/api/utils';
import style from '../../style/billing.module.css';
import { BillingLoading } from '../Plans/BillingLoading';
import Toast from '../Units/Toast';
import { useTranslation } from 'react-i18next';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import { feCustomErrorCode } from '../../data/errorCode';

const Billing = () => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  const accessLevel = sessionStorage.getItem('l');
  const planBillingType = sessionStorage.getItem('planBillingType');
  const shopId = sessionStorage.getItem('sid');
  const currentPlanType = sessionStorage.getItem('planType');
  const [planName, setPlanName] = useState(currentPlanType);
  const [isMonthly, setIsMonthly] = useState(planBillingType === 'MONTHLY');
  const [billingHistory, setBillingHistory] = useState([]);
  const [nextBillingDate, setNextBillingDate] = useState('');
  const [billingMethod, setBillingMethod] = useState({});
  const [viewAllBillingHistory, setViewAllBillingHistory] = useState(false);
  const [minHeightWrapHeight, setMinHeightWrapHeight] = useState(0);
  const minHeightWrapRef = useRef(null);
  // 토스 정기결제 카드 재등록 process 용
  const monthlyClientKey = import.meta.env.VITE_TOSS_PAYMENT_TEST_MONTHLY_BILLING_CLIENT_KEY;
  const annualClientKey = import.meta.env.VITE_TOSS_PAYMENT_TEST_ANNUAL_BILLING_CLIENT_KEY;
  // 토스 정기결제 카드 재등록 후 redirect 용
  const queryString = window.location.search;
  const [searchParams, setSearchParams] = new useSearchParams(queryString);
  const authKey = searchParams.get('authKey') || null; // success 시 받는 authKey
  const code = searchParams.get('code') || null; // fail 시 받는 code
  const message = searchParams.get('message') || null; // fail 시 받는 message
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
    // if (accessLevel === '3') {
    //   setPlanName('Expert');
    // } else if (accessLevel === '2') {
    //   setPlanName('Advanced');
    // } else if (accessLevel === '1') {
    //   setPlanName(currentPlanType);
    // } else if (accessLevel === '0') {
    //   setPlanName('Free');
    // }

    getBillingHistory(shopId)
      .then((res) => {
        setBillingHistory(
          res.billingRecordList.sort((a, b) => new Date(b.date) - new Date(a.date)),
        );
        setNextBillingDate(res.planData.nextBillingDate);
        setBillingMethod(res.billingMethod);
      })
      .catch((err) => {
        handleSetErrorToastMessage(feCustomErrorCode.billingHistoryError.code);
        setIsErrorToastVisible(true);
      });
  }, [billingLoadingDone]);

  useEffect(() => {
    if (minHeightWrapRef.current) {
      const height = minHeightWrapRef.current.offsetHeight;
      setMinHeightWrapHeight(height);
    }
  }, [billingHistory, billingLoadingDone]);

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

  async function requestTossBillingAuthReplace() {
    // clear parameters first
    setSearchParams({}, { replace: true });
    // initialize payment
    const res = await requestBillingCustomerKey(shopId);
    const tossPayments = await loadTossPayments(isMonthly ? monthlyClientKey : annualClientKey);
    const payment = tossPayments.payment({
      customerKey: res.customerKey,
    });
    // 결제를 요청하기 전에 orderId, amount를 서버에 저장하세요.
    // 결제 과정에서 악의적으로 결제 금액이 바뀌는 것을 확인하는 용도입니다.
    await payment
      .requestBillingAuth({
        method: 'CARD', // 자동결제(빌링)는 카드만 지원합니다
        successUrl: `${window.location.origin}/setting/billing`, // 요청이 성공하면 리다이렉트되는 URL
        failUrl: `${window.location.origin}/setting/billing`, // 요청이 실패하면 리다이렉트되는 URL
        //customerEmail: "customer123@gmail.com",
        //customerName: "김토스",
      })
      .catch((err) => {
        console.error('Error requesting billing auth replace:', err);
      });
  }

  const handleDownloadInvoice = (url) => {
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

  const handleToast = (isToastVisible, billingLoadingSuccess, isDownloadToastVisible, invoiceDownloaded, isErrorToastVisible) => {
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
      <div ref={minHeightWrapRef} className={style.Billing__MinHeightWrap}>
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
                    {planName
                      .split('_')
                      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                      .join(' ')}
                  </p>
                  <div className='spacing-8' />
                  {accessLevel !== '0' && (
                    <div className={style.Billing__UsagePlan__PlanBadge}>
                      <p className='h11 fc-gray-500'>
                        {isMonthly
                          ? t('settings.billing.monthlyPayment')
                          : t('settings.billing.annualPayment')}
                      </p>
                    </div>
                  )}
                </div>
                <div className='spacing-24' />
                <p className='h7 fc-gray-600'>
                  {(accessLevel === '0' || !nextBillingDate) ? 
                    `${t('settings.billing.planPeriod')}: - ` : 
                    `${t('settings.billing.planPeriod')}: ${nextBillingDate.split('-').join('/')} - ${nextBillingDate.split('-').join('/')}`
                  }
                </p>
                <div className='spacing-4' />
                <p className='h7 fc-gray-600'>
                  {(accessLevel === '0' || !nextBillingDate) ? 
                    `${t('settings.billing.nextPaymentDate')}: - ` : 
                    `${t('settings.billing.nextPaymentDate')}: ${nextBillingDate.split('-').join('/')}`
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
                {accessLevel !== '0' && (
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
                {billingHistory
                  .filter((_, idx) => viewAllBillingHistory || idx < 6)
                  .map((data, idx) => (
                    <div key={idx} className={style.Billing__BillingTable__TableBody}>
                      <div
                        className={style.Billing__BillingTable__TableItem}
                        style={{ width: `${100 / billingTableColumns.length}%` }}
                      >
                        <p className='h7 fc-gray-800'>{data.date}</p>
                      </div>
                      <div
                        className={style.Billing__BillingTable__TableItem}
                        style={{ width: `${100 / billingTableColumns.length}%` }}
                      >
                        <p className='h7 fc-gray-800'>{data.plan}</p>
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
                              : style.Billing__BillingTable__BillingLabel__failed
                          }
                        >
                          <p
                            className={`h11 ${data.status === 'SUCCESS' ? 'fc-positive-900' : 'fc-warning'}`}
                          >
                            {data.status === 'SUCCESS'
                              ? t('settings.billing.paymentSuccess')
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
                              handleDownloadInvoice(data.invoiceUrl);
                            }}
                            className='pointer'
                          />
                        )}
                      </div>
                    </div>
                  ))}
                {billingHistory.length === 0 && (
                  <>
                    <div className='spacing-8' />
                    <div className='spacing-40' />
                  </>
                )}
                {billingHistory.length > 6 && !viewAllBillingHistory && (
                  <>
                    <div className='spacing-16' />
                    <div
                      className={style.Billing__BillingTable__ViewAllButton}
                      onClick={() => setViewAllBillingHistory(true)}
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
      </div>
      {handleToast(
        isToastVisible, 
        billingLoadingSuccess, 
        isDownloadToastVisible, 
        invoiceDownloaded, 
        isErrorToastVisible)
      }
    </div>
  );
};

export default Billing;
