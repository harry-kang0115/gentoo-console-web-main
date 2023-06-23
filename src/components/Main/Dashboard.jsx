import styled from 'styled-components';
import { colors } from '../../style/colorVar';
import { getClickRate, getProdRate, getWAU } from '../../apis/api/kpis';
import { getClickRateList, getProdRateList, getWAUList } from '../../apis/services/kpis';
import { useEffect, useState } from 'react';
import { Chart1, Chart2, Chart3 } from './Charts';

const Content1 = () => {
    const [WAUList, setWAUList] = useState({
        WAUdata: [0, 0, 0, 0],
        revisit: 0,
    });
    let [info, setInfo] = useState([false, false]);

    useEffect(() => {
        const WAUcall = () => {
            getWAU()
            .then(getWAUList)
            .then((res) => setWAUList(res))
        }
        WAUcall();
    },[]);

    console.log('WAU list: ', WAUList);

    return (
        <GridBoard
            $gridCol="1fr 2fr"
            $gridColStart="1"
            $gridColEnd="4"
        >
            <SubBoard>
                <KPILabel>
                    이번 주 사용자 수 
                    <InfoIcon
                        src={`${process.env.PUBLIC_URL}/img/dashboard/info_FILL0_wght400_GRAD0_opsz48.svg`}
                        onMouseOver={() => {setInfo([true, false])}}
                        onMouseOut={() => setInfo([false, false])}
                    />
                    { info[0] ? <InfoModal style={{position: 'absolute'}}>한 주간 아씨오 채팅을 이용한 사용자의 수를 나타냅니다.</InfoModal> : null }
                </KPILabel>
                <KPILabel
                    $fontSize="1.5em"
                    $fontWeight="800"
                >
                    {WAUList?.WAUdata[3]}명
                </KPILabel>
                <br />
                <KPILabel>
                    이번 주 재방문자 수
                    <InfoIcon
                        src={`${process.env.PUBLIC_URL}/img/dashboard/info_FILL0_wght400_GRAD0_opsz48.svg`}
                        onMouseOver={() => {setInfo([false, true])}}
                        onMouseOut={() => setInfo([false, false])}
                    />
                    { info[1] ? <InfoModal style={{position: 'absolute'}}>이번주 아씨오 채팅 사용자 중 이전 사용 경험이 있는 사용자 수를 나타냅니다.</InfoModal> : null }    
                </KPILabel>
                <KPILabel
                    $fontSize="1.5em"
                    $fontWeight="800"
                >
                    {WAUList?.revisit}명
                </KPILabel>
                <HeadIcon></HeadIcon>
            </SubBoard>
            <SubBoard>
                <Chart1 WAUList={WAUList}/>
            </SubBoard>
        </GridBoard>
    )
}

const Content2 = () => {
    const [clickRateList, setClickRateList] = useState({
        recommendCount: [0, 0, 0, 0],
        clickRate: [0, 0, 0, 0],
    });
    let [info, setInfo] = useState([false, false]);

    useEffect(() => {
        const clickRateCall = () => {
            getClickRate()
            .then(getClickRateList)
            .then((res) => setClickRateList(res))
        }
        clickRateCall();
    },[]);

    console.log('clickRate list: ', clickRateList);

    return (
        <GridBoard $gridCol="1.2fr 1.8fr">
            <SubBoard>
                <KPILabel>
                    이번 주 클릭 전환율
                    <InfoIcon
                        src={`${process.env.PUBLIC_URL}/img/dashboard/info_FILL0_wght400_GRAD0_opsz48.svg`}
                        onMouseOver={() => {setInfo([true, false])}}
                        onMouseOut={() => setInfo([false, false])}
                    />
                    { info[0] ? <InfoModal style={{position: 'absolute'}}>채팅에서 제공한 추천 중 사용자가 클릭한 비율을 나타냅니다.</InfoModal> : null }    
                </KPILabel>
                <KPILabel 
                    $fontSize="1.5em" 
                    $fontWeight="800"
                >
                    {clickRateList.clickRate[3]}%
                </KPILabel>
                <br />
                <KPILabel>
                    이번 주 추천 제공수
                    <InfoIcon
                        src={`${process.env.PUBLIC_URL}/img/dashboard/info_FILL0_wght400_GRAD0_opsz48.svg`}
                        onMouseOver={() => {setInfo([false, true])}}
                        onMouseOut={() => setInfo([false, false])}
                    />
                    { info[1] ? <InfoModal style={{position: 'absolute'}}>채팅을 통해 사용자에게 제공된 추천 횟수를 나타냅니다.</InfoModal> : null }        
                </KPILabel>
                <KPILabel 
                    $fontSize="1.5em" 
                    $fontWeight="800"
                >
                    {clickRateList.recommendCount[3]}회
                </KPILabel>
            </SubBoard>
            <SubBoard>
                <Chart2 clickRateList={clickRateList}/>
            </SubBoard>
        </GridBoard>
    )
}

const Content3 = () => {
    const [prodRateList, setProdRateList] = useState();
    let [info, setInfo] = useState([false]);

    useEffect(() => {
        const prodRateCall = () => {
            getProdRate()
            .then(getProdRateList)
            .then((res) => setProdRateList(res))
        }
        prodRateCall();
    },[]);

    console.log('prodRate list: ', prodRateList);

    return (
        <GridBoard $gridRow="1.1fr 2.9fr">
            <SubBoard>
                <br /><br />
                <KPILabel>
                    이번 주 노출된 상품
                    <InfoIcon
                        src={`${process.env.PUBLIC_URL}/img/dashboard/info_FILL0_wght400_GRAD0_opsz48.svg`}
                        onMouseOver={() => {setInfo([true])}}
                        onMouseOut={() => setInfo([false])}
                    />
                    { info[0] ? <InfoModal style={{position: 'absolute'}}>전체 상품 갯수 중 아씨오 추천을 통해 노출된 상품 갯수를 나타냅니다.</InfoModal> : null }    
                </KPILabel>
                <KPILabel
                    $fontSize="1.5em"
                    $fontWeight="800"
                >{prodRateList?.impression}개</KPILabel>
            </SubBoard>
            <SubBoard>
                <Chart3 prodRateList={prodRateList}/>
            </SubBoard>
        </GridBoard>
    )
}

const Dashboard = () => {
    return (
        <Container>
            <Content1 />
            <Content2 />
            <Content3 />
        </Container>
    )
};

const Container = styled.div`
    width: 100%;
    height: 100%;
    padding: 32px;
    display: grid;
    grid-template-columns: 2.8fr 1.2fr;
`

const Board = styled.div`
    background-color: ${colors.base};
    margin: 8px;
    border-radius: 10px;
`

const GridBoard = styled(Board)`
    display: grid;
    grid-template-columns: ${props => props.$gridCol || ""};
    grid-template-rows: ${props => props.$gridRow || ""};
    grid-column-start: ${props => props.$gridColStart || ""};
    grid-column-end: ${props => props.$gridColEnd || ""};
`

const SubBoard = styled.div`
    width: 100%;
    // background-color: green;
    // margin: 4px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
`

const KPILabel = styled.p`
    font-size: ${props => props.$fontSize || "0.8em"};
    font-weight: ${props => props.$fontWeight || 800};
    line-height: 1.5;
`

const InfoIcon = styled.img`
    width: 16px;
    margin: 0 4px;
`

const InfoModal = styled.span`
    width: 140px;
    padding: 8px;
    border-radius: 5px;
    background-color: ${colors.backDark};
    color: ${colors.fontGray};
    font-size: 12px;
    word-break: keep-all;
`

const HeadIcon = styled.div`
    width: 40px;
    height: 40px;
    margin-top: 8px;
    background: url("/img/dashboard/trending_up_FILL0_wght700_GRAD0_opsz48.svg");
`

export default Dashboard