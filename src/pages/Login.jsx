import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../apis/api/auth/api';
import { fetchExperimentInfo } from '../apis/services/create/api';
import { storeInitData } from '../apis/services/init';
import { DefaultButton } from '../components/Units/Button';
import { InputField } from '../components/Units/InputField';
import ZendeskController from '../components/ZendeskController';
import loginStyle from '../style/login.module.css';

const Login = (props) => {
  const navigate = useNavigate();

  const [inputId, setInputId] = useState('');
  const [inputPW, setInputPW] = useState('');

  const handleInputId = (e) => {
    setInputId(e.target.value);
  };

  const handleInputPW = (e) => {
    setInputPW(e.target.value);
  };

  const handleEnter = (key) => {
    if (key === 'Enter') {
      if (inputId === '') {
        alert('아이디를 입력하세요.');
      } else if (inputPW === '') {
        alert('비밀번호를 입력하세요.');
      } else {
        handleLogin();
      }
    }
  };

  const handleLogin = () => {
    login(inputId, inputPW)
      .then((res) => {
        if (res.statusCode === 302) {
          window.location.href = res.url;
        } else if (res.statusCode === 400) {
          alert('아이디 또는 비밀번호를 다시 확인하세요.');
        } else {
          storeInitData(res);
          sessionStorage.setItem('email', inputId);
          // StepBy
          if (window.StepBy) {
            window.StepBy.init(
              '9ZoFtSZGxOue1RrCXx9igGOQAcN7ops-gag2If0lWIfVeVlAzxAfmeuY2iqm0Cucty1GN34atAyRmWOPDqSA1A',
            );
            window.StepBy.setUserProperties(res.partnerId, {
              email: inputId,
              shopId: res.shopId,
              partnerType: res.partnerType,
            });
            const stepByGroupName = res.planType;
            window.StepBy.setGroup(stepByGroupName, {});
          } else {
            console.warn('StepBy SDK not found');
          }
          // Zendesk
          if (window.zE) {
            window.zE('messenger', 'loginUser',
              /* function (callback) {
                fetchJwtToken()
                  .then(token => {
                    callback(token)
                  })
                  .catch(error => {
                    console.error('Failed to fetch new JWT:', error);
                  });
              }, */
              function (callback) {
                callback(res.zendeskJwtToken);
              },
              function loginCallback(error) {
                if (error) {
                  const { type, reason, message } = error;
                  console.warn('Zendesk Login Error', type, reason, message);
                }
              },
            );
          }
          fetchExperimentInfo(res.partnerId, res.chatBotList[0].chatBotId).then((res) => {
            sessionStorage.setItem('cptres', JSON.stringify(res));
            const customPromptFeature = res.find((feature) => feature.key === 'customPrompt');
            const customPromptActivated = customPromptFeature
              ? customPromptFeature.activated
              : false;
            sessionStorage.setItem('cpt', customPromptActivated);
            navigate('/home');
          });
        }
      })
      .catch((error) => alert(error));
  };

  return (
    <>
      <ZendeskController />
      <div className={loginStyle.Login__Container}>
        <div className={loginStyle.Login__Left}>
          <div className={loginStyle.Login__ImageWrap}>
            <img
              src='/img/login/login-graphic.png'
              className={loginStyle.Login__Image}
              alt='login-graphic'
            />
          </div>
        </div>
        <div className={loginStyle.Login__Right}>
          <img src='/img/main/main-logo.png' width={180} alt='main-logo' />
          <div className='spacing-24' />
          <p className='h4 fc-gray-700'>베테랑 점원처럼 이탈하려는 고객을</p>
          <p className='h4 fc-gray-700'>구매로 전환하는 AI 에이전트, 젠투</p>
          <div className='spacing-40' />
          <div className={loginStyle.Login__InputWrap}>
            <InputField
              name={'email'}
              type={'email'}
              labelText={'이메일(ID)'}
              placeholderText={'이메일을 입력해 주세요'}
              callbackFunc={handleEnter}
              storeFunc={setInputId}
              validation={false}
            />
          </div>
          <div className='spacing-20' />
          <div className={loginStyle.Login__InputWrap}>
            <InputField
              name={'password'}
              type={'password'}
              labelText={'비밀번호'}
              placeholderText={'비밀번호를 입력해 주세요'}
              callbackFunc={handleEnter}
              storeFunc={setInputPW}
              subText={'비밀번호를 잊어버리셨나요?'}
              subFunc={() => navigate('/reset')}
              validation={false}
            />
          </div>
          <div className='spacing-24' />
          <div className={loginStyle.Login__BtnWrap}>
            <DefaultButton
              buttonText={'로그인'}
              disabled={inputId.length === 0 || inputPW.length === 0}
              onClick={(e) => {
                handleLogin(e);
              }}
              hasIcon={false}
              disabledTextClassName={'h7 fc-gray-500'}
              activeTextClassName={'h7 fc-white'}
            />
          </div>
          <div className='spacing-48' />
          <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: '320px' }}>
            <div style={{ flexGrow: 1, height: '1px', backgroundColor: '#e1e1e1' }} />
            <p className='h7 fc-gray-500' style={{ margin: '0 8px' }}>
              또는
            </p>
            <div style={{ flexGrow: 1, height: '1px', backgroundColor: '#e1e1e1' }} />
          </div>
          <div className='spacing-24' />
          <button
            type='button'
            className={loginStyle.Login__DemoButton}
            onClick={(e) => {
              e.preventDefault();
              window.location.href = 'https://eclogin.cafe24.com/Shop';
            }}
          >
            <p className='h6 fc-gray-800'>카페24 관리자페이지 바로가기 🚀</p>
          </button>
          <div className='spacing-8' />
          <button
            type='button'
            className={loginStyle.Login__DemoButton}
            onClick={(e) => {
              e.preventDefault();
              window.location.href = 'https://waddlelab.cafe24.com/';
            }}
          >
            <p className='h6 fc-gray-800'>젠투 데모 체험하기 🔥</p>
          </button>
        </div>
      </div>
    </>
  );
};

export default Login;
