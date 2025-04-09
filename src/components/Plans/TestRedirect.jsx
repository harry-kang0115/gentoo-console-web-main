import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { requestBillingKey } from '../../apis/api/payment/api';

export const TestRedirectSuccess = () => {
    const queryString = window.location.search;
    const [searchParams, setSearchParams] = new useSearchParams(queryString);
    const [loading, setLoading] = useState(true);
    const [billingKey, setBillingKey] = useState(null);

    const customerKey = searchParams.get('customerKey');
    const authKey = searchParams.get('authKey');
    const shopId = sessionStorage.getItem('sid');
    const billingType = searchParams.get('billingType') || 'monthly';

    useEffect(() => {
        requestBillingKey(shopId, authKey, customerKey, billingType)
            .then((res) => {
                console.log(res);
                setBillingKey(res);
            })
            .catch((err) => {
                console.log("requestBillingKey error: ", err);
            })
            .finally(() => {
                setLoading(false);
            })
    }, []);

    return (
        <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '32px'}}>
            <p className="h2 fc-prim-800">TestRedirectSuccess</p>
            <div className='spacing-16'/>
            <p className="h8">customerKey: {customerKey}</p>
            <p className="h8">authKey: {authKey}</p>
            <p className="h8">shopId: {shopId}</p>
            <p className="h8">billingType: {billingType}</p>
            <p className="h5 fc-gray-500">{loading ? "Loading..." : "Loading Finished"}</p>
            <p className="h8 fc-prim-700">billingKey: {billingKey ? JSON.stringify(billingKey) : "Loading... or Error"}</p>
            <div className='spacing-32'/>
            <button className="button" onClick={() => {
                window.location.href = '/setting/plans';
            }}>
                요금 페이지로 이동
            </button>
        </div>
    );
}

export const TestRedirectFail = () => {
    const queryString = window.location.search;
    const [searchParams, setSearchParams] = new useSearchParams(queryString);

    const code = searchParams.get('code');
    const message = searchParams.get('message');

    return (
        <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '32px'}}>
            <p className="h2 fc-warning">TestRedirectFail</p>
            <div className='spacing-16'/>
            <p className="h8">code: {code}</p>
            <p className="h8">message: {message}</p>
            <div className='spacing-32'/>
            <button className="button" onClick={() => {
                window.location.href = '/setting/plans';
            }}>
                요금 페이지로 이동
            </button>
        </div>
    );
}