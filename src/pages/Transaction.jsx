import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom"

const Transaction = () => {
    const queryString = window.location.search;
    const [searchParams, setSearchParams] = new useSearchParams(queryString);

    const accountObj = {
        provider: searchParams.get('provider'),
        mallId: searchParams.get('mallId'),
        shopUserId: searchParams.get('userId'),
        isPartner: Boolean(searchParams.get('isPartner')),
        email: searchParams.get('email'),
        shopName: searchParams.get('shopName'),
        shopUrl: searchParams.get('shopUrl'),
    }

    const navigate = useNavigate();

    useEffect(() => {
        if (accountObj.mallId === null) {
            navigate('/login');
        } else if (accountObj.isPartner) {
            navigate('/login');
            // TODO: 자동 로그인 추가
        } else if (!accountObj.isPartner) {
            navigate('/signup');
        }
    }, [])
}

export default Transaction;