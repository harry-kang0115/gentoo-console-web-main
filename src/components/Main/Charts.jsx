import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, LabelList, Legend, Line, Pie, PieChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts';
import styled from 'styled-components';
import { colorSet, colors } from '../../style/colorVar';
import { getFormattedDate } from '../../apis/api/utils';
import { useState } from 'react';

export const Chart1 = (props) => {
    const WAUList = props.WAUList;

    const WAUdata = [
        {
            "date": "11주 전",
            "WAU": WAUList?.WAUdata[0],
        },
        {
            "date": "10주 전",
            "WAU": WAUList?.WAUdata[1],
        },
        {
            "date": "9주 전",
            "WAU": WAUList?.WAUdata[2],
        },
        {
            "date": "8주 전",
            "WAU": WAUList?.WAUdata[3],
        },
        {
            "date": "7주 전",
            "WAU": WAUList?.WAUdata[0],
        },
        {
            "date": "6주 전",
            "WAU": WAUList?.WAUdata[1],
        },
        {
            "date": "5주 전",
            "WAU": WAUList?.WAUdata[2],
        },
        {
            "date": "4주 전",
            "WAU": WAUList?.WAUdata[3],
        },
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
        <ChartWrap $width="auto" $height="246px">
            <ResponsiveContainer width="99.9%">
                <BarChart
                    width="100%"
                    height={246}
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
                        width={20}
                        axisLine={true}
                        tickLine={false}
                        fontSize={"10px"}
                        stroke='#555'
                        fontWeight={900}
                    />
                    <Tooltip />
                    {/* <Legend /> */}
                    <Bar
                        dataKey="WAU"
                        fill={colorSet.prim300}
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
        <ChartWrap $width="auto" $padding="16px">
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

export const FunnelChart = (props) => {
    const data = [
        {
            name: '전체 대화 수',
            ref: 0,
            cur: 4500,
        },
        {
            name: '유효 대화 수',
            ref: 1000,
            cur: 3500,
        },
        {
            name: '상품 클릭 수',
            ref: 1500,
            cur: 2000,
        },
    ];

    const cvRate = [
        {
            name: '유효 대화 수',
            value: (((4500 - 3500) / 4500) * 100).toFixed(2),
        },
        {
            name: '상품 클릭 수',
            value: (((3500 - 2000) / 3500) * 100).toFixed(2),
        }
    ]

    const getIntroOfPage = (name, payload) => {
        console.log('payload, ', payload);
        if (name === '전체 대화 수') {
            return;
        }
        if (name === '유효 대화 수') {
            return `유효 대화 전환율: ${cvRate[0].value}%`;
        }
        if (name === '상품 클릭 수') {
            return `유효 대화 전환율: ${cvRate[1].value}%`;
        }
        return '';
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <TooltipContainer className="custom-tooltip">
                    <p className="label">{`${label} : ${payload[0].value}`}</p>
                    <p className="intro">{getIntroOfPage(label, payload)}</p>
                    {/* <p className="desc">Anything you want can be displayed here.</p> */}
                </TooltipContainer>
            );
        }


        return null;

    };

    return (
        <ResponsiveContainer width="99%" height="99%">
            <BarChart
                width={500}
                height={324}
                data={data}
                margin={{
                    top: 20,
                    right: 20,
                    left: 20,
                    bottom: 0,
                }}
            >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" hide={true} />
                <YAxis axisLine={{ strokeWidth: 0.2 }} fontSize={14} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="cur" stackId="a" fill={colorSet.prim700} />
                <Bar dataKey="ref" stackId="a" fill={colorSet.prim50} />
            </BarChart>
        </ResponsiveContainer>
    )
}

export const ClickRateChart = (props) => {
    const WAUList = props.WAUList;
    let selectedDate = props.selectedDate;

    const today = new Date();
    const lastWeek = new Date(today);

    lastWeek.setDate(today.getDate() - 7);

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // 월은 0부터 시작하므로 1을 더해줌
    const day = String(today.getDate()).padStart(2, '0');

    // const formattedDate = `${month}-${day}`;

    const maxWeek = 12;
    let dateArr = new Array();
    let copy = new Date(selectedDate);

    for (var i = 0; i < maxWeek; i++) {
        if (copy.getDay() !== 1) {
            copy.setDate(copy.getDate() - copy.getDay() + 1);
        }
        dateArr[i] = getFormattedDate(copy, 'semi');
        copy.setDate(copy.getDate() - 7);
    }
    console.log(dateArr);

    const data = [
        {
            name: dateArr[11],
            WAU: WAUList?.WAUdata[0],
            click_rate: 8,
        },
        {
            name: dateArr[10],
            WAU: WAUList?.WAUdata[1],
            click_rate: 9,
        },
        {
            name: dateArr[9],
            WAU: WAUList?.WAUdata[0],
            click_rate: 1,
        },
        {
            name: dateArr[8],
            WAU: WAUList?.WAUdata[1],
            click_rate: 1,
        },
        {
            name: dateArr[7],
            WAU: WAUList?.WAUdata[2],
            click_rate: 1,
        },
        {
            name: dateArr[6],
            WAU: WAUList?.WAUdata[3],
            click_rate: 6,
        },
        {
            name: dateArr[5],
            WAU: WAUList?.WAUdata[0],
            click_rate: 8,
        },
        {
            name: dateArr[4],
            WAU: WAUList?.WAUdata[1],
            click_rate: 9,
        },
        {
            name: dateArr[3],
            WAU: WAUList?.WAUdata[0],
            click_rate: 1,
        },
        {
            name: dateArr[2],
            WAU: WAUList?.WAUdata[1],
            click_rate: 1,
        },
        {
            name: dateArr[1],
            WAU: WAUList?.WAUdata[2],
            click_rate: 1,
        },
        {
            name: dateArr[0],
            WAU: WAUList?.WAUdata[3],
            click_rate: 6,
        },
    ];


    return (
        <ResponsiveContainer width="99%" height="99%">
            <ComposedChart
                width={500}
                height={400}
                data={data}
            >
                <CartesianGrid stroke="#f5f5f5" vertical={false} />
                <XAxis dataKey="name" fontSize={14} />
                <YAxis fontSize={14} />
                <Tooltip />
                <Legend iconSize={14} wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }} />
                <Bar name='사용자 수' dataKey="WAU" barSize={40} fill={colorSet.prim500} />
                <Line name='클릭 전환율(%)' type="monotone" dataKey="click_rate" stroke={colorSet.main} strokeWidth={3} />
            </ComposedChart>
        </ResponsiveContainer>
    )
}

export const UserScatterChart = (props) => {
    const scatterDataVislble = props.scatterDataVislble;
    const setSelectedTableData = props.setSelectedTableData;
    const zero = [
        {}
    ]
    const data =
        [
            { x: -60, y: 1, z: 200 },
            { x: -90, y: 20, z: 300 },
            { x: 30, y: 10, z: 10 },
            { x: 80, y: 11, z: 1 },
            { x: -90, y: 12, z: 1 },
            { x: -90, y: 2, z: 1 },
            { x: 50, y: 12, z: 10 },
            { x: 70, y: 3, z: 1 },
            { x: 70, y: 3, z: 10 },
            { x: 40, y: 5, z: 10 },
            { x: -40, y: 15, z: 1 },
            { x: 50, y: 4, z: 1 },
            { x: 10, y: 8, z: 1 },
            { x: -10, y: 18, z: 10 }
        ];
    
    // anchor dots for fixed chart size
    const anchorData = [
        {x: 100, y: 20},
        {x: 100, y: 0},
        {x: -100, y: 20},
        {x: -100, y: 0},
    ]

    // the position of 4 corners at chart
    const calcCorners = data.reduce((acc, curr) => {
        return {
            xMax: Math.max(acc.xMax, curr.x),
            yMax: Math.max(acc.yMax, curr.y),
            xmin: Math.min(acc.xmin, curr.x),
            ymin: Math.min(acc.ymin, curr.y),
        }
    }, {xMax: -Infinity, yMax: -Infinity, xmin: Infinity, ymin: Infinity})

    const COLORS = [colorSet.prim300, colorSet.prim50];

    // chart hover event
    let [selectedArea, setSelectedArea] = useState(-1);
    const handleChartMouseOver = (e) => {
        if (!scatterDataVislble) return;
        setSelectedArea(e.target.id);
    }

    const handleChartMouseOut = () => {
        setSelectedArea(-1);
    }

    const handleChartClick = (e) => {
        if (!scatterDataVislble) return;
        const selected = e.target.id;

        switch(selected) {
            case 'scatterArea1':
                setSelectedTableData(0);
                break;
            case 'scatterArea2':
                setSelectedTableData(1);
                break;
            case 'scatterArea3':
                setSelectedTableData(2);
                break;
            case 'scatterArea4':
                setSelectedTableData(3);
                break;
            default:
                break;
        }
    }

    return (
        <ResponsiveContainer width="100%" height={550}>
            <ScatterChart
                width={600}
                height={calcCorners.yMax + Math.abs(calcCorners.ymin)}
                margin={{
                    top: 20,
                    right: 20,
                    bottom: 20,
                    left: 20
                }}
            >
                {/* <CartesianGrid vertical={false} strokeOpacity={0.3}/> */}
                <XAxis type="number" dataKey="x" name="구체성" unit="" hide={true}/>
                <YAxis type="number" dataKey="y" name="발화 수" unit="회" hide={true} />
                <ZAxis range={[200, 201]} />
                {/* <Tooltip cursor={{ strokeDasharray: "3 3" }} /> */}
                <Scatter name="character" data={(!scatterDataVislble ? zero : data)} fill="#8884d8" isAnimationActive={true}>
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Scatter>
                <Scatter name="anchor" data={anchorData} shape={null} />
                <ReferenceLine y={4} stroke={colorSet.scnd300} strokeWidth={1} label={{ value: "구체성", position: "insideTopRight" }} />
                <ReferenceLine x={0} stroke={colorSet.scnd300} strokeWidth={1} label={{ value: "발화 수", position: "insideTopLeft" }} />
                <ReferenceArea
                    id='scatterArea1'
                    x1={0}
                    x2={100}
                    y1={4}
                    y2={20}
                    ifOverflow='hidden'
                    fill={colorSet.scnd900}
                    fillOpacity={selectedArea === 'scatterArea1' ? 0.5 : 0}
                    onMouseOver={(e) => {handleChartMouseOver(e)}}
                    onMouseOut={handleChartMouseOut}
                    onClick={(e) => {handleChartClick(e)}}
                    label={selectedArea === 'scatterArea1' ? { value: "대화 키워드 분석", fill: 'white', fontSize: "32px", position: 'insideTopRight' } : {}}
                />
                <ReferenceArea
                    id='scatterArea2'
                    x1={0}
                    x2={-100}
                    y1={4}
                    y2={20}
                    ifOverflow='hidden'
                    fill={colorSet.scnd900}
                    fillOpacity={selectedArea === 'scatterArea2' ? 0.5 : 0}
                    onMouseOver={(e) => {handleChartMouseOver(e)}}
                    onMouseOut={handleChartMouseOut}
                    onClick={(e) => {handleChartClick(e)}}
                    label={selectedArea === 'scatterArea2' ? { value: "대화 키워드 분석", fill: 'white', fontSize: "32px", position: 'insideTopRight' } : {}}
                />
                <ReferenceArea
                    id='scatterArea3'
                    x1={0}
                    x2={-100}
                    y1={4}
                    y2={0}
                    ifOverflow='hidden'
                    fill={colorSet.scnd900}
                    fillOpacity={selectedArea === 'scatterArea3' ? 0.5 : 0}
                    onMouseOver={(e) => {handleChartMouseOver(e)}}
                    onMouseOut={handleChartMouseOut}
                    onClick={(e) => {handleChartClick(e)}}
                    label={selectedArea === 'scatterArea3' ? { value: "대화 키워드 분석", fill: 'white', fontSize: "32px", position: 'insideTopRight' } : {}}
                />
                <ReferenceArea
                    id='scatterArea4'
                    x1={0}
                    x2={100}
                    y1={4}
                    y2={0}
                    ifOverflow='hidden'
                    fill={colorSet.scnd900}
                    fillOpacity={selectedArea === 'scatterArea4' ? 0.5 : 0}
                    onMouseOver={(e) => {handleChartMouseOver(e)}}
                    onMouseOut={handleChartMouseOut}
                    onClick={(e) => {handleChartClick(e)}}
                    label={selectedArea === 'scatterArea4' ? { value: "대화 키워드 분석", fill: 'white', fontSize: "32px", position: 'insideTopRight' } : {}}
                />
            </ScatterChart>
        </ResponsiveContainer>
    )
}

const ChartWrap = styled.div`
    width: ${props => props.$width || "100%"};
    height: ${props => props.$height || "100%"};
    padding-top: ${props => props.$padding || "0"};
    margin: 0;
    border-radius: 10px;
    // background: ${colors.backLight};
    display: flex;
    flex-direction: ${props => props.$flexDirection || "row"};
    align-items: center;
    justify-content: center;
`

const TooltipContainer = styled.div`
    background: rgba(0, 0, 0, 0.3);
    color: #fff;
    padding: 4px;
    border-radius: 5px;
`