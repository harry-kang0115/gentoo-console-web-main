import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { requestBillingKey } from '../../apis/api/payment/api';
import plansStyle from '../../style/plans.module.css';

export const BillingLoading = (props) => {

    const { billingType, setBillingLoadingDone, setBillingLoadingSuccess } = props;
    const queryString = window.location.search;
    const [searchParams, setSearchParams] = new useSearchParams(queryString);

    const customerKey = searchParams.get('customerKey');
    const authKey = searchParams.get('authKey');
    const shopId = sessionStorage.getItem('sid');

    useEffect(() => {
        requestBillingKey(shopId, authKey, customerKey, billingType)
            .then((res) => {
                console.log(res);
                if (res.success) {
                    setTimeout(() => {
                        setBillingLoadingDone(true);
                        setBillingLoadingSuccess(true);
                    }, 800);
                } else {
                    setBillingLoadingDone(true);
                    setBillingLoadingSuccess(false);
                }
            })
            .catch((err) => {
                console.log("requestBillingKey error: ", err);
                setBillingLoadingDone(true);
                setBillingLoadingSuccess(false);
            })
    }, []);

    return (
        <div className={plansStyle.BillingLoading__Container}>
            <img src='/img/units/spinner_80px.gif' width={80} height={80} alt='loading' />
            <div className='spacing-32' />
            <p className='h4 fc-gray-700'>요청을 처리 중입니다.<br />잠시만 기다려 주세요</p>
        </div>
    );
}