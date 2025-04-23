import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { requestBillingKey, requestBillingKeyReplace } from '../../apis/api/payment/api';
import { getAccountInfo } from '../../apis/api/auth/api';
import plansStyle from '../../style/plans.module.css';
import { storeInitData } from '../../apis/services/init';
export const BillingLoading = (props) => {

    const { billingReplace = false, setBillingLoadingDone, setBillingLoadingSuccess } = props;
    const queryString = window.location.search;
    const [searchParams, setSearchParams] = new useSearchParams(queryString);

    const customerKey = searchParams.get('customerKey');
    const authKey = searchParams.get('authKey');
    const shopId = sessionStorage.getItem('sid');
    const ptid = sessionStorage.getItem('ptid');
    const clickedCtaInfo = JSON.parse(sessionStorage.getItem('clickedCtaInfo')) || null;

    useEffect(() => {
        if (billingReplace) {
            requestBillingKeyReplace(shopId, authKey, customerKey)
                .then((res) => {
                    console.log(res);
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
                    console.log("requestBillingKeyReplace error: ", err);
                    setBillingLoadingDone(true);
                    setBillingLoadingSuccess(false);
                })
        } else {
            requestBillingKey(shopId, authKey, customerKey, clickedCtaInfo?.planType, clickedCtaInfo?.billingType)
            .then((res) => {
                console.log(res);
                if (res.success) {
                    setTimeout(() => {
                        setBillingLoadingDone(true);
                        setBillingLoadingSuccess(true);
                        // update user info
                        getAccountInfo(ptid)
                            .then(res => storeInitData(res))
                            .catch((err) => {
                                console.log("getAccountInfo error: ", err);
                            })
                    }, 500);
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
            .finally(() => {
                sessionStorage.removeItem('clickedCtaInfo');
            })
        }
    }, []);

    return (
        <div className={plansStyle.BillingLoading__Container}>
            <img src='/img/units/spinner_80px.gif' width={80} height={80} alt='loading' />
            <div className='spacing-32' />
            <p className='h4 fc-gray-700'>요청을 처리 중입니다.<br />잠시만 기다려 주세요</p>
        </div>
    );
}