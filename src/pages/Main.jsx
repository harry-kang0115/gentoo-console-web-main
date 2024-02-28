import styled from 'styled-components';
import { colorSet, colors } from '../style/colorVar';
import mainStyle from '../style/pages/main.module.css';
import '../style/global.css';
import TopNav from '../components/Main/TopNav';
import { Link, Outlet, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Login from './Login';

const Main = () => {
    const navigate = useNavigate();
    const location = window.location.pathname;
    console.log('loca, ', location, location.includes('/agent/create'));
    // const [isLogin, setIsLogin] = useState(sessionStorage.getItem('login'));
    const [isLogin, setIsLogin] = useState(true);
    const [tryLogout, setTryLogout] = useState(false);
    const [selectedList, setSelectedList] = useState(localStorage.getItem('p') || 0);
    let [clientWidth, setClientWidth] = useState(0);
    // const username = sessionStorage.getItem('login');
    const username = 'demo';
    const email = localStorage.getItem('user');
    
    const menuList = 
    { 
        top:
        [
            {
                id: 0,
                list: 'Dashboard',
                imgSrc: '/img/main/main-dashboard.png',
                redirect: '/',
                child: false,
            },
            {
                id: 1,
                list: 'Gentoo Agent',
                imgSrc: '/img/main/main-gentoo-agent.png',
                redirect: '/agent',
                child: false,
            },
            {
                id: 2,
                list: '젠투 에이전트 생성',
                imgSrc: '',
                redirect: '/agent/create',
                child: true,
            },
            {
                id: 3,
                list: '젠투 에이전트 리스트',
                imgSrc: '',
                redirect: '/agent/custom',
                child: true,
            },
            {
                id: 4,
                list: 'Insight',
                imgSrc: '/img/main/main-insight.png',
                redirect: '/insight',
                child: false,
            },
            {
                id: 5,
                list: 'Analytics',
                imgSrc: '/img/main/main-analytics.png',
                redirect: '/products',
                child: false,
            },
            {
                id: 6,
                list: 'Messages',
                imgSrc: '/img/main/main-messages.png',
                redirect: '/products',
                child: false,
            },
        ],
        bottom: [
            {
                id: 7,
                list: 'Plans',
                imgSrc: '/img/main/main-plans.png',
                redirect: '/usage',
                child: false,
            },
        ]
    };

    useEffect(() => {
        setClientWidth(document.getElementById('main-layout')?.clientWidth);
        // console.log(clientWidth);   
    },[])

    const handleNavigate = (e) => {
        // e.preventDefault();
        e.stopPropagation();
        switch (e.currentTarget.id) {
            case "menu1":
                navigate('/');
                break;
            case "menu2":
                navigate(`/agent/create/${encodeURIComponent(email)}`);
                break;
            case "menu3":
                navigate(`/agent/create/${encodeURIComponent(email)}`);
                break;
            case "menu4":
                navigate(`/agent/custom/${encodeURIComponent(email)}`);
                break;
            case "menu5":
                navigate('/insight');
                break;
            case "menu6":
                navigate('/products');
                break;
            case "menu7":
                navigate('/products');
                break;
            case "menu8":
                navigate('/usage');
                break;
        }
    }

    const handleLogout = (e) => {
        e.preventDefault();
        const target = e.currentTarget.id;

        if (target === 'menu7') {
            setTryLogout(true);   
        } else if (target === 'logout-success') {
            setTryLogout(false);
            sessionStorage.removeItem('login');
            setIsLogin(sessionStorage.getItem('login'));
        } else if (target === 'logout-fail') {
            setTryLogout(false);
        }
    }

    return (
        <>
            <div className={mainStyle.Main__Background}>
                {/* <TopNav /> */}
                {/* <Buffer /> */}

                {
                    !isLogin ? 
                    <Login isLogin={isLogin} setIsLogin={setIsLogin}/> :
                    <div className={mainStyle.Main__Wrap}>
                        <div className={mainStyle.Main__SideBar}>
                            <div className={mainStyle.Main__SideBar__TopMenuBox}>
                                <div className={mainStyle.Main__SideBar__LogoBox}>
                                    <img src='/img/main/main-logo.png' width={145} />
                                </div>
                                <div className='spacing-16' />
                                <div>
                                    {
                                        menuList.top.map((list, idx) => {
                                            if (list.child === true) {
                                                return (
                                                    <div key={idx}>
                                                        <div className={mainStyle.Main__List} key={idx}>
                                                            <input className={mainStyle.Main__List__MenuInput} id={`menu${list.id+1}`} type='radio' name='menu' onClick={(e) => {handleNavigate(e)}} defaultChecked={location === list.redirect}/>
                                                            <label className={mainStyle.Main__List__MenuLabel} htmlFor={`menu${list.id+1}`}>
                                                                <img src={list.imgSrc} width={24} />
                                                                <div className='spacing-16' />
                                                                <p className='h6 fc-gray-600'>{list.list}</p>
                                                            </label>    
                                                        </div>
                                                    </div>
                                                )
                                            } else {
                                                return (
                                                    <div className={mainStyle.Main__List} key={idx}>
                                                        <input className={mainStyle.Main__List__MenuInput} id={`menu${list.id+1}`} type='radio' name='menu' onClick={(e) => {handleNavigate(e)}} defaultChecked={location === list.redirect}/>
                                                        <label className={selectedList === list.id ? mainStyle.Main__List__MenuLabel__selected :mainStyle.Main__List__MenuLabel} htmlFor={`menu${list.id+1}`}>
                                                            <img src={list.imgSrc} width={24} />
                                                            <div className='spacing-16' />
                                                            <p className='h6 fc-gray-600'>{list.list}</p>
                                                        </label>
                                                    </div>
                                                )
                                            }
                                        })
                                    }
                                </div>
                            </div>
                            <div className={mainStyle.Main__SideBar__BottomMenuBox}>
                                <div className={mainStyle.Main__List}>
                                    <input className={mainStyle.Main__List__MenuInput} id="menu6" type='radio' name='menu' onClick={(e) => {handleNavigate(e)}} checked={location === '/usage'}/>
                                    <label className={mainStyle.Main__List__MenuLabel} htmlFor="menu6">
                                        <img src='/img/main/main-plans.png' width={24} />
                                        <div className='spacing-16' />
                                        <p className='h6 fc-gray-600'>Plans</p>
                                    </label>    
                                </div>
                                <div className={mainStyle.Main__List}>
                                    <input className={mainStyle.Main__List__MenuInput} id="menu7" type='radio' name='menu' onClick={(e) => {handleLogout(e)}}/>
                                    <label className={mainStyle.Main__List__MenuLabel} htmlFor="menu7">
                                        <img src='/img/main/main-logout.png' width={24} />
                                        <div className='spacing-16' />
                                        <p className='h6 fc-gray-600'>Logout</p>
                                    </label>    
                                </div>
                            </div>
                        </div>
                        {
                            tryLogout ?
                            <LogoutModal>
                                <span onClick={() => {setTryLogout(false)}}>x</span>
                                <p>로그아웃 하시겠습니까?</p>
                                <button id="logout-fail" onClick={(e) => {handleLogout(e)}}>취소</button>
                                <button id="logout-success" onClick={(e) => {handleLogout(e)}} style={{backgroundColor: colors.pointBlue, color: colors.base}}>로그아웃</button>
                            </LogoutModal> :
                            null
                        }
                        <OutletWrap>
                            <Outlet style={{width: 'calc(100% - 272px)', overflowY: 'scroll'}} />
                        </OutletWrap>
                    </div>
                }
            </div>
        </>
    )
};

const Background = styled.div`
    width: 100%;
    height: 100vh;
    margin: auto;
    background-color: ${props => props.$backgroundColor || colorSet.scnd300};
`

const Buffer = styled.div`
    width: 100%;
    height: 60px;
`

const GridWrap = styled.div`
    display: grid;
    grid-template-columns: ${props => props.$gridCol || ""};
    grid-template-rows: ${props => props.$gridRow || ""};
    grid-column-start: ${props => props.$gridColStart || ""};
    grid-column-end: ${props => props.$gridColEnd || ""};
    // width: 100%;
    // height: calc(100vh - 60px);
    height: 100%;
    // display: flex;
    // flex-direction: row;
`

const SideMenu = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    overflow-y: hidden;
    width: 260px;
    height: 100vh;
    padding: 16px 28px;
    background: ${colorSet.scnd50};
`

const Logo = styled.div`
    width: 200px;
    height: 149px;
    background-image: url("/img/menu/waddle-logo-crop.png");
    background-size: contain;
    background-position: center;
    background-repeat: no-repeat;
`

const MenuGroup = styled.div`
    height: 100%;
    padding: 12px 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    p {
        font-size: 16px;
        font-weight: 600;
        word-spacing: 0.3;
        margin-bottom: 16px;
        margin-left: 8px;
    }
`

const FlexWrap = styled.div`
    width: 100%;
    flex: ${props => props.$flex || "0 0 auto"};
`

const MenuWrap = styled(FlexWrap)`
    padding-top: 32px;
`

const MenuIcons = styled.div`
    width: 30px;
    height: 30px;
    background: ${props => props.$background || "url(/img/menu/menu_overview_w300.svg)"};
    margin-right: 8px;
`

const Menu = styled.input`
    display: flex;
    flex-direction: row;
    height: 40px;
    font-size: 16px;
    font-weight: 800;
    margin: 4px 0;
    align-items: center;

    &[type="radio"] {
        appearance: none;
    }

    &[type=radio]:checked + label {
        background: ${colors.pointBlue};
        color: #fff;
        border: none;
        border-radius: 10px;
    }
`

const MenuLabel = styled.label`
    width: 100%;
    display: flex;
    align-items: center;
    padding: 4px 16px;
    font-size: 16px;
    color: ${colors.fontGray};
    font-weight: 500;
`

const FlexRow = styled.div`
    display: flex;
    flex-direction: row;
`

const OutletWrap = styled.div`
    width: calc(100% - 240px);
    // height: calc(100vh - 60px - 16px);
    height: 100%;
    padding: 16px;
    overflow-y: scroll;
    position: relative;
    top: 0;
    left: 240px;
`

const LogoutModal = styled.div`
    position: absolute;
    top: 40%;
    left: 40%;
    width: 300px;
    height: 150px;
    background-color: white;
    border-radius: 10px;
    box-shadow: 1px 1px 3px ${colors.fontGray};
    z-index: 10;

    span {
        position: relative;
        top: 5%;
        left: 90%;
        cursor: pointer;
    }

    p {
        text-align: center;
        position: relative;
        top: 16%;
    }

    button {
        position: relative;
        top: 22%;
        left: 17%;
        width: 30%;
        margin: 4px;
        background-color: ${colors.backDark};
        border: none;
        padding: 4px 8px;
        border-radius: 5px;
        font-size: 12px;
    }

`


export default Main