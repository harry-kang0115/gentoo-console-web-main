import styled from 'styled-components';
import { colors } from './style/colorVar';
import Dashboard from './components/Main/Dashboard';
import TopNav from './components/Main/TopNav';

const Main = () => {
    return (
        <Container>
            <TopNav />
            <Buffer />
            <Wrap>
                <SideMenu>
                    <MenuGroup>
                        <p>G.Console</p>
                        <Menu><MenuIcons /> 커머스 지표</Menu>
                        <Menu><MenuIcons /> 키워드 분석</Menu>
                        <Menu><MenuIcons /> 상품 관리</Menu>
                    </MenuGroup>
                </SideMenu>
                <Dashboard />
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
    width: 20%;
    height: 100%;
    // background-color: gray;
`

const MenuGroup = styled.ul`
    list-style-position: inside;
    padding-left: 20px;
    list-style-type: none;

    p {
        font-size: 12px;
        font-weight: 800;
        margin-bottom: 8px;
    }
`

const MenuIcons = styled.div`
    width: 30px;
    height: 30px;
    background: url("/img/menu/menu_overview_w300.svg");
    margin-right: 8px;
`

const Menu = styled.li`
    display: flex;
    flex-direction: row;
    height: 40px;
    font-size: 12px;
    font-weight: 800;
    color: ${colors.fontGray};
    margin: 4px 0;
    align-items: center;
`




export default Main