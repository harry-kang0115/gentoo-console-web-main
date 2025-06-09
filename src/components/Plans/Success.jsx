import { useState } from 'react';
import { postPaymentConfirm } from '../../apis/api/payment/api';
import styles from '../../style/plans.module.css';
import { useTranslation } from 'react-i18next';

export const SuccessPage = ({ paymentInfo, setPaymentInfo }) => {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const paymentKey = paymentInfo.paymentKey;
  const orderId = paymentInfo.orderId;
  const amount = paymentInfo.amount;
  const setPaymentStatus = paymentInfo.setPaymentStatus;
  const { t } = useTranslation();

  const confirmPayment = async () => {
    // TODO: API를 호출해서 서버에게 paymentKey, orderId, amount를 넘겨주세요.
    // 서버에선 해당 데이터를 가지고 승인 API를 호출하면 결제가 완료됩니다.
    // https://docs.tosspayments.com/reference#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8
    postPaymentConfirm(paymentInfo.shopId, paymentKey, orderId, amount)
      .then((res) => {
        if (res.status === 200) {
          setIsConfirmed(true);
        } else {
          setPaymentStatus({ status: 'fail', params: res });
        }
      })
      .catch((err) => {
        setPaymentStatus({ status: 'fail', params: err });
      });
  };

  return (
    <div className={styles.Checkout__Wrap}>
      {isConfirmed ? (
        <div className={styles.Success__Confirmed__Wrap}>
          <img
            src='https://static.toss.im/illusts/check-blue-spot-ending-frame.png'
            width='120'
            height='120'
            alt='check-blue-spot-ending-frame'
          />
          <h2 className={styles.Checkout__Title}>{t('settings.billing.success.title')}</h2>
          <div className={styles.Checkout__ResponseSection}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className={styles.Checkout__ResponseLabel}>
                {t('settings.billing.success.amount')}
              </span>
              <span id='amount' className={styles.Checkout__ResponseText}>
                {amount}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className={styles.Checkout__ResponseLabel}>
                {t('settings.billing.success.orderId')}
              </span>
              <span id='orderId' className={styles.Checkout__ResponseText}>
                {orderId}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className={styles.Checkout__ResponseLabel}>
                {t('settings.billing.success.paymentKey')}
              </span>
              <span id='paymentKey' className={styles.Checkout__ResponseText}>
                {paymentKey}
              </span>
            </div>
          </div>
          <div className={styles.Checkout__ButtonGroup}>
            <div style={{ display: 'flex', gap: '16px' }}>
              <a
                className={styles.Checkout__Btn}
                href='https://developers.tosspayments.com/sandbox'
                style={{ textDecoration: 'none', textAlign: 'center' }}
              >
                {t('settings.billing.success.testRedirect')}
              </a>
              <a
                className={styles.Checkout__Btn}
                href='https://docs.tosspayments.com/guides/v2/payment-widget/integration'
                target='_blank'
                rel='noopener noreferrer'
                style={{ textDecoration: 'none', textAlign: 'center' }}
              >
                {t('settings.billing.success.doc')}
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.Success__Loading__Wrap}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <img
              src='https://static.toss.im/lotties/loading-spot-apng.png'
              width='120'
              height='120'
              alt='loading-spot-apng'
            />
            <h2 className={styles.Checkout__Title} style={{ textAlign: 'center' }}>
              {t('settings.billing.success.requestSuccess')}
            </h2>
            <h4 className={styles.Checkout__Description} style={{ textAlign: 'center' }}>
              {t('settings.billing.success.requestDesc')}
            </h4>
          </div>
          <div style={{ width: '100%' }}>
            <button
              type='button'
              className={styles.Checkout__Btn__primary}
              onClick={confirmPayment}
            >
              {t('settings.billing.success.approve')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
