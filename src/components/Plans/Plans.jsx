import { loadTossPayments } from '@tosspayments/tosspayments-sdk';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  getPlanChangeCalculation,
  postRequestBillingCustomerKey,
  postRequestOrder,
} from '../../apis/api/payment/api';
import { consoleSubTables, dataSubTables, extensionSubTables, usagePlans } from '../../data/usagePlans.js';
import plansStyle from '../../style/plans.module.scss';
import { ConsoleFooter, ConsoleFooterSpacer } from '../Units/ConsoleFooter.jsx';
import { NoticeBanner } from '../Units/NoticeBanner.jsx';
import { BillingLoading } from './BillingLoading.jsx';
import { useTranslation } from 'react-i18next';
import PlanToggle from './PlanToggle.jsx';
import { ConfirmModal } from '../Units/Modal.jsx';
import { getAccountInfo } from '../../apis/api/auth/api.js';
import { storeInitData } from '../../apis/services/init.js';
import { 
  getFormattedDate, 
} from '../../apis/api/utils.js';
import Toast from '../Units/Toast.jsx';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import { forbiddenErrorCode, notFoundErrorCode } from '../../data/errorCode';
import { fetchFeatureFlags } from '@/apis/api/plan/api';
import { mapPartnerInfoToStore } from '@/shared/utils/mapPartnerInfoToStore';

const initialChangePlanOnly = {
  clickedPlan: {
    planType: '',
    billingType: '',
  },
  isInstantRefund: false,
  refundAmount: 0,
  nextPaymentDate: '',
};

const Plans = () => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  const [userAccessLevel, setUserAccessLevel] = useState(sessionStorage.getItem('l'));
  const l = sessionStorage.getItem('l');
  const [planBillingType, setPlanBillingType] = useState(sessionStorage.getItem('planBillingType'));
  const ptid = sessionStorage.getItem('ptid');
  const shopId = sessionStorage.getItem('sid');
  const ptt = sessionStorage.getItem('ptt');
  const planType = sessionStorage.getItem('planType');
  const [isMonthlyView, setIsMonthlyView] = useState(planBillingType === 'MONTHLY');
  const viewBillingType = isMonthlyView ? 'MONTHLY' : 'ANNUAL';
  const [currentPlanId, setCurrentPlanId] = useState(0); // 현재 이용 중인 요금제 id
  // 토스 정기결제 카드등록 process 용
  const monthlyClientKey = import.meta.env.VITE_TOSS_PAYMENT_TEST_MONTHLY_BILLING_CLIENT_KEY;
  const annualClientKey = import.meta.env.VITE_TOSS_PAYMENT_TEST_ANNUAL_BILLING_CLIENT_KEY;
  // 토스 정기결제 카드등록 후 redirect 용
  const queryString = window.location.search;
  const [searchParams, setSearchParams] = new useSearchParams(queryString);
  const authKey = searchParams.get('authKey') || null; // success 시 받는 authKey
  const code = searchParams.get('code') || null; // fail 시 받는 code
  const message = searchParams.get('message') || null; // fail 시 받는 message
  const [billingLoadingDone, setBillingLoadingDone] = useState(false);
  const [billingLoadingSuccess, setBillingLoadingSuccess] = useState(false);
  const [paymentDate, setPaymentDate] = useState(() => {
    const date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
  });
  const [hasNewAuthKey, setHasNewAuthKey] = useState(false);
  const [isChangePlanStatus, setIsChangePlanStatus] = useState({
    isLoading: false,
    isSuccess: false,
    isError: false,
  });
  const [changePlanOnly, setChangePlanOnly] = useState(initialChangePlanOnly);
  const [hasBillingKey, setHasBillingKey] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const planAuthKey = sessionStorage.getItem('planAuthKey') || null;
  const [plansForDisplay, setPlansForDisplay] = useState([]);
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');

  useEffect(() => {
    fetchFeatureFlags(shopId)
      .then((planVisibility) => {
        const planVisibilityList = usagePlans.map((plan) => {
          if (planVisibility[plan.planId]) {
            return plan;
          }
          return null;
        });
        setPlansForDisplay(planVisibilityList.filter((plan) => plan !== null));
      })
      .catch((error) => {
        console.error('Error fetching feature flags:', error);
        return usagePlans;
      });
  }, []);  

  useEffect(() => {
    trackPageView?.('plans');
  }, [trackPageView]);

  useEffect(() => {
    if (Number(userAccessLevel) > 3) {
      setCurrentPlanId(0); // 현재 expert 요금제 이상은 구현 x
    } else {
      setCurrentPlanId(Number(userAccessLevel));
    }
  }, [userAccessLevel]);

  useEffect(() => {
    fetchFeatureFlags(shopId);
  }, []);

  useEffect(() => {
    if (!planAuthKey && authKey) {
      setHasNewAuthKey(true);
      sessionStorage.setItem('planAuthKey', authKey);
    } else if (planAuthKey && authKey && planAuthKey !== authKey) {
      setHasNewAuthKey(true);
      sessionStorage.setItem('planAuthKey', authKey);
    }
  }, [authKey, planAuthKey]);

  useEffect(() => {
    if (authKey && billingLoadingDone && billingLoadingSuccess) {
      setTimeout(() => {
        const newAccessLevel = sessionStorage.getItem('l');
        const newPlanBillingType = sessionStorage.getItem('planBillingType');
        const newIsMonthlyView = newPlanBillingType === 'MONTHLY';
        if (Number(newAccessLevel) > 3) {
          setCurrentPlanId(0);
        } else {
          setCurrentPlanId(Number(newAccessLevel));
        }
        setUserAccessLevel(newAccessLevel);
        setPlanBillingType(newPlanBillingType);
        setIsMonthlyView(newIsMonthlyView);
      }, 600);
    }
  }, [authKey, billingLoadingDone, billingLoadingSuccess]);

  const checkIsCurrentPlan = (planId, planType, planBillingType, viewBillingType) => {
    return (
      planId === planType && planBillingType === viewBillingType
    );
  };

  const getPlanOptionsCtaText = (plan) => {
    if (plan.monthlyPrice < 0) {
      return t('settings.plan.inquiry');
    }
    if (currentPlanId === 'TRIAL' || currentPlanId === 'FREE') {
      return t('settings.plan.pay');
    }
    if (checkIsCurrentPlan(plan.planId, planType, planBillingType, viewBillingType)) {
      return t('settings.plan.inUse');
    }
    return t('settings.plan.change');
  };

  // ------ '카드 등록하기' 버튼 누르면 결제창 띄우기 ------
  // @docs https://docs.tosspayments.com/sdk/v2/js#paymentrequestpayment
  async function requestTossBillingAuth() {
    // initialize payment
    const response = await postRequestBillingCustomerKey(shopId);
    const tossPayments = await loadTossPayments(isMonthlyView ? monthlyClientKey : annualClientKey);
    const payment = tossPayments.payment({
      customerKey: response.data.customerKey,
    });
    // 결제를 요청하기 전에 orderId, amount를 서버에 저장하세요.
    // 결제 과정에서 악의적으로 결제 금액이 바뀌는 것을 확인하는 용도입니다.
    await payment
      .requestBillingAuth({
        method: 'CARD', // 자동결제(빌링)는 카드만 지원합니다
        successUrl: `${window.location.origin}/setting/plans`, // 요청이 성공하면 리다이렉트되는 URL
        failUrl: `${window.location.origin}/setting/plans`, // 요청이 실패하면 리다이렉트되는 URL
        //customerEmail: "customer123@gmail.com",
        //customerName: "김토스",
      })
      .catch((err) => {
        console.error('Error requesting billing auth:', err);
      });
  }

  const handleSetErrorToastMessage = (errorCode) => {
    if (!errorCode) {
      setErrorToastMessage('general.toast.fallbackError');
      return;
    }

    switch (errorCode) {
      case forbiddenErrorCode.paymentAnnualChange.code:
        setErrorToastMessage(forbiddenErrorCode.paymentAnnualChange.message);
        break;
      case forbiddenErrorCode.paymentRefund.code:
        setErrorToastMessage(forbiddenErrorCode.paymentRefund.message);
        break;
      case notFoundErrorCode.plan.code:
        setErrorToastMessage(notFoundErrorCode.plan.message);
        break;
      default:
        setErrorToastMessage('general.toast.fallbackError');
        break;
    }
  }

  const handleMonthlyViewToggle = () => {
    if (planBillingType === 'ANNUAL') {
      setIsMonthlyView(false);
      handleSetErrorToastMessage(forbiddenErrorCode.paymentAnnualChange.code);
      setIsErrorToastVisible(true);
      return;
    }
    setIsMonthlyView(!isMonthlyView);
  };

  const handlePlanOptionCtaClick = async (clickedPlan) => {
    if (clickedPlan.monthlyPrice < 0) {
      window.open(clickedPlan.ctaLink, '_blank');
      return;
    }
    if (
      !clickedPlan.planId ||
      checkIsCurrentPlan(clickedPlan.planId, planType, planBillingType, viewBillingType) ||
      (planBillingType === 'ANNUAL' && viewBillingType === 'MONTHLY')
    ) {
      return;
    }

    const clickedSameBillingType = planBillingType === viewBillingType;

    if (clickedSameBillingType) {
      try {
        const planChangeCalculationResponse = await getPlanChangeCalculation(
          shopId,
          clickedPlan.name.replace(' ', '_').toUpperCase(),
          viewBillingType,
        );
        const planChangeCalculation = planChangeCalculationResponse.data;
        
        const isInstantRefund = !planChangeCalculation.isDelayed;
        setHasBillingKey(planChangeCalculation.hasBillingKey);

        setIsConfirmModalOpen(true);
        setChangePlanOnly({
          clickedPlan: {
            planType: clickedPlan.name.replace(' ', '_').toUpperCase(),
            billingType: viewBillingType,
          },
          isInstantRefund,
          refundAmount: planChangeCalculation?.amount ?? 0,
          nextPaymentDate: planChangeCalculation?.nextPaymentDate,
        });
        if (!hasBillingKey) {
          sessionStorage.setItem(
            'clickedCtaInfo',
            JSON.stringify({
              planType: clickedPlan.name.replace(' ', '_').toUpperCase(),
              billingType: viewBillingType,
            }),
          );
          setSearchParams({}, { replace: true });
        } 
      } catch (error) {
        const errorCode = error?.response?.data?.code || null;
        handleSetErrorToastMessage(errorCode);
        setIsErrorToastVisible(true);
      }
    } else {
      sessionStorage.setItem(
        'clickedCtaInfo',
        JSON.stringify({
          planType: clickedPlan.name.replace(' ', '_').toUpperCase(),
          billingType: viewBillingType,
        }),
      );
      setSearchParams({}, { replace: true });
      requestTossBillingAuth();
    }
    /* const hasBillingKey = planBillingType === viewBillingType;
    if (hasBillingKey) {
      try {
        const planChangeCalculationResponse = await getPlanChangeCalculation(
          shopId,
          clickedPlan.name.replace(' ', '_').toUpperCase(),
          viewBillingType,
        );
        const planChangeCalculation = planChangeCalculationResponse.data;
        
        const isInstantRefund = !planChangeCalculation.isDelayed;
        setIsConfirmModalOpen(true);
        setChangePlanOnly({
          clickedPlan: {
            planType: clickedPlan.name.replace(' ', '_').toUpperCase(),
            billingType: viewBillingType,
          },
          isInstantRefund,
          refundAmount: planChangeCalculation?.amount ?? 0,
          nextPaymentDate: planChangeCalculation?.nextPaymentDate,
        });
      } catch (error) {
        const errorCode = error?.response?.data?.code || null;
        handleSetErrorToastMessage(errorCode);
        setIsErrorToastVisible(true);
      }
    } else {
      sessionStorage.setItem(
        'clickedCtaInfo',
        JSON.stringify({
          planType: clickedPlan.name.replace(' ', '_').toUpperCase(),
          billingType: viewBillingType,
        }),
      );
      setSearchParams({}, { replace: true });
      requestTossBillingAuth();
    } */
  };

  const handleChangePlanOnlySubmit = async () => {
    const clickedPlanType = changePlanOnly.clickedPlan.planType;
    const clickedPlanBillingType = changePlanOnly.clickedPlan.billingType;
    try {
      setIsChangePlanStatus({ ...isChangePlanStatus, isLoading: true });
      const resOrderResponse = await postRequestOrder(shopId, clickedPlanType, clickedPlanBillingType);
      const resOrder = resOrderResponse.data;
      if (resOrder.orderId) {
        setIsChangePlanStatus({ ...isChangePlanStatus, isLoading: false });
        const res = await getAccountInfo(ptid);
        storeInitData(res);
        mapPartnerInfoToStore(res);
        const newAccessLevel = sessionStorage.getItem('l');
        const newPlanBillingType = sessionStorage.getItem('planBillingType');
        if (Number(newAccessLevel) > 3) {
          setCurrentPlanId(0);
        } else {
          setCurrentPlanId(Number(newAccessLevel));
        }
        setUserAccessLevel(newAccessLevel);
        setPlanBillingType(newPlanBillingType);
        setChangePlanOnly(initialChangePlanOnly);
        setIsChangePlanStatus({ ...isChangePlanStatus, isSuccess: true });
        setTimeout(() => {
          setIsChangePlanStatus({ ...isChangePlanStatus, isSuccess: false });
        }, 3000);
      }
    } catch (error) {
      setIsChangePlanStatus({ ...isChangePlanStatus, isLoading: false, isError: true });
      const errorCode = error?.response?.data?.code || null;
      handleSetErrorToastMessage(errorCode);
      setIsErrorToastVisible(true);
    }
  };

  if (isChangePlanStatus.isLoading) {
    return (
      <div className={plansStyle.Plans__Container}>
        <div className={plansStyle.BillingLoading__Container}>
          <img src='/img/units/spinner_80px.gif' width={80} height={80} alt='loading' />
          <div className='spacing-32' />
          <p className='h4 fc-gray-700'>
            {t('settings.plan.inProgress')}
            <br />
            {t('settings.plan.inProgressDesc')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={plansStyle.Plans__Container}>
      {isConfirmModalOpen && (
        <ConfirmModal
          title={
            changePlanOnly.isInstantRefund
              ? t('settings.billing.updateConfirm.instantRefund.title')
              : t('settings.billing.updateConfirm.noInstantRefund.title')
          }
          infoSection={infoSection(changePlanOnly, t)}
          subText={
            changePlanOnly.isInstantRefund
              ? t('settings.billing.updateConfirm.instantRefund.subText', {
                  newPlanType: changePlanOnly.clickedPlan.planType,
                  newPaymentPeriod:
                    changePlanOnly.clickedPlan.billingType === 'MONTHLY'
                      ? t('settings.billing.monthly')
                      : t('settings.billing.annual'),
                })
              : t('settings.billing.updateConfirm.noInstantRefund.subText', {
                  newPlanType: changePlanOnly.clickedPlan.planType,
                })
          }
          submitFunc={() => {
            if ((planBillingType === viewBillingType) && !hasBillingKey) {
              requestTossBillingAuth();
              return;
            }
            handleChangePlanOnlySubmit();
          }}
          cancelFunc={() => setIsConfirmModalOpen(false)}
          setIsModalVisible={setIsConfirmModalOpen}
          confirmText={t('settings.billing.updateConfirm.instantRefund.confirmText')}
          cancelText={t('settings.billing.updateConfirm.instantRefund.cancelText')}
          buttonColor={'#154cca'}
        />
      )}
      <PaymentStatusBanner
        code={code}
        message={message}
        authKey={authKey}
        billingLoadingDone={billingLoadingDone}
        billingLoadingSuccess={billingLoadingSuccess}
        isChangePlanStatus={isChangePlanStatus}
        ptt={ptt}
        paymentDate={paymentDate}
        isInstantRefund={changePlanOnly?.isInstantRefund}
      />
      {authKey && !billingLoadingDone && hasNewAuthKey ? (
        <BillingLoading
          setBillingLoadingDone={setBillingLoadingDone}
          setBillingLoadingSuccess={setBillingLoadingSuccess}
        />
      ) : (
        <div className={plansStyle.Plans__Plan}>
          <div className={plansStyle.Plans__PlanTitle}>
            <p className='h2 fc-gray-700' style={{ textAlign: 'center' }}>
              {t('settings.plan.headerTitle')}
            </p>
            <div className='spacing-24' />
            <PlanToggle
              isMonthlyView={isMonthlyView}
              handleMonthlyViewToggle={handleMonthlyViewToggle}
            />
          </div>
          <div className='spacing-24' />
          <div className={plansStyle.Plans__PlanBody}>
            <div className={plansStyle.PlanCards__Container}>
              <div className={plansStyle.PlanCards__CateCard}>
                <p className='h6 fc-gray-600'>{t('settings.plan.planOverview')}</p>
                <div className='spacing-6' />
                <p className='h12 fc-gray-500'>{t('settings.plan.vatNotice')}</p>
              </div>
              {plansForDisplay?.map((plan) => {
                const isCurrentPlanAndType = checkIsCurrentPlan(
                  plan.planId,
                  planType,
                  planBillingType,
                  viewBillingType,
                );
                return (
                  <div
                    className={`${plansStyle.PlanCards__Card} ${isCurrentPlanAndType ? plansStyle.selectedPlan__title : ''}`}
                    key={`${plan.id}-${plan.name}`}
                  >
                    <div className={plansStyle.PlanCards__PlanInfo__Wrap}>
                      <div className={plansStyle.PlanCards__PlanInfo__Description}>
                        <div className={plansStyle.PlanCards__PlanInfo__Name}>
                          <p
                            className={`h4 ${isCurrentPlanAndType ? 'fc-gray-600' : 'fc-gray-500'}`}
                          >
                            {plan.name}
                          </p>
                          <img
                            src={
                              isCurrentPlanAndType
                                ? '/img/units/checkcircle-active-select.png'
                                : '/img/units/checkcircle-active-unselect.png'
                            }
                            alt='check'
                            width={24}
                            height={24}
                          />
                        </div>
                        {
                          plan.monthlyPrice > 0 ? (
                            <div className={plansStyle.PlanCards__PlanInfo__Details}>
                              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                                <p className='h4 fc-gray-800'>
                                  {isMonthlyView
                                    ? `${plan.monthlyPrice}${t('settings.plan.krwUnitsk')}`
                                    : `${plan.yearlyPrice}${t('settings.plan.krwUnitsk')}`}
                                </p>
                                <p className='h9 fc-gray-800'>{t('settings.plan.perMonth')}</p>
                              </div>
                              <div
                                className={plansStyle.PlanToggle__DiscountLabel__ground}
                                style={{ visibility: (isMonthlyView || plan.discount === 0) ? 'hidden' : 'visible' }}
                              >
                                <p className='h12 fc-prim-800'>
                                  {t('settings.plan.discountDesc', { discount: plan.discount })}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className={plansStyle.PlanCards__PlanInfo__Details}>
                              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                                <p className='h4 fc-gray-800'>
                                  {t('settings.plan.priceInquiry')}
                                </p>
                              </div>
                              <div
                                className={plansStyle.PlanToggle__DiscountLabel__ground}
                                style={{ visibility: (isMonthlyView || plan.discount === 0) ? 'hidden' : 'visible' }}
                              >
                                <p className='h12 fc-prim-800'>
                                  {t('settings.plan.discountDesc', { discount: plan.discount })}
                                </p>
                              </div>
                            </div>
                          )
                        }
                        <p
                          className={`h12 ${isCurrentPlanAndType ? 'fc-gray-500' : 'fc-gray-400'}`}
                        >
                          {plan.description}
                        </p>
                      </div>
                    </div>
                    <div
                      className={`${plansStyle.PlanCards__PlanCta} ${isCurrentPlanAndType ? plansStyle.selectedPlan__cta : ''}`}
                      onClick={() => handlePlanOptionCtaClick(plan)}
                    >
                      <p
                        className={
                          isCurrentPlanAndType &&
                          planBillingType === (isMonthlyView ? 'MONTHLY' : 'ANNUAL')
                            ? 'h6 fc-gray-500'
                            : 'h6 fc-white'
                        }
                      >
                        {getPlanOptionsCtaText(plan)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className={plansStyle.PlanTable__Container}>
              {/* 데이터 테이블 */}
              <div className={plansStyle.PlanTable__Table__Wrap}>
                <div className={plansStyle.PlanTable__Table__Title}>
                  <p className='h6 fc-gray-600'>{t('settings.plan.data')}</p>
                </div>
                {dataSubTables.map((subTable, index) => (
                  <div className={plansStyle.PlanTable__SubTable__Wrap} key={index}>
                    <div
                      className={
                        index > 0
                          ? plansStyle.PlanTable__SubTable__Title__topBorder
                          : plansStyle.PlanTable__SubTable__Title__default
                      }
                    >
                      <p className='h6 fc-gray-700'>{subTable.subTableTitle}</p>
                    </div>
                    <div className={plansStyle.PlanTable__SubTable__Columns}>
                      {subTable.subTableItems.map((item, index) => {
                        return (
                          <div className={plansStyle.PlanTable__SubTable__Items} key={index}>
                            <div className={plansStyle.PlanTable__SubTable__Row}>
                              <p className='h7 fc-gray-600'>{item.subTableRow}</p>
                            </div>
                            {item.itemValueIsText
                              ? item.subTableItemList.map((i, index) => {
                                  const isVisible = plansForDisplay?.some((plan) => plan.planId === i.planId);
                                  if (!isVisible) {
                                    return null;
                                  }
                                  return (
                                    <div
                                      className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`}
                                      key={index}
                                    >
                                      <p className='h7 fc-gray-600'>
                                        {i.value}
                                      </p>
                                    </div>
                                  );
                                })
                              : item.subTableItemList.map((i, index) => {
                                  const isVisible = plansForDisplay?.some((plan) => plan.planId === i.planId);
                                  if (!isVisible) {
                                    return null;
                                  }
                                  return (
                                    <div
                                      className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`}
                                      key={index}
                                    >
                                      {i.value && (
                                        <img
                                          src='/img/units/check.png'
                                          alt='check'
                                          width={24}
                                          height={24}
                                        />
                                      )}
                                    </div>
                                  );
                                })}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className='spacing-32' />
              {/* 콘솔 테이블 */}
              <div className={plansStyle.PlanTable__Table__Wrap}>
                <div className={plansStyle.PlanTable__Table__Title}>
                  <p className='h6 fc-gray-600'>{t('settings.plan.console')}</p>
                </div>
                {consoleSubTables.map((subTable, index) => (
                  <div className={plansStyle.PlanTable__SubTable__Wrap} key={index}>
                    <div
                      className={
                        index > 0
                          ? plansStyle.PlanTable__SubTable__Title__topBorder
                          : plansStyle.PlanTable__SubTable__Title__default
                      }
                    >
                      <p className='h6 fc-gray-700'>{subTable.subTableTitle}</p>
                    </div>
                    <div className={plansStyle.PlanTable__SubTable__Columns}>
                      {subTable.subTableItems.map((item, index) => (
                        <div className={plansStyle.PlanTable__SubTable__Items} key={index}>
                          <div className={plansStyle.PlanTable__SubTable__Row}>
                            <p className='h7 fc-gray-600'>{item.subTableRow}</p>
                          </div>
                          {item.itemValueIsText
                            ? item.subTableItemList.map((i, index) => {
                                const isVisible = plansForDisplay?.some((plan) => plan.planId === i.planId);
                                if (!isVisible) {
                                  return null;
                                }
                                return (
                                  <div
                                    className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`}
                                    key={index}
                                  >
                                    <p className='h7 fc-gray-600'>{i.value}</p>
                                  </div>
                                );
                              })
                            : item.subTableItemList.map((i, index) => {
                                const isVisible = plansForDisplay?.some((plan) => plan.planId === i.planId);
                                if (!isVisible) {
                                  return null;
                                }
                                return (
                                  <div
                                    className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`}
                                    key={index}
                                  >
                                    {i.value && (
                                      <img
                                        src='/img/units/check.png'
                                        alt='check'
                                        width={24}
                                        height={24}
                                      />
                                    )}
                                  </div>
                                );
                              })}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className='spacing-32' />
              <div className={plansStyle.PlanTable__Table__Wrap}>
                <div className={plansStyle.PlanTable__Table__Title}>
                  <p className='h6 fc-gray-600'>{t('settings.plan.extension')}</p>
                </div>
                {extensionSubTables.map((subTable, index) => (
                  <div className={plansStyle.PlanTable__SubTable__Wrap} key={index}>
                    <div
                      className={
                        index > 0
                          ? plansStyle.PlanTable__SubTable__Title__topBorder
                          : plansStyle.PlanTable__SubTable__Title__default
                      }
                    >
                      <p className='h6 fc-gray-700'>{subTable.subTableTitle}</p>
                    </div>
                    <div className={plansStyle.PlanTable__SubTable__Columns}>
                      {subTable.subTableItems.map((item) => (
                        <div 
                          className={plansStyle.PlanTable__SubTable__Items} 
                          key={`subTableItem-${item.id}`}
                        >
                          <div className={plansStyle.PlanTable__SubTable__Row}>
                            <p className='h7 fc-gray-600'>{item.subTableRow}</p>
                          </div>
                          {item.itemValueIsText
                            ? item.subTableItemList
                                .filter((i) => plansForDisplay?.some((plan) => plan.planId === i.planId))
                                .map((i, index) => (
                                  <div
                                    className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`}
                                    key={`subTableItemList-item-text-${index}`}
                                  >
                                    <p className='h7 fc-gray-600'>{i.value}</p>
                                  </div>
                                ))
                            : item.subTableItemList
                                .filter((i) => plansForDisplay?.some((plan) => plan.planId === i.planId))
                                .map((i, index) => (
                                  <div
                                    className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`}
                                    key={`subTableItemList-item-bool-${index}`}
                                  >
                                    {i.value && (
                                      <img
                                        src='/img/units/check.png'
                                        alt='check'
                                        width={24}
                                        height={24}
                                      />
                                    )}
                                  </div>
                                ))}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      <ConsoleFooterSpacer />
      <ConsoleFooter />
      {isErrorToastVisible && (
        <Toast
          status='warning'
          message={errorToastMessage}
          isLinkable={true}
          hasCloseButton={true}
          linkText={t('general.toast.contactSupport')}
          handleLinkClick={() => {
            if (window.zE) {
              window.zE('messenger', 'open');
              setIsErrorToastVisible(false);
            }
          }}
          isVisible={isErrorToastVisible}
          setIsVisible={setIsErrorToastVisible}
        />
      )}
    </div>
  );
};

const PaymentStatusBanner = ({
  code,
  message,
  authKey,
  billingLoadingDone,
  billingLoadingSuccess,
  isChangePlanStatus,
  ptt,
  paymentDate,
  isInstantRefund,
}) => {
  const { t } = useTranslation();

  const isTossPaymentFailed =
    (code && message) || (authKey && billingLoadingDone && !billingLoadingSuccess);
  const isDirectPaymentFailed = !authKey && isChangePlanStatus.isError;
  if (isTossPaymentFailed || isDirectPaymentFailed) {
    return (
      <>
        <NoticeBanner bannerType='warning' text={t('settings.plan.paymentFailedRetry')} />
        <div className='spacing-16' />
      </>
    );
  }

  const isTossPaymentSuccess = authKey && billingLoadingDone && billingLoadingSuccess;
  const isDirectPaymentSuccess =
    !authKey && isChangePlanStatus.isSuccess && !isChangePlanStatus.isError;
  const isDelayedPayment = !isInstantRefund && (isTossPaymentSuccess || isDirectPaymentSuccess);

  if (isDelayedPayment) {
    return (
      <>
        <NoticeBanner bannerType='success' text={t('settings.plan.autoRenewal')} />
        <div className='spacing-16' />
      </>
    );
  }

  if (isTossPaymentSuccess) {
    return (
      <>
        <NoticeBanner
          bannerType='success'
          text={`${ptt === 'cafe24' ? t('settings.plan.registerCard', { paymentDate }) : t('settings.plan.paymentSuccess')}`}
        />
        <div className='spacing-16' />
      </>
    );
  }

  if (isDirectPaymentSuccess) {
    return (
      <>
        <NoticeBanner bannerType='success' text={t('settings.plan.paymentSuccess')} />
        <div className='spacing-16' />
      </>
    );
  }

  return null;
};

const infoSection = (changeInfo, t) => {
  const today = getFormattedDate(new Date(), 'full');
  const nextPaymentDate = getFormattedDate(new Date(changeInfo?.nextPaymentDate), 'full') ?? '';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        margin: '4px 0',
      }}
    >
      <ul style={{ paddingLeft: '20px', margin: 0 }}>
        <li
          className='h7 fc-gray-600'
          style={{ margin: 0, listStyleType: 'disc', marginBottom: '6px' }}
        >
          {t('settings.billing.updateConfirm.instantRefund.infoSection.nextPaymentDate', {
            date: changeInfo.nextPaymentDate === '' ? today : nextPaymentDate,
          })}
        </li>
        {changeInfo.isInstantRefund && (
          <li
            className='h7 fc-gray-600'
            style={{ margin: 0, listStyleType: 'disc', marginBottom: '6px' }}
          >
            {t('settings.billing.updateConfirm.instantRefund.infoSection.refundAmount', {
              amount: changeInfo.refundAmount.toLocaleString('ko-KR', {
                style: 'currency',
                currency: 'KRW',
              }),
            })}
          </li>
        )}
      </ul>
    </div>
  );
};

export default Plans;
