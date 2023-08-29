import styled from 'styled-components';
import { colorSet } from '../../style/colorVar';
import { getInsight, getWAU } from '../../apis/api/kpis';
import { getInsightList, getWAUList } from '../../apis/services/kpis';
import { useEffect, useState } from 'react';
import { UserScatterChart } from '../Main/Charts';
import { ChartBox, Container, FadeChartBox, FlexContainer, Spacer, fadeIn } from '../../style/Units';
import { getFormattedDate } from '../../apis/api/utils';
import TopNav from '../Main/TopNav';
import { tableData } from '../../data/insightData';

const Insight = () => {
    let [selectedDate, setSelectedDate] = useState(getFormattedDate());

    // table item click event
    let [selectedTableIdx, setSelectedTableIdx] = useState(-1);

    const handleTableClick = (e) => {
        setSelectedTableIdx(e.target.dataset.id);
        console.log(e.target.dataset.id);
    }

    // hover
    let [topHover, setTopHover] = useState(false);
    let [scatterDataVislble, setScatterDataVisible] = useState(false);

    const handleTopMouseOver = () => {
        setTopHover(true);
    }

    const handleTopMouseOut = () => {
        setTopHover(false);
    }

    const handleScatterData = () => {
        setScatterDataVisible(true);
    }

    // characteristics dummy data
    let [selectedTableData, setSelectedTableData] = useState(-1);
    let [insightList, setInsightList] = useState({});

    useEffect(() => {
        const insightCall = (selectedDate) => {
            getInsight(selectedDate)
                .then(getInsightList)
                .then((res) => setInsightList(res))
        }
        insightCall(selectedDate);
        console.log('insight list: ', insightList);
    }, [selectedDate]);

    const userNums = insightList.userNums;
    console.log('userNums: ', userNums);

    return (
        <Container>
            <TopNav page={"Insight"} setSelectedDate={setSelectedDate} />
            <ChartBox>
                <Container $padding="0 12px">
                    <FlexContainer $alignItems="center" $justifyContent="flex-start" >
                        <span style={{ width: "20px", height: "20px", background: colorSet.prim200, borderRadius: "5px", marginRight: "4px" }}></span>
                        <p style={{ marginRight: "8px" }}>추천 목적형 사용자</p>
                        <span style={{ width: "20px", height: "20px", background: colorSet.prim50, borderRadius: "5px", marginRight: "4px" }}></span>
                        <p style={{ marginRight: "8px" }}>정보 탐색형 사용자</p>
                        <span style={{ width: "20px", height: "20px", background: colorSet.scnd300, borderRadius: "5px", marginRight: "4px" }}></span>
                        <p style={{ marginRight: "8px" }}>잠재 사용자</p>
                    </FlexContainer>
                    {
                            topHover ?
                                <div style={{ position: "relative", width: parseInt(userNums?.recommend) + parseInt(userNums?.information) + "%", top: 0, left: 0, margin: "8px 0" }}>
                                    <div
                                        style={{ width: "100%", height: "80px", position: "absolute", top: 0, left: 0, background: "rgba(0, 0, 0, 0.5)", borderRadius: "10px 0 0 10px", fontSize: "32px", color: colorSet.scnd50 }}
                                        onMouseOut={handleTopMouseOut}
                                        onClick={handleScatterData}
                                    >
                                        <FlexContainer $height="100%">유효 사용자 특성 분석</FlexContainer>
                                    </div>
                                </div> :
                                null
                        }
                    <FlexContainer $margin="8px 0" $justifyContent="flex-start" $maxWidth="100%" $flexWrap="nowrap">
                        
                        {
                            userNums?.totalUserNums === 0 ?
                                <span
                                    style={{ width: '100%', height: "80px", borderRadius: "10px", background: colorSet.scnd300, fontSize: "32px", color: colorSet.scnd50 }}
                                >
                                    <FlexContainer $height="100%" >N/A Data</FlexContainer>
                                </span> :
                                <>
                                    <span
                                        style={{ width: userNums?.recommend + '%', height: "80px", minWidth: "32px", borderRadius: "10px 0 0 10px", background: colorSet.prim300, fontSize: "32px", color: colorSet.scnd50 }}
                                        onMouseOver={handleTopMouseOver}
                                    >
                                        <FlexContainer $height="100%" >{userNums?.recommend}%</FlexContainer>
                                    </span>
                                    <span
                                        style={{ width: userNums?.information + '%', minWidth: "32px", height: "80px", borderRadius: "0", background: colorSet.prim50, fontSize: "32px", color: colorSet.scnd50 }}
                                        onMouseOver={handleTopMouseOver}
                                    >
                                        <FlexContainer $height="100%" >{userNums?.information}%</FlexContainer>
                                    </span>
                                    <span style={{ width: userNums?.potential + '%', minWidth: "32px", height: "80px", borderRadius: "0 10px 10px 0", background: colorSet.scnd300, fontSize: "32px", color: colorSet.scnd50 }}>
                                        <FlexContainer $height="100%" >{userNums?.potential}%</FlexContainer>
                                    </span>
                                </>
                        }
                    </FlexContainer>
                </Container>
            </ChartBox>
            <Spacer size={16} />
            <ChartBox>
                <UserScatterChart scatterDataVislble={scatterDataVislble} setSelectedTableData={setSelectedTableData} />
            </ChartBox>
            <Spacer size={16} />
            {
                selectedTableData < 0 ?
                    null :
                    <FadeChartBox>
                        <FlexContainer $alignItems="flex-start" $justifyContent="space-between">
                            <STable>
                                <thead>
                                    <tr>
                                        <th>영역</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <STd $background={colorSet.prim50}>{tableData[selectedTableData]?.category}</STd>
                                    </tr>
                                </tbody>
                            </STable>
                            <STable>
                                <thead>
                                    <tr>
                                        <th>Top 엔티티</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {
                                        tableData[selectedTableData]?.entity.map((data, i) =>
                                            <tr key={i}>
                                                <STd $background={+selectedTableIdx === i ? colorSet.prim50 : ''} data-id={i} onClick={(e) => { handleTableClick(e) }}>{data.item}</STd>
                                            </tr>
                                        )
                                    }
                                </tbody>
                            </STable>
                            <STable>
                                <thead>
                                    <tr>
                                        <th colSpan={2}>Top 키워드</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {
                                        Object.entries(tableData[selectedTableData]?.entity[selectedTableIdx]?.value || { '': '' })?.map(([key, val]) =>
                                            <tr className='keywords' key={key}>
                                                <td>{key}</td>
                                                <td>{val}</td>
                                            </tr>
                                        )
                                    }
                                </tbody>
                            </STable>
                        </FlexContainer>
                    </FadeChartBox>
            }
        </Container>
    )
};

const STable = styled.table`
    width: 33%;
    border-collapse: collapse;
    border: 1px solid ${colorSet.scnd500};

    th {
        background: ${colorSet.scnd300}
    }

    th, td {
        text-align: left;
        padding: 4px 16px;
    }

    .keywords {
        opacity: 0;
        animation: ${fadeIn} 0.5s ease-in-out forwards;
    }
`

const STd = styled.td`
    background: ${props => props.$background || ''};
`

export default Insight