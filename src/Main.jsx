import styled from 'styled-components';
import { colors } from './style/colorVar';
import Dashboard from './components/Main/Dashboard';

const Main = () => {
    return (
        <Container>
            <Anchor>
                <TopNav>
                    <p>top nav area</p>
                </TopNav>
            </Anchor>
            <Buffer />
            <Wrap>
                <SideMenu>
                    <MenuGroup>
                        <p>G.Console</p>
                        <Menu><MenuIcons /> Overview</Menu>
                        <Menu><MenuIcons /> Products</Menu>
                        <Menu><MenuIcons /> Settings</Menu>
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
    max-width: 1080px;
    margin: auto;
    background-color: ${colors.backLight};
`

const Anchor = styled.div`
    position: absolute;
    width: 100%;
    max-width: 1080px;
    height: 60px;
`

const TopNav = styled.div`
    width: 100%;
    height: 60px;
    background-color: ${colors.base};
    position: relative;
    top; 0;
    left: 0;
    z-index: 5;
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