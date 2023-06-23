import styled from 'styled-components';
import { colors } from '../style/colorVar';
import TopNav from '../components/Main/TopNav';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const Main = () => {
    const navigate = useNavigate();
    const location = window.location.pathname;
    var [clientWidth, setClientWidth] = useState(0);
    
    useEffect(() => {
        setClientWidth(document.getElementById('main-layout').clientWidth);
        console.log(clientWidth);   
    },[])

    const handleNavigate = (e) => {
        // e.preventDefault();
        switch (e.currentTarget.id) {
            case "menu1":
                navigate('/');
                break;
            case "menu2":
                navigate('/keyword');
                break;
            case "menu3":
                navigate('/products');
                break;
            case "menu4":
                navigate('/usage');
                break;
        }
    }

    return (
        <Container id="main-layout">
            <TopNav />
            <Buffer />
            <GridWrap $gridCol="200px 1fr">
                <SideMenu>
                    <MenuGroup>
                        <p>G.Console</p>
                        <div style={{height: "100%"}}>
                            <FlexRow>
                                <Menu id="menu1" type='radio' name='menu' onClick={(e) => {handleNavigate(e)}} defaultChecked={location === '/'}/>
                                <MenuLabel htmlFor="menu1"><MenuIcons /> 커머스 지표</MenuLabel>    
                            </FlexRow>
                            <FlexRow>
                                <Menu id="menu2" type='radio' name='menu' onClick={(e) => {handleNavigate(e)}} defaultChecked={location === '/keyword'}/>
                                <MenuLabel htmlFor="menu2"><MenuIcons /> 키워드 분석</MenuLabel>    
                            </FlexRow>
                            <FlexRow>
                                <Menu id="menu3" type='radio' name='menu' onClick={(e) => {handleNavigate(e)}} defaultChecked={location === '/products'}/>
                                <MenuLabel htmlFor="menu3"><MenuIcons /> 상품 관리</MenuLabel>    
                            </FlexRow>
                        </div>
                        <div>
                            <FlexRow>
                                <Menu id="menu4" type='radio' name='menu' onClick={(e) => {handleNavigate(e)}} defaultChecked={location === '/usage'}/>
                                <MenuLabel htmlFor="menu4"><MenuIcons /> 사용량 관리</MenuLabel>    
                            </FlexRow>
                            <FlexRow>
                                <Menu id="menu5" type='radio' name='menu'/>
                                <MenuLabel htmlFor="menu5"><MenuIcons /> 로그아웃</MenuLabel>    
                            </FlexRow>
                        </div>
                    </MenuGroup>
                </SideMenu>
                <OutletWrap>
                    <Outlet />
                </OutletWrap>
            </GridWrap>
        </Container>
    )
};

const Container = styled.div`
    width: 100%;
    height: 100vh;
    max-width: 1280px;
    margin: auto;
    background-color: ${colors.backLight};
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
    height: calc(100vh - 60px);
    // display: flex;
    // flex-direction: row;
    padding: 16px;
`

const SideMenu = styled.div`
    width: 200px;
    height: 100%;
    padding-right: 8px;
    // background-color: gray;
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
        margin-bottom: 8px;
        margin-left: 8px;
    }
`

const MenuIcons = styled.div`
    width: 30px;
    height: 30px;
    background: url("/img/menu/menu_overview_w300.svg");
    margin-right: 8px;
`

const Menu = styled.input`
    display: flex;
    flex-direction: row;
    height: 40px;
    font-size: 12px;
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
    font-size: 12px;
    color: ${colors.fontGray};
    font-weight: 700;
`

const FlexRow = styled.div`
    display: flex;
    flex-direction: row;
`

const OutletWrap = styled.div`
    width: 100%;
    height: calc(100vh - 60px - 16px);
`



export default Main