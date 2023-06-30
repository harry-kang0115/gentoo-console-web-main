import styled from 'styled-components';
import { colors } from '../../style/colorVar';

const TopNav = () => {
    const username = sessionStorage.getItem('login');
    // console.log('username: ', username);
    return (
        <Anchor>
            <Container>
                <Logo />
                <Profile>
                    {
                        username === null ?
                        null :
                        <>
                            <ProfileImg />
                            <p>{username}님</p>
                            <DropImg />
                        </>
                    }
                </Profile>
            </Container>
        </Anchor>
    )
}

const Anchor = styled.div`
    position: absolute;
    width: 100%;
    max-width: 1280px;
    height: 60px;
`

const Container = styled.div`
    width: 100%;
    height: 60px;
    background-color: ${colors.base};
    position: relative;
    top; 0;
    left: 0;
    z-index: 5;
    padding: 0 32px;
    display: flex;
    justify-content: space-between;
`

const Logo = styled.div`
    width: 60px;
    height: 60px;
    background-image: url("/img/topnav/accio-logo.png");
    background-size: cover;
`

const Profile = styled.div`
    display: flex;
    align-items: center;

    p {
        margin-bottom: 4px;
        font-size: 14px;
    }
`

const ProfileImg = styled.div`
    width: 16px;
    height: 16px;
    background-image: url("/img/topnav/account_circle_FILL0_wght400_GRAD0_opsz48.svg");
    margin-right: 4px;
`

const DropImg = styled.div`
    width: 16px;
    height: 16px;
    background-image: url("/img/topnav/arrow_drop_down_FILL0_wght700_GRAD0_opsz48.svg");
    margin-bottom: 4px;
`

export default TopNav