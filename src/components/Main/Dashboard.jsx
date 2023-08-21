import styled from 'styled-components';
import { colorSet, colors } from '../../style/colorVar';
import { getClickRate, getProdRate, getWAU } from '../../apis/api/kpis';
import { getClickRateList, getProdRateList, getWAUList } from '../../apis/services/kpis';
import { useEffect, useState } from 'react';
import { Chart1, Chart2, Chart3, ClickRateChart, FunnelChart } from './Charts';
import TopNav from './TopNav';
import { ChartBox, ChartTitle, Container, FlexContainer, GridContainer, Spacer, TextDeco, TextWrap } from '../../style/Units';
import { getFormattedDate } from '../../apis/api/utils';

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
    }, []);

    // console.log('WAU list: ', WAUList);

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
                        onMouseOver={() => { setInfo([true, false]) }}
                        onMouseOut={() => setInfo([false, false])}
                    />
                    {info[0] ? <InfoModal>한 주간 아씨오 채팅을 이용한 사용자의 수를 나타냅니다.</InfoModal> : null}
                </KPILabel>
                <KPILabel
                    $fontSize="1.5rem"
                    $fontWeight="800"
                >
                    {WAUList?.WAUdata[3]}명
                </KPILabel>
                <br />
                <KPILabel>
                    이번 주 재방문자 수
                    <InfoIcon
                        src={`${process.env.PUBLIC_URL}/img/dashboard/info_FILL0_wght400_GRAD0_opsz48.svg`}
                        onMouseOver={() => { setInfo([false, true]) }}
                        onMouseOut={() => setInfo([false, false])}
                    />
                    {info[1] ? <InfoModal>이번주 아씨오 채팅 사용자 중 이전 사용 경험이 있는 사용자 수를 나타냅니다.</InfoModal> : null}
                </KPILabel>
                <KPILabel
                    $fontSize="1.5rem"
                    $fontWeight="800"
                >
                    {WAUList?.revisit}명
                </KPILabel>
                <HeadIcon></HeadIcon>
            </SubBoard>
            <SubBoard>
                <Chart1 WAUList={WAUList} />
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
    }, []);

    // console.log('clickRate list: ', clickRateList);

    return (
        <GridBoard $gridCol="1.2fr 1.8fr">
            <SubBoard>
                <KPILabel>
                    이번 주 클릭 전환율
                    <InfoIcon
                        src={`${process.env.PUBLIC_URL}/img/dashboard/info_FILL0_wght400_GRAD0_opsz48.svg`}
                        onMouseOver={() => { setInfo([true, false]) }}
                        onMouseOut={() => setInfo([false, false])}
                    />
                    {info[0] ? <InfoModal>채팅에서 제공한 추천 중 사용자가 클릭한 비율을 나타냅니다.</InfoModal> : null}
                </KPILabel>
                <KPILabel
                    $fontSize="1.5rem"
                    $fontWeight="800"
                >
                    {clickRateList.clickRate[3]}%
                </KPILabel>
                <br />
                <KPILabel>
                    이번 주 추천 제공수
                    <InfoIcon
                        src={`${process.env.PUBLIC_URL}/img/dashboard/info_FILL0_wght400_GRAD0_opsz48.svg`}
                        onMouseOver={() => { setInfo([false, true]) }}
                        onMouseOut={() => setInfo([false, false])}
                    />
                    {info[1] ? <InfoModal>채팅을 통해 사용자에게 제공된 추천 횟수를 나타냅니다.</InfoModal> : null}
                </KPILabel>
                <KPILabel
                    $fontSize="1.5rem"
                    $fontWeight="800"
                >
                    {clickRateList.recommendCount[3]}회
                </KPILabel>
            </SubBoard>
            <SubBoard>
                <Chart2 clickRateList={clickRateList} />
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
    }, []);

    // console.log('prodRate list: ', prodRateList);

    return (
        <GridBoard $gridRow="1.1fr 2.9fr">
            <SubBoard>
                <KPILabel>
                    이번 주 노출된 상품
                    <InfoIcon
                        src={`${process.env.PUBLIC_URL}/img/dashboard/info_FILL0_wght400_GRAD0_opsz48.svg`}
                        onMouseOver={() => { setInfo([true]) }}
                        onMouseOut={() => setInfo([false])}
                    />
                    {info[0] ? <InfoModal $width="110px">전체 상품 갯수 중 아씨오 추천을 통해 노출된 상품 갯수를 나타냅니다.</InfoModal> : null}
                </KPILabel>
                <KPILabel
                    $fontSize="1.5rem"
                    $fontWeight="800"
                >{prodRateList?.impression}개</KPILabel>
            </SubBoard>
            <SubBoard>
                <Chart3 prodRateList={prodRateList} />
            </SubBoard>
        </GridBoard>
    )
}

const Dashboard = () => {
    // For chart1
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
    }, []);

    let [selectedDate, setSelectedDate] = useState(getFormattedDate());



    return (
        <Container>
            <TopNav page={"Dashboard"} setSelectedDate={setSelectedDate}/>
            <ChartBox>
                <GridContainer
                    $gridCol="1fr 2fr"
                >
                    <InfoPannel>
                        <Content>
                            <p>주간 클릭 전환율</p>
                            <h1 style={{ color: colorSet.main }}>00.00 <span>%</span></h1>
                        </Content>
                        <Content>
                            <p>주간 사용자 수</p>
                            <h1>000 <span>명</span></h1>
                        </Content>
                    </InfoPannel>
                    <div>
                        <Container $height="324px">
                            <FunnelChart />
                        </Container>
                        <FunnelTable>
                            <tbody>
                                <tr>
                                    <td>전체 대화 수</td>
                                    <td>유효 대화 수</td>
                                    <td>상품 클릭 수</td>
                                </tr>
                                <tr>
                                    <td>0000 회</td>
                                    <td>0000 회</td>
                                    <td>0000 회</td>
                                </tr>
                            </tbody>
                        </FunnelTable>
                    </div>
                </GridContainer>
            </ChartBox>
            <Spacer size={16} />
            <ChartBox>
                <ChartTitle $margin="0" $padding="8px 0 16px 40px">주간 사용자 수 및 클릭 전환율(%)</ChartTitle>
                <Container $height="247px">
                    <ClickRateChart WAUList={WAUList} selectedDate={selectedDate} />
                </Container>
            </ChartBox>
            <Spacer size={16} />
            <FlexContainer $justifyContent="flex-start" $gap="14px"> 
                {
                    [0,0,0,0,0].map((x, i) => {
                        return (
                            <KPICard key={i}>
                                <FlexContainer $height="34px" $flexDir="column" $alignItems="start">
                                    <TextDeco $margin="4px 0 4px 16px">title</TextDeco>
                                    <hr style={{ width: "100%", margin: 0 }} />
                                </FlexContainer>
                                <FlexContainer $height="96px" $flexDir="column">
                                    <TextDeco $fontSize="36px" $fontWeight="600">00 %</TextDeco>
                                </FlexContainer>
                            </KPICard>
                        )
                    })
                }
            </FlexContainer>
        </Container>
    )
};

const KPICard = styled.div`
    width: 310px;
    height: 132px;
    background: ${colorSet.prim50};
    border-radius: 5px;
    box-shadow: 3px 3px 10px rgba(0, 0, 0, 0.25);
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

const InfoPannel = styled.div`
    width: 100%;
    padding: 48px 40px;
`

const Content = styled.div`
    width: 100%;
    margin-bottom: 48px;

    h1 {
        font-size: 40px;
        font-weight: 900;

        span {
            font-size: 24px;
        }
    }
`

const FunnelTable = styled.table`
    width: calc(100% - 100px);
    height: 80px;
    margin-left: 80px;
    margin-right: 20px;
    text-align: center;
    font-size: 16px;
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
    font-size: ${props => props.$fontSize || "0.8rem"};
    font-weight: ${props => props.$fontWeight || 800};
    line-height: 1.5;
`

const InfoIcon = styled.img`
    width: 16px;
    margin: 0 4px;
`

const InfoModal = styled.span`
    position: absolute;
    width: ${props => props.$width || "140px"};
    padding: 8px;
    border-radius: 5px;
    background-color: ${colors.backDark};
    color: ${colors.fontGray};
    font-size: 12px;
    word-break: keep-all;
    z-index: 10;
`

const HeadIcon = styled.div`
    width: 40px;
    height: 40px;
    margin-top: 8px;
    background: url("/img/dashboard/trending_up_FILL0_wght700_GRAD0_opsz48.svg");
`

export default Dashboard