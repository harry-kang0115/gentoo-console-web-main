import { useState, useEffect, useRef } from 'react';
import style from '../../style/billing.module.css';
import { ConsoleFooter, ConsoleFooterSpacer } from '../Units/ConsoleFooter';
import { getBillingHistory } from '../../apis/api/payment/api';
import { getFormattedNumberValue } from '../../apis/api/utils';

const Billing = () => {
    const accessLevel = sessionStorage.getItem('l');
    const planBillingType = sessionStorage.getItem('planBillingType');
    const shopId = sessionStorage.getItem('sid');
    const [planName, setPlanName] = useState('');
    const [isMonthly, setIsMonthly] = useState(planBillingType === 'MONTHLY');
    const [billingHistory, setBillingHistory] = useState([]);
    const [nextBillingDate, setNextBillingDate] = useState('');
    const [billingMethod, setBillingMethod] = useState({});
    const [viewAllBillingHistory, setViewAllBillingHistory] = useState(false);
    const [minHeightWrapHeight, setMinHeightWrapHeight] = useState(0);
    const minHeightWrapRef = useRef(null);

    const billingTableColumns = ['날짜', '요금제', '결제 금액', '상태', '영수증',];

    useEffect(() => {
        if (accessLevel === '3') {
            setPlanName('Enterprise');
        } else if (accessLevel === '2') {
            setPlanName('Advanced');
        } else if (accessLevel === '1') {
            setPlanName('Pro');
        } else if (accessLevel === '0') {
            setPlanName('무료');
        }

        getBillingHistory(shopId)
            .then((res) => {
                setBillingHistory(res.billingRecordList);
                setNextBillingDate(res.planData.nextBillingDate);
                setBillingMethod(res.billingMethod);
            })
            .catch((err) => {
                console.error("Error while calling getBillingHistory api: ", err);
            })
    }, []);

    useEffect(() => {
        if (minHeightWrapRef.current) {
            const height = minHeightWrapRef.current.offsetHeight;
            setMinHeightWrapHeight(height);
        }
    }, [billingHistory]);

    const handleUpdateBillingMethod = () => {
        console.log('update billing method');
    }

    return (
        <div className={style.Billing__Container}>
            <div ref={minHeightWrapRef} className={style.Billing__MinHeightWrap}>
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
                                accessLevel === '0' ?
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
                        <p className='h7 fc-gray-800'>{accessLevel !== '0' ? billingMethod.cardInfo : '-'}</p>
                        <div className='spacing-16'/>
                        <p className='h7 fc-gray-600'>이름</p>
                        <div className='spacing-8'/>
                        <p className='h7 fc-gray-800'>{((accessLevel !== '0') && billingMethod.name) ? billingMethod.name : '-'}</p>
                        {
                            accessLevel !== '0' &&
                            <>
                                <div className='spacing-32'/>
                                <div 
                                    className={style.Billing__BillingContainer__EditButton} 
                                    onClick={handleUpdateBillingMethod}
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
                                        <p className='h7 fc-gray-800'>{data.plan.charAt(0).toUpperCase() + data.plan.slice(1).toLowerCase()} Plan</p>
                                    </div>
                                    <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                        <p className='h7 fc-gray-800'>{getFormattedNumberValue(data.amount)}원</p>
                                    </div>
                                    <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                        <div className={data.status === 'OK' ? style.Billing__BillingTable__BillingLabel__ok : style.Billing__BillingTable__BillingLabel__retry}>
                                            <p className={`h11 ${data.status === 'OK' ? 'fc-positive-900' : 'fc-warning'}`}>{data.status === 'OK' ? '결제됨' : '재시도'}</p>
                                        </div>
                                    </div>
                                    <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                        <img 
                                            src='/img/units/icon-open-in-new-tab.png' 
                                            alt='receipt' 
                                            width={24} 
                                            height={24}
                                            onClick={() => {
                                                window.open(data.receiptUrl, '_blank');
                                            }}
                                            className='pointer'
                                        />
                                    </div>
                                    {/* <div className={style.Billing__BillingTable__TableItem} style={{ width: `${100 / billingTableColumns.length}%` }}>
                                        <img 
                                            src='/img/units/icon-download.png' 
                                            alt='invoice' 
                                            width={24} 
                                            height={24}
                                            onClick={() => {
                                                window.open(data.invoiceUrl, '_blank');
                                            }}
                                            className='pointer'
                                        />
                                    </div> */}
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
            </div>
            {   
                (minHeightWrapHeight > 800) &&
                <ConsoleFooterSpacer />
            }
            <ConsoleFooter />
        </div>
    )
}

export default Billing;