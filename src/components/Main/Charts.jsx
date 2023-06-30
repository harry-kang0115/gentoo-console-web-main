import { Bar, BarChart, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import styled from 'styled-components';
import { colors } from '../../style/colorVar';
import { prodData } from '../../data/dashboardData';

export const Chart1 = (props) => {
    const WAUList = props.WAUList;

    const WAUdata = [
        {
            "date": "3주 전",
            "WAU": WAUList?.WAUdata[0],
        },
        {
            "date": "2주 전",
            "WAU": WAUList?.WAUdata[1],
        },
        {
            "date": "1주 전",
            "WAU": WAUList?.WAUdata[2],
        },
        {
            "date": "이번주",
            "WAU": WAUList?.WAUdata[3],
        }
    ];

    return (
        <ChartWrap $padding="16px">
            <ResponsiveContainer width="95%">
                <BarChart
                    width={450}
                    height={200}
                    data={WAUdata}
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
                        dataKey="WAU"
                        fill={colors.pointGreen}
                        radius={"10"}
                    />
                </BarChart>
            </ResponsiveContainer>
        </ChartWrap>
    )
}

export const Chart2 = (props) => {
    const clickRateList = props.clickRateList;

    const clickRateData = [
        {
            name: '3주 전',
            "클릭전환율[%]": clickRateList?.clickRate[0],
            추천제공수: clickRateList?.recommendCount[0],
            amt: 1400,
        },
        {
            name: '2주 전',
            "클릭전환율[%]": clickRateList?.clickRate[1],
            추천제공수: clickRateList?.recommendCount[1],
            amt: 1506,
        },
        {
            name: '1주 전',
            "클릭전환율[%]": clickRateList?.clickRate[2],
            추천제공수: clickRateList?.recommendCount[2],
            amt: 989,
        },
        {
            name: '이번주',
            "클릭전환율[%]": clickRateList?.clickRate[3],
            추천제공수: clickRateList?.recommendCount[3],
            amt: 1228,
        },
    ];

    return (
        <ChartWrap $padding="16px">
            <ResponsiveContainer>
                <ComposedChart
                    width={350}
                    height={200}
                    data={clickRateData}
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
                    <Bar dataKey="추천제공수" barSize={30} fill={colors.main} />
                    <Line type="monotone" dataKey="클릭전환율[%]" stroke={colors.pointGreen} />
                </ComposedChart>
            </ResponsiveContainer>
        </ChartWrap>
    )
};

export const Chart3 = (props) => {
    let prodRateList = props.prodRateList;

    const prodRateData = {
        data: [
            { name: 'Group A', value: prodRateList?.impression },
            { name: 'Group B', value: (prodRateList?.total - prodRateList?.impression) },
        ],
    
        COLORS: ['#0088FE', '#eee'],
    
        RADIAN: Math.PI / 180,
        
    }

    const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.3;
        const x = cx + radius * Math.cos(-midAngle * prodRateData.RADIAN);
        const y = cy + radius * Math.sin(-midAngle * prodRateData.RADIAN);

        return (
            <text x={x} y={y} fill="#eee" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={"1rem"}>
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };

    return (
        <ResponsiveContainer width="100%" height="70%">
            <PieChart width={"100%"} height={"100%"}>
                <Pie
                    data={prodRateData.data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={"100%"}
                    fill="#8884d8"
                    dataKey="value"
                >
                    {prodRateData.data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={prodRateData.COLORS[index % prodRateData.COLORS.length]} />
                    ))}
                </Pie>
            </PieChart>
        </ResponsiveContainer>
    )
};

const ChartWrap = styled.div`
    width: 90%;
    height: 80%;
    padding-top: ${props => props.$padding || "0"};
    margin: 0 16px;
    border-radius: 10px;
    // background: ${colors.backLight};
    display: flex;
    flex-direction: ${props => props.$flexDirection || "row"};
    align-items: center;
    justify-content: center;
`