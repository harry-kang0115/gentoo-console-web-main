import { useState, useEffect, useRef } from 'react';
import style from '../../style/billing.module.css';
import { ConsoleFooter, ConsoleFooterSpacer } from '../Units/ConsoleFooter';
import { getBillingHistory, requestBillingCustomerKey } from '../../apis/api/payment/api';
import { getFormattedNumberValue } from '../../apis/api/utils';
import { loadTossPayments } from "@tosspayments/tosspayments-sdk";
import { useSearchParams } from 'react-router-dom';
import { BillingLoading } from '../Plans/BillingLoading';
import Toast from '../Units/Toast';

const Billing = () => {
    const accessLevel = sessionStorage.getItem('l');
    const planBillingType = sessionStorage.getItem('planBillingType');
    const shopId = sessionStorage.getItem('sid');
    const planVisibility = JSON.parse(sessionStorage.getItem('planVisibility'));
    const [planName, setPlanName] = useState('');
    const [isMonthly, setIsMonthly] = useState(planBillingType === 'MONTHLY');
    const [billingHistory, setBillingHistory] = useState([]);
    const [nextBillingDate, setNextBillingDate] = useState('');
    const [billingMethod, setBillingMethod] = useState({});
    const [viewAllBillingHistory, setViewAllBillingHistory] = useState(false);
    const [minHeightWrapHeight, setMinHeightWrapHeight] = useState(0);
    const minHeightWrapRef = useRef(null);
    // 토스 정기결제 카드 재등록 process 용
    const monthlyClientKey = process.env.REACT_APP_TOSS_PAYMENT_TEST_MONTHLY_BILLING_CLIENT_KEY;
    const annualClientKey = process.env.REACT_APP_TOSS_PAYMENT_TEST_ANNUAL_BILLING_CLIENT_KEY;
    // 토스 정기결제 카드 재등록 후 redirect 용
    const queryString = window.location.search;
    const [searchParams, setSearchParams] = new useSearchParams(queryString);
    const authKey = searchParams.get('authKey') || null;    // success 시 받는 authKey
    const code = searchParams.get('code') || null;          // fail 시 받는 code
    const message = searchParams.get('message') || null;    // fail 시 받는 message
    const [billingLoadingDone, setBillingLoadingDone] = useState(false);
    const [billingLoadingSuccess, setBillingLoadingSuccess] = useState(false);
    const [hasNewAuthKey, setHasNewAuthKey] = useState(false);
    const billingAuthKey = sessionStorage.getItem('billingAuthKey') || null;
    const [isToastVisible, setIsToastVisible] = useState(false);
    const [isDownloadToastVisible, setIsDownloadToastVisible] = useState(false);
    const [invoiceDownloaded, setInvoiceDownloaded] = useState(false);

    const billingTableColumns = ['날짜', '요금제', '결제 금액', '상태', '영수증', '인보이스'];

    useEffect(() => {
        if (accessLevel === '3') {
            setPlanName('Expert');
        } else if (accessLevel === '2') {
            setPlanName('Advanced');
        } else if (accessLevel === '1') {
            if (planVisibility && planVisibility.PRO_LITE) {
                setPlanName('Pro Lite');
            } else {
                setPlanName('Pro');
            }
        } else if (accessLevel === '0') {
            setPlanName('무료');
        }

        getBillingHistory(shopId)
            .then((res) => {
                setBillingHistory(res.billingRecordList.sort((a, b) => new Date(b.date) - new Date(a.date)));
                setNextBillingDate(res.planData.nextBillingDate);
                setBillingMethod(res.billingMethod);
            })
            .catch((err) => {
                console.error("Error while calling getBillingHistory api: ", err);
            })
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

    async function requestBillingAuthReplace() {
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
        await payment.requestBillingAuth({
            method: "CARD", // 자동결제(빌링)는 카드만 지원합니다
            successUrl: window.location.origin + `/setting/billing`, // 요청이 성공하면 리다이렉트되는 URL
            failUrl: window.location.origin + `/setting/billing`,     // 요청이 실패하면 리다이렉트되는 URL
            //customerEmail: "customer123@gmail.com",
            //customerName: "김토스",
        })
        .catch((err) => {
            console.error("Error requesting billing auth replace:", err);
        });
    }

    const handleDownloadInvoice = (url) => {
        setIsDownloadToastVisible(true);
        setInvoiceDownloaded(true);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute('download', 'invoice.pdf');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    return (
        <div className={style.Billing__Container}>
            <div ref={minHeightWrapRef} className={style.Billing__MinHeightWrap}>
                {
                    (authKey && !billingLoadingDone && hasNewAuthKey) 
                    ? (
                        <BillingLoading 
                            billingReplace={true}
                            setBillingLoadingDone={setBillingLoadingDone}
                            setBillingLoadingSuccess={setBillingLoadingSuccess}
                        />
                    ) 
                    :
                    <>
                    <div className={style.Billing__UnitBox}>
                        <div className={style.Billing__UsagePlan__Header}>
                            <p className='h6 fc-gray-600'>내 요금제</p>
                            <div className='spacing-8'/>
                            <div className={style.Billing__UsagePlan__PlanName}>
                                <p className='h3 fc-gray-800'>{planName}</p>
                                <div className='spacing-8'/>
                                {
                                    accessLevel !== '0' &&
                                    <div className={style.Billing__UsagePlan__PlanBadge}>
                                        <p className='h11 fc-gray-500'>{isMonthly ? '월 결제' : '연 결제'}</p>
                                    </div>
                                }
                            </div>
                            <div style={{ height: '29px'}}/>
                            <p className='h7 fc-gray-600'>
                                {
                                    ((accessLevel === '0') || !nextBillingDate) ?
                                    <>
                                        -
                                    </>
                                    :
                                    <>
                                        {nextBillingDate.split('-')[0]}년 {nextBillingDate.split('-')[1]}월 {nextBillingDate.split('-')[2]}일에 구독이 갱신됩니다
                                    </>
                                }
                            </p>
                        </div>
                    </div>
                    <div className='spacing-24'/>
                    <div className={style.Billing__UnitBox}>
                        <p className='h6 fc-gray-600'>결제 방식</p>
                        <div className='spacing-32'/>
                        <div className={style.Billing__BillingContainer__Body}>
                            <p className='h7 fc-gray-600'>카드 정보</p>
                            <div className='spacing-8'/>
                            <p className='h7 fc-gray-800'>{((accessLevel !== '0') && billingMethod?.cardInfo) ? billingMethod.cardInfo : '-'}</p>
                            <div className='spacing-16'/>
                            <p className='h7 fc-gray-600'>이름</p>
                            <div className='spacing-8'/>
                            <p className='h7 fc-gray-800'>{((accessLevel !== '0') && billingMethod?.name) ? billingMethod.name : '-'}</p>
                            {
                                accessLevel !== '0' &&
                                <>
                                    <div className='spacing-32'/>
                                    <div 
                                        className={style.Billing__BillingContainer__EditButton} 
                                        onClick={requestBillingAuthReplace}
                                    >
                                        <img src='/img/units/icon-edit.png' alt='edit' width={16} height={16}/>
                                        <div className='spacing-4'/>
                                        <p className='h7 fc-gray-600'>결제 방식 업데이트</p>
                                    </div>
                                </>
                            }
                        </div>
                    </div>
                    <div className='spacing-24'/>
                    <div className={style.Billing__UnitBox}>
                        <p className='h6 fc-gray-600'>결제 내역</p>
                        <div className='spacing-32'/>
                        <div className={style.Billing__BillingTable__TableContainer}>
                            <div className={style.Billing__BillingTable__TableHeader}>
                                {
                                    billingTableColumns.map((column, index) => (
                                        <div key={index} className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                            <p className='h7 fc-gray-600'>{column}</p>
                                        </div>
                                    ))
                                }
                            </div>
                            {
                                billingHistory.filter((_, idx) => viewAllBillingHistory || idx < 6).map((data, idx) => (
                                    <div key={idx} className={style.Billing__BillingTable__TableBody}>
                                        <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                            <p className='h7 fc-gray-800'>{data.date}</p>
                                        </div>
                                        <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                            <p className='h7 fc-gray-800'>{data.plan}</p>
                                        </div>
                                        <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                            <p className='h7 fc-gray-800'>{getFormattedNumberValue(data.amount)}원</p>
                                        </div>
                                        <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                            <div className={data.status === 'SUCCESS' ? style.Billing__BillingTable__BillingLabel__success : style.Billing__BillingTable__BillingLabel__failed}>
                                                <p className={`h11 ${data.status === 'SUCCESS' ? 'fc-positive-900' : 'fc-warning'}`}>{data.status === 'SUCCESS' ? '결제됨' : '결제 실패'}</p>
                                            </div>
                                        </div>
                                        <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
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
                                        <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                            {
                                                data.invoiceUrl &&
                                                <img 
                                                    src='/img/units/icon-download.png' 
                                                    alt='invoice' 
                                                    width={24} 
                                                    height={24}
                                                    onClick={() => {
                                                        handleDownloadInvoice(data.invoiceUrl);
                                                    }}
                                                    className='pointer'
                                                />}
                                        </div>
                                    </div>
                                ))
                            }
                            {
                                billingHistory.length === 0 &&
                                <>
                                    <div className='spacing-8'/>
                                    <div className='spacing-40'/>
                                </>
                            }
                            {
                                (billingHistory.length > 6 && !viewAllBillingHistory) &&
                                <>
                                    <div className='spacing-16'/>
                                    <div className={style.Billing__BillingTable__ViewAllButton} onClick={() => setViewAllBillingHistory(true)}>
                                        <img src='/img/units/custom-expand.png' alt='expand' width={16} height={16}/>
                                        <div className='spacing-8'/>
                                        <p className='h7 fc-gray-600'>더보기</p>
                                    </div>
                                </>
                            }
                        </div>
                        <div className='spacing-16'/>
                    </div>
                    </>
            }
            </div>
            {   
                (minHeightWrapHeight > 800) &&
                <ConsoleFooterSpacer />
            }
            <ConsoleFooter />
            {
                ((isToastVisible && !billingLoadingSuccess)) ?
                (
                    <div className={style.Toast__Container}>
                        <Toast 
                            status={'error'} 
                            message={'결제 방식 변경에 실패했습니다. 다시 시도해주세요'} 
                            isLinkable={false} 
                            isVisible={isToastVisible} 
                            setIsVisible={setIsToastVisible} 
                        />
                    </div>
                )
                : (isToastVisible && billingLoadingSuccess) ? 
                (
                    <div className={style.Toast__Container}>
                        <Toast 
                            status={'success'} 
                            message={'결제 방식이 변경되었습니다'} 
                            isLinkable={false} 
                            isVisible={isToastVisible} 
                            setIsVisible={setIsToastVisible} 
                        />
                    </div>
                ) : null
            } {
                (isDownloadToastVisible && invoiceDownloaded) ?
                (
                    <div className={style.Toast__Container}>
                        <Toast 
                            status={'success'} 
                            message={'다운로드가 완료되었습니다'} 
                            isLinkable={false} 
                            isVisible={isDownloadToastVisible} 
                            setIsVisible={setIsDownloadToastVisible} 
                        />
                    </div>
                ) : null
            }
        </div>
    )
}

export default Billing;