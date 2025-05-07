import plansStyle from '../../style/plans.module.css';
import { useState, useEffect } from 'react';
import { usagePlans, dataSubTables, consoleSubTables } from '../../data/usagePlans.js';
import { ConsoleFooterSpacer, ConsoleFooter } from '../Units/ConsoleFooter.jsx';
import { loadTossPayments, ANONYMOUS } from "@tosspayments/tosspayments-sdk";
import { requestBillingCustomerKey } from "../../apis/api/payment/api";
import { useSearchParams } from 'react-router-dom';
import { NoticeBanner } from '../Units/NoticeBanner.jsx';
import { BillingLoading } from './BillingLoading.jsx';

const Plans = () => {
    const [userAccessLevel, setUserAccessLevel] = useState(sessionStorage.getItem('l'));
    const [planBillingType, setPlanBillingType] = useState(sessionStorage.getItem('planBillingType'));
    const ptid = sessionStorage.getItem('ptid');
    const shopId = sessionStorage.getItem('sid');
    const ptt = sessionStorage.getItem('ptt');
    const planVisibility = JSON.parse(sessionStorage.getItem('planVisibility'));
    const [isMonthly, setIsMonthly] = useState(planBillingType === 'MONTHLY');
    const [currentPlanId, setCurrentPlanId] = useState(0);              // 현재 이용 중인 요금제 id
    const [planVisibilityList, setPlanVisibilityList] = useState([]);   // 3개 plan 각각의 lite plan 노출여부
    // 토스 정기결제 카드등록 process 용
    const monthlyClientKey = process.env.REACT_APP_TOSS_PAYMENT_TEST_MONTHLY_BILLING_CLIENT_KEY;
    const annualClientKey = process.env.REACT_APP_TOSS_PAYMENT_TEST_ANNUAL_BILLING_CLIENT_KEY;
    // 토스 정기결제 카드등록 후 redirect 용
    const queryString = window.location.search;
    const [searchParams, setSearchParams] = new useSearchParams(queryString);
    const authKey = searchParams.get('authKey') || null;    // success 시 받는 authKey
    const code = searchParams.get('code') || null;          // fail 시 받는 code
    const message = searchParams.get('message') || null;    // fail 시 받는 message
    const [billingLoadingDone, setBillingLoadingDone] = useState(false);
    const [billingLoadingSuccess, setBillingLoadingSuccess] = useState(false);
    const [paymentDate, setPaymentDate] = useState(() => {
        const date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        return `${date.getMonth() + 1}월 ${date.getDate()}일`;
    });
    const [hasNewAuthKey, setHasNewAuthKey] = useState(false);
    const planAuthKey = sessionStorage.getItem('planAuthKey') || null;

    useEffect(() => {
        if (Number(userAccessLevel) > 3) {
            setCurrentPlanId(0);   // 현재 expert 요금제 이상은 구현 x
        } else {
            setCurrentPlanId(Number(userAccessLevel));
        }
    }, [userAccessLevel]);

    useEffect(() => {
        if (planVisibility) {
            if (planVisibility.PRO_LITE) {
                setPlanVisibilityList([1, 0, 0]);    
            } else {
                setPlanVisibilityList([0, 0, 0]);
            }
        } else {
            setPlanVisibilityList([0, 0, 0]);
        }
    }, [planVisibility]);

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
                const newIsMonthly = newPlanBillingType === 'MONTHLY';
                if (Number(newAccessLevel) > 3) {
                    setCurrentPlanId(0);
                } else {
                    setCurrentPlanId(Number(newAccessLevel));
                }
                setUserAccessLevel(newAccessLevel);
                setPlanBillingType(newPlanBillingType);
                setIsMonthly(newIsMonthly);
            }, 600);
        }
    }, [authKey, billingLoadingDone, billingLoadingSuccess])

    // ------ '카드 등록하기' 버튼 누르면 결제창 띄우기 ------
    // @docs https://docs.tosspayments.com/sdk/v2/js#paymentrequestpayment
    async function requestBillingAuth() {
        // initialize payment
        const res = await requestBillingCustomerKey(shopId);
        const tossPayments = await loadTossPayments(isMonthly ? monthlyClientKey : annualClientKey);
        const payment = tossPayments.payment({
            customerKey: res.customerKey,
        });
        // 결제를 요청하기 전에 orderId, amount를 서버에 저장하세요.
        // 결제 과정에서 악의적으로 결제 금액이 바뀌는 것을 확인하는 용도입니다.
        await payment.requestBillingAuth({
            method: "CARD", // 자동결제(빌링)는 카드만 지원합니다
            successUrl: window.location.origin + `/setting/plans`, // 요청이 성공하면 리다이렉트되는 URL
            failUrl: window.location.origin + `/setting/plans`,     // 요청이 실패하면 리다이렉트되는 URL
            //customerEmail: "customer123@gmail.com",
            //customerName: "김토스",
        })
        .catch((err) => {
            console.error("Error requesting billing auth:", err);
        });
    }

    const handleSwitchClick = () => {
        setIsMonthly(!isMonthly);
    }

    const handleCtaClick = (planId) => {
        if (planId) {
            const plan = usagePlans.find(plan => plan.id === planId);
            if (planVisibilityList[planId - 1] && plan.litePlan) {
                sessionStorage.setItem('clickedCtaInfo', JSON.stringify({
                    planType: plan.litePlan.name.split(' ').join('_').toUpperCase(),
                    billingType: isMonthly ? 'MONTHLY' : 'ANNUAL',
                }));
            } else {
                sessionStorage.setItem('clickedCtaInfo', JSON.stringify({
                    planType: plan.name.toUpperCase(),
                    billingType: isMonthly ? 'MONTHLY' : 'ANNUAL',
                }));
            }
            setSearchParams({}, { replace: true });
            requestBillingAuth();
        }
    }

    return (
        <>
        <div className={plansStyle.Plans__Container}>
            {
                ((code && message) || (authKey && billingLoadingDone && !billingLoadingSuccess)) ? (
                    <>
                        <NoticeBanner bannerType='warning' text={'결제에 실패하였습니다.  다시 시도해 주세요.'} />
                        <div className='spacing-16' />
                    </>
                ) : (authKey && billingLoadingDone && billingLoadingSuccess) ? (
                    <>
                        <NoticeBanner bannerType='success' text={`${ptt === 'cafe24' ? `카드 등록이 완료되었습니다. 요금은 7일 후인 ${paymentDate}에 자동으로 청구됩니다.` : '결제가 완료되었습니다.'}`} />
                        <div className='spacing-16' />
                    </>
                ) : null
            }
            {
                (authKey && !billingLoadingDone && hasNewAuthKey) ? (
                    <BillingLoading 
                        setBillingLoadingDone={setBillingLoadingDone}
                        setBillingLoadingSuccess={setBillingLoadingSuccess}
                    />
                ) : (
                    <div className={plansStyle.Plans__Plan}>
                        <div className={plansStyle.Plans__PlanTitle}>
                        <p className='h2 fc-gray-700' style={{ textAlign: 'center' }}>요금제를 비교하고 선택해 보세요</p>
                        <div className='spacing-24' />
                        <div className={plansStyle.PlanToggle__Wrap}>
                            <div className={plansStyle.PlanToggle__Switch}>
                                <p className={`h6 ${isMonthly ? 'fc-gray-800' : 'fc-gray-600'}`}>월 결제</p>
                                <img 
                                    src={isMonthly ? '/img/units/switch-active-off.png' : '/img/units/switch-active-on.png'} 
                                    width={50} 
                                    height={30} 
                                    style={{cursor: 'pointer'}}
                                    onClick={handleSwitchClick}
                                    alt='toggle-switch'
                                />
                                <p className={`h6 ${isMonthly ? 'fc-gray-600' : 'fc-gray-800'}`}>연 결제</p>
                            </div>
                            <div className={plansStyle.PlanToggle__DiscountLabel} style={{ visibility: isMonthly ? 'hidden' : 'visible' }}>
                                <p className='h8 fc-prim-800'>-20%</p>
                            </div>
                        </div>
                        </div>
                        <div className='spacing-24' />
                        <div className={plansStyle.Plans__PlanBody}>
                            <div className={plansStyle.PlanCards__Container}>
                                <div className={plansStyle.PlanCards__CateCard}>
                                    <p className='h4 fc-gray-500'>요금 안내</p>
                                </div>
                                {
                                    usagePlans.map((plan) => (
                                        <div className={`${plansStyle.PlanCards__Card} ${plan.id === currentPlanId ? plansStyle.selectedPlan__title : ''}`} key={plan.id}>
                                            <div className={plansStyle.PlanCards__PlanInfo__Wrap}>
                                                <div className={plansStyle.PlanCards__PlanInfo__Description}>
                                                    <div className={plansStyle.PlanCards__PlanInfo__Name}>
                                                        <p className={`h4 ${plan.id === currentPlanId ? 'fc-gray-600' : 'fc-gray-500'}`}>{(planVisibilityList[plan.id - 1] && plan.litePlan) ? plan.litePlan.name : plan.name}</p>
                                                        <img 
                                                            src={plan.id === currentPlanId ? '/img/units/checkcircle-active-select.png' : '/img/units/checkcircle-active-unselect.png'} 
                                                            alt='check' 
                                                            width={24}
                                                            height={24}
                                                        />
                                                    </div>
                                                    <p className={`h12 ${plan.id === currentPlanId ? 'fc-gray-500' : 'fc-gray-400'}`}>{plan.description}</p>
                                                </div>
                                                <div className={plansStyle.PlanCards__PlanInfo__Details}>
                                                    <div style={{display: 'flex', alignItems: 'flex-end'}}>
                                                        {
                                                            (planVisibilityList[plan.id - 1] && plan.litePlan) ? (
                                                                <p className='h4 fc-gray-800'>{isMonthly ? plan.litePlan.monthlyPrice + '만원' : plan.litePlan.yearlyPrice + '만원'}</p>
                                                            ) : (
                                                                <p className='h4 fc-gray-800'>{isMonthly ? plan.monthlyPrice + '만원' : plan.yearlyPrice + '만원'}</p>
                                                            )
                                                        }
                                                        <p className='h9 fc-gray-800'>/월</p>
                                                    </div>
                                                    {
                                                        (planVisibilityList[plan.id - 1] && plan.litePlan) ? (
                                                            <p className='h9 fc-prim-800' style={{ visibility: (isMonthly || plan.litePlan.discount === 0) ? 'hidden' : 'visible' }}>-{plan.litePlan.discount}% 할인</p>
                                                        ) : (
                                                            <p className='h9 fc-prim-800' style={{ visibility: isMonthly ? 'hidden' : 'visible' }}>-{plan.discount}% 할인</p>
                                                        )
                                                    }
                                                </div>
                                            </div>
                                            <div 
                                                className={`${plansStyle.PlanCards__PlanCta} ${((plan.id === currentPlanId) && (planBillingType === (isMonthly ? 'MONTHLY' : 'ANNUAL'))) ? plansStyle.selectedPlan__cta : ''}`}
                                                onClick={() => handleCtaClick(((plan.id === currentPlanId) && (planBillingType === (isMonthly ? 'MONTHLY' : 'ANNUAL'))) ? null : plan.id)}
                                            >
                                                <p className={((plan.id === currentPlanId) && (planBillingType === (isMonthly ? 'MONTHLY' : 'ANNUAL'))) ? 'h6 fc-gray-500' : 'h6 fc-white'}>
                                                    {((plan.id === currentPlanId) && (planBillingType === (isMonthly ? 'MONTHLY' : 'ANNUAL'))) ? '사용중' : '결제하기'}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>
                            <div className={plansStyle.PlanTable__Container}>
                                {/* 데이터 테이블 */}
                                <div className={plansStyle.PlanTable__Table__Wrap}>
                                    <div className={plansStyle.PlanTable__Table__Title}>
                                        <p className='h6 fc-gray-600'>데이터</p>
                                    </div>
                                    {
                                        dataSubTables.map((subTable) => (
                                            <div className={plansStyle.PlanTable__SubTable__Wrap} key={subTable.id}>
                                                <div className={subTable.id > 1 ? plansStyle.PlanTable__SubTable__Title__topBorder : plansStyle.PlanTable__SubTable__Title__default}>
                                                    <p className='h6 fc-gray-700'>{subTable.subTableTitle}</p>
                                                </div>
                                                <div className={plansStyle.PlanTable__SubTable__Columns}>
                                                    {
                                                        subTable.subTableItems.map((item) => (
                                                            <div className={plansStyle.PlanTable__SubTable__Items} key={item.id}>
                                                                <div className={plansStyle.PlanTable__SubTable__Row}>
                                                                    <p className='h7 fc-gray-600'>{item.subTableRow}</p>
                                                                </div>
                                                                {
                                                                    item.itemValueIsText ? (
                                                                        item.subTableItemList.map((i) => (
                                                                            <div className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`} key={i.id}>
                                                                                <p className='h7 fc-gray-600'>{planVisibilityList[subTable.id - 1] && i.liteValue ? i.liteValue : i.value}</p>
                                                                            </div>
                                                                        ))
                                                                    ) : (
                                                                        item.subTableItemList.map((i) => (
                                                                            <div className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`} key={i.id}>
                                                                                {
                                                                                    i.value && 
                                                                                    <img src='/img/units/check.png' alt='check' width={24} height={24} />}
                                                                            </div>
                                                                        ))
                                                                    )
                                                                }
                                                            </div>
                                                        ))
                                                    }
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                                <div className='spacing-32'/>
                                {/* 콘솔 테이블 */}
                                <div className={plansStyle.PlanTable__Table__Wrap}>
                                    <div className={plansStyle.PlanTable__Table__Title}>
                                        <p className='h6 fc-gray-600'>콘솔</p>
                                    </div>
                                    {
                                        consoleSubTables.map((subTable) => (
                                            <div className={plansStyle.PlanTable__SubTable__Wrap} key={subTable.id}>
                                                <div className={subTable.id > 1 ? plansStyle.PlanTable__SubTable__Title__topBorder : plansStyle.PlanTable__SubTable__Title__default}>
                                                    <p className='h6 fc-gray-700'>{subTable.subTableTitle}</p>
                                                </div>
                                                <div className={plansStyle.PlanTable__SubTable__Columns}>
                                                    {
                                                        subTable.subTableItems.map((item) => (
                                                            <div className={plansStyle.PlanTable__SubTable__Items} key={item.id}>
                                                                <div className={plansStyle.PlanTable__SubTable__Row}>
                                                                    <p className='h7 fc-gray-600'>{item.subTableRow}</p>
                                                                </div>
                                                                {
                                                                    item.itemValueIsText ? (
                                                                        item.subTableItemList.map((i) => (
                                                                            <div className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`} key={i.id}>
                                                                                <p className='h7 fc-gray-600'>{i.value}</p>
                                                                            </div>
                                                                        ))
                                                                    ) : (
                                                                        item.subTableItemList.map((i) => (
                                                                            <div className={`${plansStyle.PlanTable__SubTable__Item} ${i.id === currentPlanId ? plansStyle.selectedPlan__item : ''}`} key={i.id}>
                                                                                {
                                                                                    i.value && 
                                                                                    <img src='/img/units/check.png' alt='check' width={24} height={24} />}
                                                                            </div>
                                                                        ))
                                                                    )
                                                                }
                                                            </div>
                                                        ))
                                                    }
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
            )}
            <ConsoleFooterSpacer />
            <ConsoleFooter />
        </div>
        </>
    )
}

export default Plans;