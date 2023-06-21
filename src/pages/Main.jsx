import styled from 'styled-components';
import { colors } from '../style/colorVar';
import TopNav from '../components/Main/TopNav';
import { Link, Outlet, useNavigate } from 'react-router-dom';

const Main = () => {
    const navigate = useNavigate();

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
        }
    }

    return (
        <Container>
            <TopNav />
            <Buffer />
            <Wrap>
                <SideMenu>
                    <MenuGroup>
                        <p>G.Console</p>
                        <div style={{height: "100%"}}>
                            <FlexRow>
                                <Menu id="menu1" type='radio' name='menu' onClick={(e) => {handleNavigate(e)}}/>
                                <MenuLabel htmlFor="menu1"><MenuIcons /> 커머스 지표</MenuLabel>    
                            </FlexRow>
                            <FlexRow>
                                <Menu id="menu2" type='radio' name='menu' onClick={(e) => {handleNavigate(e)}}/>
                                <MenuLabel htmlFor="menu2"><MenuIcons /> 키워드 분석</MenuLabel>    
                            </FlexRow>
                            <FlexRow>
                                <Menu id="menu3" type='radio' name='menu' onClick={(e) => {handleNavigate(e)}}/>
                                <MenuLabel htmlFor="menu3"><MenuIcons /> 상품 관리</MenuLabel>    
                            </FlexRow>
                        </div>
                        <div>
                            <FlexRow>
                                <Menu id="menu4" type='radio' name='menu'/>
                                <MenuLabel htmlFor="menu4"><MenuIcons /> 구독 관리</MenuLabel>    
                            </FlexRow>
                            <FlexRow>
                                <Menu id="menu5" type='radio' name='menu'/>
                                <MenuLabel htmlFor="menu5"><MenuIcons /> 로그아웃</MenuLabel>    
                            </FlexRow>
                        </div>
                    </MenuGroup>
                </SideMenu>
                <Outlet />
            </Wrap>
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

const Wrap = styled.div`
    width: 100%;
    height: calc(100vh - 60px);
    display: flex;
    flex-direction: row;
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
    padding-top: 12px;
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



export default Main