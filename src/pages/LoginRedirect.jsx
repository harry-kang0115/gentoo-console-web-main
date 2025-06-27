import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

export const LoginRedirect = () => {
    const navigate = useNavigate();
    const { lang } = useParams();
    localStorage.setItem('lang', lang);
    console.log('lang: ', lang);

    useEffect(() => {
        navigate('/login');
    }, []);

    return (
        <div>
            <h1>Loading...</h1>
        </div>
    );
};

export default LoginRedirect;