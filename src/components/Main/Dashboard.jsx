import styled from 'styled-components';
import { colors } from '../../style/colorVar';
import {
    BarChart,
    XAxis,
    YAxis,
    Tooltip,
    Bar,
    ResponsiveContainer,
    ComposedChart,
    Line
} from 'recharts';

const Content1 = () => {
    const data = [
        {
            "date": "06-07",
            "uv": 4000,
        },
        {
            "date": "06-08",
            "uv": 3000,
        },
        {
            "date": "06-09",
            "uv": 2000,
        },
        {
            "date": "06-10",
            "uv": 2780,
        },
        {
            "date": "06-11",
            "uv": 1890,
        },
        {
            "date": "06-12",
            "uv": 2390,
        },
        {
            "date": "06-13",
            "uv": 3490,
        }
    ];

    return (
        <GridBoard
            gridCol="1fr 2fr"
            gridColStart="1"
            gridColEnd="4"
        >
            <SubBoard>
                <Headline>이번 주 사용자 수</Headline>
                <Headline
                    fontSize="38px"
                    fontWeight="900"
                >
                    138명
                </Headline>
                <HeadIcon></HeadIcon>
            </SubBoard>
            <SubBoard>
                <ChartWrap>
                    <ResponsiveContainer width="95%">
                        <BarChart
                            width={450}
                            height={200}
                            data={data}
                        >
                            <XAxis
                                dataKey="date"
                                interval={0}
                                fontSize={"10px"}
                                stroke='#555'
                                fontWeight={900}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                fontSize={"10px"}
                                stroke='#555'
                                fontWeight={900}
                            />
                            <Tooltip />
                            {/* <Legend /> */}
                            <Bar
                                dataKey="uv"
                                fill={colors.pointGreen}
                                radius={"10"}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartWrap>
            </SubBoard>
        </GridBoard>
    )
}

const Dashboard = () => {


    const composedData = [
        {
            name: '06-07',
            uv: 590,
            pv: 800,
            amt: 1400,
        },
        {
            name: '06-08',
            uv: 868,
            pv: 967,
            amt: 1506,
        },
        {
            name: '06-09',
            uv: 1397,
            pv: 1098,
            amt: 989,
        },
        {
            name: '06-10',
            uv: 1480,
            pv: 1200,
            amt: 1228,
        },
        {
            name: '06-11',
            uv: 1520,
            pv: 1108,
            amt: 1100,
        },
        {
            name: '06-12',
            uv: 1400,
            pv: 680,
            amt: 1700,
        },
    ];

    return (
        <Container>
            <Content1 />
            <GridBoard gridCol="1.2fr 1.8fr">
                <SubBoard>
                    <Headline>이번 주 클릭 전환율</Headline>
                    <Headline fontSize="24px" fontWeight="900">7.8%</Headline>
                    <br />
                    <Headline>이번 주 상품 추천수</Headline>
                    <Headline fontSize="24px" fontWeight="900">3213회</Headline>
                </SubBoard>
                <SubBoard>
                    <ChartWrap>
                        <ResponsiveContainer>
                            <ComposedChart
                                width={350}
                                height={400}
                                data={composedData}
                            >
                                <XAxis
                                    dataKey="name"
                                    stroke='#555'
                                    fontSize={"10px"}
                                    fontWeight={900}
                                />
                                <YAxis
                                    stroke='#555'
                                    axisLine={false}
                                    tickLine={false}
                                    fontSize={"10px"}
                                    fontWeight={900}
                                />
                                <Tooltip />
                                {/* <Legend /> */}
                                {/* <Area type="monotone" dataKey="amt" fill="#8884d8" stroke="#8884d8" /> */}
                                <Bar dataKey="pv" barSize={30} fill={colors.main} />
                                <Line type="monotone" dataKey="uv" stroke={colors.pointGreen} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </ChartWrap>
                </SubBoard>
            </GridBoard>
            <Board />
        </Container>
    )
};

const Container = styled.div`
    width: 80%;
    height: 100%;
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
    grid-template-columns: ${props => props.gridCol || ""};
    grid-column-start: ${props => props.gridColStart || ""};
    grid-column-end: ${props => props.gridColEnd || ""};
`

const SubBoard = styled.div`
    width: 100%;
    // background-color: green;
    margin: 4px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
`

const Headline = styled.p`
    font-size: ${props => props.fontSize || "18px"};
    font-weight: ${props => props.fontWeight || 800};
    line-height: 1.4;
    margin-bottom: 8px;
`

const HeadIcon = styled.div`
    width: 60px;
    height: 60px;
    background: url("/img/dashboard/trending_up_FILL0_wght700_GRAD0_opsz48.svg");
`

const ChartWrap = styled.div`
    width: 90%;
    height: 80%;
    padding-top: 16px;
    margin: 0 16px;
    border-radius: 10px;
    // background: ${colors.backLight};
    display: flex;
    align-items: center;
`

export default Dashboard