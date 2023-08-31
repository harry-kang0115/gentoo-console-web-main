import styled from 'styled-components';
import { colors } from '../../style/colorVar';
import { useEffect, useState } from 'react';
import { getClickRate } from '../../apis/api/kpis';
import { getClickRateList } from '../../apis/services/kpis';

const Usage = () => {
    const [clickRateList, setClickRateList] = useState({
        recommendCount: [0, 0, 0, 0],
        clickRate: [0, 0, 0, 0],
    });

    useEffect(() => {
        const clickRateCall = () => {
            getClickRate()
            .then(getClickRateList)
            .then((res) => setClickRateList(res))
        }
        clickRateCall();
    },[]);

    let sum = clickRateList.clickRate.reduce((acc, curVal) => {
        // console.log(acc, Number(curVal));
        if ( Number(curVal) ) {return acc + Number(curVal)}
        return acc
    }, 0);

    let today = new Date();
    let startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    let lastDay = new Date(today.getFullYear(), today.getMonth()+1, 0);

    return (
        <Container>
            <Wrap>
                <Summary>
                    현재 사용하고 계신 요금제는 <span>Starter</span> 입니다.
                </Summary>
                <ProgressWrap>
                    <ProgressLabel>
                        <p>사용 기간</p>
                        <p>{today.getDate()} / {lastDay.getDate()} 일</p>
                    </ProgressLabel>
                    <ProgressBar value={today.getDate()} max={lastDay.getDate()} />
                </ProgressWrap>
                {/* <ProgressWrap>
                    <ProgressLabel>
                        <p>상품 클릭</p>
                        <p>{parseInt(sum)} / 3000 건</p>
                    </ProgressLabel>
                    <ProgressBar value={sum} max={"3000"} />
                </ProgressWrap>
                <ProgressWrap>
                    <ProgressLabel>
                        <p>등록된 상품</p>
                        <p>300 / 3000 건</p>
                    </ProgressLabel>
                    <ProgressBar value={"300"} max={"3000"} />
                </ProgressWrap> */}
            </Wrap>
        </Container>
    )
};

const Container = styled.div`
    width: 100%;
    height: 100%;
    padding: 8px 24px 24px 24px;
`

const Wrap = styled.div`
    width: 100%;
    height: 100%;
    background-color: ${colors.base};
    border-radius: 10px;
    padding: 16px 54px;
`

const Summary = styled.div`
    width: 100%;
    font-size: 16px;
    font-weight: 800;
    margin-top: 32px;
    margin-bottom: 54px;

    span {
        font-size: 20px;
        font-weight: 800;
        color: ${colors.pointBlue};
        vertical-align: middle;
    }
`

const ProgressWrap = styled.div`
    width: 100%;
    padding-bottom: 32px;
`

const ProgressLabel = styled.div`
    width: 100%;
    display: flex;
    justify-content: space-between;

    p {
        margin-bottom: 8px;
    }
`

const ProgressBar = styled.progress`
    width: 100%;
    height: 24px;
    -webkit-appearance: none;

    &::-webkit-progress-inner-element {
        height: 24px;
    }
    
    &::-webkit-progress-bar {
        height: 24px;
        border-radius: 10px;
        background-color: ${colors.backDark};
    }
    
    &::-webkit-progress-value {
        border-radius: 10px 0 0 10px;
        background-color: ${colors.pointGreen};
    }
`

export default Usage