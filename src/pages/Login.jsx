import styled from 'styled-components';
import { colors } from '../style/colorVar';
import { useState } from 'react';
import { accounts } from '../data/accounts';
import { useNavigate } from 'react-router-dom';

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

    const matchAccounts = () => {
        let matchAccount = false;
        accounts.forEach(elem => {
            if(elem.id === inputId && elem.password === inputPW) {
                matchAccount = true;
            }
        })
        return matchAccount
    }

    const handleLogin = (e) => {
        e.preventDefault();
        if (inputId === '') {alert('아이디를 입력하세요.')}
        else if (inputPW === '') {alert('비밀번호를 입력하세요.')}
        else if (matchAccounts()) {
            sessionStorage.setItem('login', inputId);
            props.setIsLogin(true);
            navigate('/');
        } else {alert('아이디/비밀번호를 다시 확인해주세요.')}
    };

    return (
        <FlexWrap>
            <Box>
                <p>G.CONSOLE LOGIN</p>
                <InputWrap>
                    <label htmlFor='login-id'>ID </label>
                    <input name='login-id' type='text' onChange={(e) => handleInputId(e)} onKeyDown={(e) => {handleEnter(e)}}></input>
                </InputWrap>
                <InputWrap>
                    <label htmlFor='login-pw'>PW</label>
                    <input name='login-pw' type='password' onChange={(e) => {handleInputPW(e)}} onKeyDown={(e) => {handleEnter(e)}}></input>
                </InputWrap>
                <LoginBtn 
                    onClick={(e) => {handleLogin(e)}}
                >Login</LoginBtn>
            </Box>
        </FlexWrap>
    )
};

const FlexWrap = styled.div`
    width: 100%;
    height: calc(100vh - 60px);
    display: flex;
    align-items: center;
    justify-content: center;
`

const Box = styled.div`
    width: 500px;
    height: 300px;
    background-color: ${colors.base};
    border-radius: 10px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    p {
        font-size: 24px;
        font-weight: 800;
        padding-bottom: 32px;
    }
`

const InputWrap = styled.div`
    width: 50%;
    padding-bottom: 16px;
    text-align: right;

    label {
        width: 20%;
        padding-right: 8px;
    }
    input {
        width: 80%;
    }
`

const LoginBtn = styled.button`
    width: 100px;
    height: 30px;
    margin-top: 32px;
    border: none;
    border-radius: 10px;
    background-color: ${colors.pointBlue};
    color: ${colors.base};
`

export default Login