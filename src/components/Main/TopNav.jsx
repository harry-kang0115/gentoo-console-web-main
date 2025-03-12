import styled from 'styled-components';
import { colorSet } from '../../style/colorVar';
import { FlexContainer } from '../../style/Units';
import { getFormattedDate } from '../../apis/api/utils';
import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../apis/services/utils';

export const TopNav = (props) => {
    const { background } = props;
    const setSelectedDate = props.setSelectedDate;

    let date = new Date();
    const maxWeek = 4;
    let thisMonday = new Date();
    thisMonday.setDate(thisMonday.getDate() - date.getDay() + 1);
    thisMonday = getFormattedDate(thisMonday);
    let lastMonday = new Date(date);
    lastMonday.setDate(date.getDate() - date.getDay() - 6);
    let startDateArr = new Array(maxWeek);
    let endDateArr = new Array(maxWeek);

    for (var i=0; i<maxWeek; i++) {
        const endDate = new Date(lastMonday);
        endDate.setDate(lastMonday.getDate() + 6);
        startDateArr[i] = getFormattedDate(lastMonday);
        endDateArr[i] = getFormattedDate(endDate);
        lastMonday.setDate(lastMonday.getDate() - 7);
    }

    const handleSelect = () => {
        const selected = document.getElementById('period');
        const selectedValue = selected.value;
        setSelectedDate(new Date(selectedValue));
    }

        const location = window.location.pathname;
        const [page, setPage] = useState('');
        const [icon, setIcon] = useState('');

        useEffect(() => {
            switch(true) {
                case location.includes('agent/chatpre'):
                    setPage('젠투 에이전트');
                    setIcon('/img/main/main-gentoo-agent.png');
                    break;
                case location.includes('agent/custom'):
                    setPage('디자인 모드');
                    setIcon('/img/main/main-designmode.png');
                    break;
                case location.includes('dashboard'):
                    setPage('대시보드');
                    setIcon('/img/main/main-dashboard.png');
                    break;
                case location.includes('analytics'):
                    setPage('분석');
                    setIcon('/img/main/main-analytics.png');
                    break;
                case location.includes('usage'):
                    setPage('요금');
                    setIcon('/img/main/main-plans.png');
                    break;
                case location.includes('experiment'):
                    setPage('실험실');
                    setIcon('/img/main/main-experiment.png');
                    break;
                case location.includes('setting'):
                    setPage('일반');
                    setIcon('/img/main/main-general.png');
                    break;
                default:
                    setPage('젠투 에이전트');
                    setIcon('/img/main/main-gentoo-agent.png');
                    break;
            }
        }, [location])

    return (
        <Container>
            <FlexContainer $width="auto">
                {/* <MenuIcons $background={background} /> */}
                <img src={icon} width={20} height={20} />
                <div className='spacing-8' />
                <p className='h6 fc-gray-700'>{page}</p>
                <div className='spacing-24' />
                {getErrorMessage(location)}
                {/* <InfoMessage /> */}
            </FlexContainer>
        </Container>
    )
}

const StyledSelect = styled.select`
    width: 250px;
    border: none;
    padding: 4px 16px;
    border-radius: 5px;
    font-size: 14px;
`

const Anchor = styled.div`
    position: absolute;
    width: 100%;
    height: 60px;
    top: 0;
    left: 280px;
`

const Container = styled.div`
    width: calc(100% - 230px);
    height: 50px;
    position: relative;
    top: 0;
    left: 230px;
    min-height: 40px;
    min-width: 1010px;
    background-color: ${colorSet.scnd50};
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #efefef;
    padding: 15px 32px;
`

const MenuIcons = styled.div`
    width: 20px;
    height: 20px;
    background: ${props => props.$background || "url(/img/menu/menu_overview_w300_scnd900.svg)"};
    margin-right: 8px;
`

const Profile = styled.div`
    display: flex;
    align-items: center;

    p {
        margin-bottom: 4px;
        font-size: 14px;
    }
`
