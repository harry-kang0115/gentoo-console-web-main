import styled from 'styled-components';
import loginStyle from '../style/login.module.css';
import unitStyle from '../style/units.module.css';
import { colorSet, colors } from '../style/colorVar';
import { useEffect, useState } from 'react';
import { accounts } from '../data/accounts';
import { useNavigate } from 'react-router-dom';
import { login, loginTest, signup } from '../apis/api/auth/api';

const Login = (props) => {
    const navigate = useNavigate();

    const [inputId, setInputId] = useState('');
    const [inputPW, setInputPW] = useState('');

    const handleInputId = (e) => {
        setInputId(e.target.value);
        // console.log(e.target.value);
    };
    
    const handleInputPW = (e) => {
        setInputPW(e.target.value);
        // console.log(e.target.value);
    };

    const handleEnter = (e) => {
        if (e.keyCode === 13) {
            handleLogin(e);
        }
    }

    const handleLogin = (e) => {
        e.preventDefault();
        if (inputId === '') {alert('아이디를 입력하세요.')}
        else if (inputPW === '') {alert('비밀번호를 입력하세요.')}
        else {
            login(inputId, inputPW)
                .then(res => {
                    console.log('login res, ', res.partnerId, res.dashboardURL);
                    // if(inputId === 'gentoo@gentoo.com') {
                    //     sessionStorage.setItem('ptid', "arv3Yeab5Jx24QfT");
                    //     sessionStorage.setItem('ptt', "dummy");
                    //     sessionStorage.setItem('l', 1);
                    //     sessionStorage.setItem('cbId', 1);
                    //     sessionStorage.setItem('cs', true);
                    //     sessionStorage.setItem('isd', true);
                    //     sessionStorage.setItem('durl', 'https://ap-northeast-2.quicksight.aws.amazon.com/sn/embed/share/accounts/875564080596/dashboards/86ab2b8b-9bd7-4539-be4c-2348bf36579f?directory_alias=waddle-gentoo');
                    //     navigate('/');
                    // } else if(res.randomId === undefined) {
                    if (res.partnerId === undefined) {
                        alert('아이디 또는 비밀번호를 다시 확인하세요.');
                    } else {
                        sessionStorage.setItem('ptid', res.partnerId);
                        sessionStorage.setItem('ptt', res.partnerType);
                        // sessionStorage.setItem('ptt', res.accountType);
                        // sessionStorage.setItem('l', res.partnerPlan);
                        sessionStorage.setItem('l', 1);
                        sessionStorage.setItem('cbid', res.chatBotList[0]?.chatBotId);
                        sessionStorage.setItem('cs', res.initializeState);
                        sessionStorage.setItem('isd', res.isAnalyticsReady);
                        sessionStorage.setItem('durl', res.dashboardURL === '' ? 'https://ap-northeast-2.quicksight.aws.amazon.com/sn/embed/share/accounts/656891323933/dashboards/01050b6a-48af-4729-98aa-443af297ecb0?directory_alias=gentoo' : res.dashboardURL);
                        // sessionStorage.setItem('durl', 'https://ap-northeast-2.quicksight.aws.amazon.com/sn/embed/share/accounts/656891323933/dashboards/01050b6a-48af-4729-98aa-443af297ecb0?directory_alias=gentoo');
                        // sessionStorage.setItem('durl', 'https://ap-northeast-2.quicksight.aws.amazon.com/sn/embed/share/accounts/875564080596/dashboards/86ab2b8b-9bd7-4539-be4c-2348bf36579f?directory_alias=waddle-gentoo');
                        navigate('/');
                    }
                })
                .catch(error => alert(error))
        }
    };

    return (
        <div className={loginStyle.Login__Container}>
            <div className={loginStyle.Login__Left}>
                <div className='spacing-56' />
                <img src='/img/login/login-background.png' width={'90%'}/>
            </div>
            <div className={loginStyle.Login__Right}>
                <img src='/img/units/gentoo-symbol.png' width={56} height={56}/>
                <div className='spacing-24' />
                <p className='h4 fc-gray-700'>고객과 대화하며 고객을 이해하는</p>
                <p className='h4 fc-gray-700'>인게이지먼트 솔루션, 젠투</p>
                <div className='spacing-40' />
                <div className={loginStyle.Login__InputWrap}>
                    <input
                        className={loginStyle.Login__Input} 
                        name='login-id' 
                        type='text' 
                        onChange={(e) => handleInputId(e)} 
                        onKeyDown={(e) => {handleEnter(e)}}
                        placeholder='아이디'
                    ></input>
                </div>
                <div className='spacing-8' />
                <div className={loginStyle.Login__InputWrap}>
                    <input
                        className={loginStyle.Login__Input} 
                        name='login-pw' 
                        type='password' 
                        onChange={(e) => {handleInputPW(e)}} 
                        onKeyDown={(e) => {handleEnter(e)}}
                        placeholder='비밀번호'
                    ></input>
                </div>
                <div className='spacing-24' />
                <button 
                    className={(inputId && inputPW) ? loginStyle.Login__Button__active : loginStyle.Login__Button__inactive}
                    onClick={(e) => {handleLogin(e)}}
                >
                    <p className='h6 fc-gray-500'>로그인</p>
                </button>
                <div className='spacing-24' />
                <div className={loginStyle.Login__InputWrap} style={{height: '1px'}}>
                    <div className={unitStyle.Break__Hr} />
                </div>
                <div className='spacing-16' />
                <p className='h7 fc-gray-500'>기업 회원이 아니신가요?</p>
                <div className='spacing-16' />
                <button
                    className={loginStyle.Login__DemoButton}
                    onClick={(e) => {
                        e.preventDefault();
                        window.location.href = 'https://demo.gentooai.com/mockup/dlst'
                    }}
                >
                    <p className='h6 fc-gray-800'>데모 체험으로 바로가기🚀</p>
                </button>
            </div>
        </div>
    )
};

export default Login