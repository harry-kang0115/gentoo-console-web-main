import styled from 'styled-components';
import { colorSet, colors } from '../../style/colorVar';
import Calendar from '../Units/Calendar';
import { useState } from 'react';
import { FlexContainer } from '../../style/Units';
import { getFormattedDate } from '../../apis/api/utils';

const TopNav = (props) => {
    const username = sessionStorage.getItem('login');
    const setSelectedDate = props.setSelectedDate;

    let date = new Date();
    const maxWeek = 4;
    let today = getFormattedDate(date);
    let lastMonday = new Date(date);
    lastMonday.setDate(date.getDate() - date.getDay() - 6);
    let startDateArr = new Array(maxWeek);
    let endDateArr = new Array(maxWeek);

    // let [startDate, setStartDate] = useState(new Date(lastWeek));
    // let [endDate, setEndDate] = useState(today);

    for (var i=0; i<maxWeek; i++) {
        const endDate = new Date(lastMonday);
        endDate.setDate(lastMonday.getDate() - 6);
        startDateArr[i] = getFormattedDate(lastMonday);
        endDateArr[i] = getFormattedDate(endDate);
        lastMonday.setDate(lastMonday.getDate() - 7);
    }

    const handleSelect = () => {
        const selected = document.getElementById('period');
        const selectedValue = selected.value;
        setSelectedDate(new Date(selectedValue));
    }

    return (
        <Container>
            {/* <Calendar expStartDate={setStartDate} expEndDate={setEndDate}/> */}
            <FlexContainer $width="auto">
                <MenuIcons />
                <p>Dashboard</p>
            </FlexContainer>
            <StyledSelect id="period" name="period" onChange={handleSelect}>
                <option value={today}>Select Period </option>
                <option value={today}>This week</option>
                <option value={startDateArr[0]}>{startDateArr[0]} ~ {endDateArr[0]}</option>
                <option value={startDateArr[1]}>{startDateArr[1]} ~ {endDateArr[1]}</option>
                <option value={startDateArr[2]}>{startDateArr[2]} ~ {endDateArr[2]}</option>
                <option value={startDateArr[3]}>{startDateArr[3]} ~ {endDateArr[3]}</option>
            </StyledSelect>
        </Container>
    )
}

const StyledSelect = styled.select`
    width: 230px;
    border: none;
    padding: 4px 16px;
    border-radius: 5px;
`

const Anchor = styled.div`
    position: absolute;
    width: 100%;
    height: 60px;
    top: 0;
    left: 280px;
`

const Container = styled.div`
    width: 100%;
    height: 40px;
    background-color: ${colorSet.scnd300};
    display: flex;
    justify-content: space-between;
    align-items: center;
`

const MenuIcons = styled.div`
    width: 30px;
    height: 30px;
    background: url("/img/menu/menu_overview_w300_scnd900.svg");
    margin-right: 8px;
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