import styled from 'styled-components';
import { colors } from '../../style/colorVar';

const Dashboard = () => {
    return (
        <Container>
            <GridBoard gridCol="1.2fr 1.8fr">
                <SubBoard>
                    <Headline>이번 주 456회의<br />상품 추천을 통한<br />1,234,567원의<br />매출 상승이 기대돼요!</Headline>
                    <HeadIcon></HeadIcon>
                </SubBoard>
                <SubBoard></SubBoard>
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
    justify-contents: center;
`

const Headline = styled.p`
    font-size: 18px;
    font-weight: 800;
    line-height: 1.4;
    margin-top: 40%;
    margin-bottom: 8px;
`

const HeadIcon = styled.div`
    width: 60px;
    height: 60px;
    background: url("/img/dashboard/trending_up_FILL0_wght700_GRAD0_opsz48.svg");
`

export default Dashboard