import styled from 'styled-components';
import { colors } from '../../style/colorVar';
import { BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from 'recharts';

const Dashboard = () => {
    const data = [
        {
          "name": "Page A",
          "uv": 4000,
          "pv": 2400
        },
        {
          "name": "Page B",
          "uv": 3000,
          "pv": 1398
        },
        {
          "name": "Page C",
          "uv": 2000,
          "pv": 9800
        },
        {
          "name": "Page D",
          "uv": 2780,
          "pv": 3908
        },
        {
          "name": "Page E",
          "uv": 1890,
          "pv": 4800
        },
        {
          "name": "Page F",
          "uv": 2390,
          "pv": 3800
        },
        {
          "name": "Page G",
          "uv": 3490,
          "pv": 4300
        }
    ];      

    return (
        <Container>
            <GridBoard gridCol="1.2fr 1.8fr">
                <SubBoard>
                    <Headline>이번 주 456회의<br />상품 추천을 통한<br />1,234,567원의<br />매출 상승이 기대돼요!</Headline>
                    <HeadIcon></HeadIcon>
                </SubBoard>
                <SubBoard>
                    <BarChart width={400} height={250} data={data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="pv" fill="#8884d8" />
                        <Bar dataKey="uv" fill="#82ca9d" />
                    </BarChart>
                </SubBoard>
            </GridBoard>
            <Board />
            <Board />
            <Board />
        </Container>
    )
};

const Container = styled.div`
    width: 80%;
    height: 100%;
    display: grid;
    grid-template-columns: 2.1fr 0.9fr;

`

const Board = styled.div`
    background-color: ${colors.base};
    margin: 8px;
    border-radius: 10px;
`

const GridBoard = styled(Board)`
    display: grid;
    grid-template-columns: ${props => props.gridCol || ""};
`

const SubBoard = styled.div`
    // background-color: green;
    margin: 4px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
`

const Headline = styled.p`
    font-size: 18px;
    font-weight: 800;
    line-height: 1.4;
    margin-bottom: 8px;
`

const HeadIcon = styled.div`
    width: 60px;
    height: 60px;
    background: url("/img/dashboard/trending_up_FILL0_wght700_GRAD0_opsz48.svg");
`

export default Dashboard