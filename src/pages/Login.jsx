import styled from 'styled-components';
import { colorSet, colors } from '../style/colorVar';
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
            if (inputId === 'dlst') navigate('/dlst')
            else navigate('/');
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
    width: 600px;
    height: 400px;
    background-color: ${colorSet.scnd50};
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
        color: ${colorSet.scnd900};
    }
`

const InputWrap = styled.div`
    display: grid;
    grid-template-columns: 40px 320px;
    padding-bottom: 16px;
    text-align: left;
    align-items: center;

    label {
        width: 40px;
    }
    input {
        width: 100%;
        height: 32px;
        border: 1px solid rgba(0, 0, 0, 0.3);
        border-radius: 5px;
    }
`

const LoginBtn = styled.button`
    width: 120px;
    height: 40px;
    font-size: 16px;
    margin-top: 24px;
    border: none;
    border-radius: 10px;
    background-color: ${colorSet.main};
    color: ${colorSet.scnd50};
`

export default Login