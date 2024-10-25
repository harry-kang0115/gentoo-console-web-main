import { useEffect, useState } from "react"

const Signup = () => {
    // auto-fill to be updated
    const [enableButton, setEnableButton] = useState(false);
    const [inputList, setInputList] = useState([
        {
            id: 'signup-input-0',
            nameInput: 'email-input',
            type: 'email',
            labelText: '이메일(ID)',
            placeholder: 'abc@email.com',
            isValid: false,
        },
        {
            id: 'signup-input-1',
            nameInput: 'password-input',
            type: 'password',
            labelText: '비밀번호',
            placeholder: '8~16자 이내 영문, 숫자, 특수문자 사용 가능',
            isValid: false,
        },
        {
            id: 'signup-input-2',
            nameInput: 'password-confirm-input',
            type: 'password',
            labelText: '비밀번호 확인',
            placeholder: '위 비밀번호와 동일하게 입력해 주세요',
            isValid: false,
        },
        {
            id: 'signup-input-3',
            nameInput: 'mall-url-input',
            type: 'text',
            labelText: '쇼핑몰 주소',
            placeholder: 'www.gentooai.com',
            isValid: false,
        },
        {
            id: 'signup-input-4',
            nameInput: 'company-input',
            type: 'text',
            labelText: '회사명',
            placeholder: '회사명을 입력해 주세요',
            isValid: false,
        },
        {
            id: 'signup-input-5',
            nameInput: 'text',
            type: 'contact',
            labelText: '담당자명',
            placeholder: '담당자명을 입력해 주세요',
            isValid: false,
        },
    ]);

    const updateInputValState = (idx, val) => {
        console.log('updated');
        let copy = [...inputList];
        copy[idx].isValid = val;
        setInputList(copy);
    }

    const validLoop = () => {
        for (let i=0; i<inputList.length ; i++) {
            console.log('iii', !inputList[i].isValid);
            if (!inputList[i].isValid) return false;
        }
        return true;
    }

    useEffect(() => {
        setEnableButton(validLoop());
    }, [inputList])
    
    return (
        <div style={{width: '100%', height: 'fit-content', background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-around', padding: '56px'}}>
            <div style={{width: '472px', height: '891px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{width: '360px', minHeight: '152px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                    <img src="/img/units/gentoo-symbol.png" width={56} height={56} />
                    <div className="spacing-24" />
                    <p className="h4 fc-gray-700">회원 정보를 입력해주세요</p>
                    <div className="spacing-8" />
                    <p className="h7 fc-gray-600">회원 가입을 완료하면 쇼핑몰 데이터를 학습한</p>
                    <p className="h7 fc-gray-600">인공지능 점원 젠투가 생성됩니다</p>
                </div>
                <div className="spacing-24" />
                <div style={{width: '360px', height: '640px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px'}}>
                    {
                        inputList.map((list, idx) => {
                            return (
                                <div key={idx}>
                                    <InputComp idx={idx} type={list.type} nameInput={list.nameInput} id={list.id} labelText={list.labelText} placeholder={list.placeholder} updateInputValState={updateInputValState} />
                                </div>
                            )
                        })
                    }
                </div>
                <div className="spacing-24" />
                <SignupButton isActive={enableButton} />
            </div>
        </div>
    )
}

const InputComp = (props) => {
    const {idx, type, nameInput, id, labelText, placeholder, updateInputValState} = props;
    const [errorState, setErrorState] = useState();

    const getHelpMessage = (helpType) => {
        if (helpType === null) return;
        const helpMessage = getErrorMessages(nameInput);
        if (helpType === 'error') {
            return (
                <div style={{width: '100%', display: 'flex', marginTop: '6px'}}>
                    <img src='/img/units/input-error.png' width={13} height={13} />
                    <div className="spacing-4" />
                    <p className="h13 fc-warning">{helpMessage}</p>
                </div>
            )
        } else if (helpType === 'success') {
            return (
                <div style={{width: '100%', display: 'flex', marginTop: '6px'}}>
                    <img src='/img/units/input-success.png' width={13} height={13} />
                    <div className="spacing-4" />
                    <p className="h13 fc-positive-900">{helpMessage}</p>
                </div>
            )
        } else if (helpType === 'default') {
            return (
                <div style={{width: '100%', display: 'flex', marginTop: '6px'}}>
                    <p className="h13 fc-gray-500">{helpMessage}</p>
                </div>
            )
        } else {
            return;
        }
    }

    const getErrorMessages = (nameInput) => {
        console.log('nameInput', nameInput);
        switch (nameInput) {
            case 'email-input':
                return '올바른 형식의 이메일 주소를 입력해 주세요';
            case 'password-input':
                return '8~16자 이내 영문, 숫자, 특수문자만 사용 가능합니다';
            case 'password-confirm-input':
                return '비밀번호가 일치하지 않습니다';
            default:
                return '';
        }
    }

    const validateInput = (e) => {
        const value = e.currentTarget.value;
        // const value = 'test@email.com'
        let exp;
        let res;
        switch (nameInput) {
            case 'email-input':
                exp = /^[a-zA-Z0-9+-\_.]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
                res = new RegExp(exp).test(value);
                updateInputValState(idx, res);
                return (res ? '' : 'error');
            case 'password-input':
                exp = /^[a-zA-Z0-9\{\}\[\]\/?.,;:|\)*~`!^\-_+<>@\#$%&\\\=\(\'\"]{4,10}$/;
                res = new RegExp(exp).test(value);
                updateInputValState(idx, res);
                return (res ? '' : 'error');
            case 'password-confirm-input':
                const password = document.getElementById('signup-input-1').value;
                res = password === value;
                updateInputValState(idx, res);
                return (res ? '' : 'error');
            default:
                res = value.length > 0;
                updateInputValState(idx, res);
                return '';
        }
    }

    return (
        <div style={{width: '360px', height: 'fit-content', minHeight: '70px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
            <label htmlFor={id} className="h11 fc-gray-600" style={{marginBottom: '6px'}}>
                {labelText}
                <span className="h11 fc-warning">*</span>
            </label>
            <input 
                type={type} name={nameInput} id={id} 
                placeholder={placeholder}
                style={{width: '100%', height: '48px', background: '#f6f6f6', border: 'none', borderRadius: '10px', padding: '14px 16px'}}
                onChange={(e) => {
                    // if (e.currentTarget.value.length < 3) setErrorState('error')
                    // else {setErrorState(null)}
                    const res = validateInput(e);
                    setErrorState(res);
                }}
            />
            {getHelpMessage(errorState)}
        </div>
    )
}

const SignupButton = (props) => {
    const {isActive} = props;
    
    if (isActive) {
        return (
            <div style={{width: '360px', height: '51px', minHeight: '51px'}}>
                <button 
                    style={{width: '100%', height: '100%', border: 'none', borderRadius: '10px', background: '#222'}}
                    onClick={(e) => {alert('rrr')}}
                >
                    <p className="h6 fc-white">가입하기</p>
                </button>
            </div>
        )
    } else {
        return (
            <div style={{width: '360px', height: '51px', minHeight: '51px'}}>
                <button 
                    style={{width: '100%', height: '100%', border: 'none', borderRadius: '10px', background: '#e1e1e1'}}
                    disabled={true}
                    onClick={(e) => {alert('rrr')}}
                >
                    <p className="h7 fc-gray-500">가입하기</p>
                </button>
            </div>
        )
    }
}

export default Signup;