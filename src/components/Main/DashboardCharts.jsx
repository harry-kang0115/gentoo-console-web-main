import Chart from 'react-apexcharts'
import ApexCharts from 'apexcharts';
import React, { useRef, useState, useEffect } from 'react'
import CustomTooltip from '../Units/CustomTooltip';
import { DBBarGraphLOption, DBLineGraphLOption, DBLineGraphSOption } from '../../data/chartOptions';
import dbChartsStyle from '../../style/dashboardCharts.module.css';
import '../../style/apexcharts.css'
import { getFormattedNumberValue, getFormattedNumberWithSuffix } from '../../apis/api/utils';

const createDBLineSmallOptions = ({ colors, tooltip }) => ({
    ...DBLineGraphSOption,
    colors,
    tooltip,
})

export const SalesChart = (props) => {
    const { isLoading, noData, data, startDate, endDate } = props;
    const [graphValue, setGraphValue] = useState(null);
    const formattedStartDate = formatStartEndDate(startDate);
    const formattedEndDate = formatStartEndDate(endDate);

    const series = [{...data?.series, name: '결제액'}];

    const salesChartOptions = createDBLineSmallOptions({
        colors: ['#0025E4'],
        tooltip: {
            enabled: true,
            custom: function({series, seriesIndex, dataPointIndex, w}) {
                const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;
                const formattedMoney = formatMoney(w, seriesIndex, dataPointIndex);

                return DBLineGraphS_CustomTooltip(w, seriesIndex, formattedDate, formattedMoney, '#103B9C');
              },
        },
        chart: {
            id: 'sales-chart'
        }
    });

    useEffect(() => {
        setGraphValue((_) => {
            const newVal = data?.textData.value;
            const formattedNewVal = getFormattedNumberValue(newVal);
            return formattedNewVal;
        });
    }, [data])

    return (
        <div className={dbChartsStyle.DBLineGraphS__Container}>
            <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
                <div className={dbChartsStyle.DBLineGraphS__Category}>
                    <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>결제액</p>
                    <div className='spacing-4' />
                    <CustomTooltip tipText={"젠투 추천 72시간 내, 결제취소 미포함"} />
                </div>
                <div className='spacing-8' />
                {
                    isLoading ? (
                        <img src='/img/units/loading-ani-S.gif' width={105} height={30}/>
                    ) : (
                        <p className='h3 fc-gray-800'>{data?.textData.unit}{graphValue}</p>
                    )
                }
            </div>
            <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
                {
                    isLoading ? (
                        <div style={{ width: '100%', height: '182px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                            <img src='/img/units/loading-ani-L.gif' width={261} height={121} style={{ objectFit: 'cover' }}/>
                        </div>
                    ) : (
                        <>
                            <Chart options={salesChartOptions} series={series} type="area" height='140px' width='295px' />
                            <div className='spacing-16'/>
                            <hr className={dbChartsStyle.DBLineGraphS__XAxis}/>
                            <div className='spacing-8'/>
                            <div className={dbChartsStyle.DBLineGraphS__Dates}>
                                <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedStartDate}</p>
                                <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedEndDate}</p>
                            </div>
                        </>
                    )
                }
            </div>
        </div>
    );
}

export const UsersChart = (props) => {
    const { isLoading, data, startDate, endDate } = props;
    const [noData, setNoData] = useState();
    const [graphValue, setGraphValue] = useState(null);
    const formattedStartDate = formatStartEndDate(startDate);
    const formattedEndDate = formatStartEndDate(endDate);

    const series = [{...data?.series, name: '구매자 수'}];

    const usersChartOptions = createDBLineSmallOptions({
        colors: ['#6225C6'],
        tooltip: {
            enabled: true,
            custom: function({series, seriesIndex, dataPointIndex, w}) {
                const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;
                const formattedValue = formatValue(w, seriesIndex, dataPointIndex);

                return DBLineGraphS_CustomTooltip(w, seriesIndex, formattedDate, formattedValue, '#6225C6');
              }
        }
    });

    useEffect(() => {
        setGraphValue((_) => {
            const newVal = data?.textData.value;
            const formattedNewVal = getFormattedNumberValue(newVal);
            return formattedNewVal;
        });
    }, [data])

    return (
        <div className={dbChartsStyle.DBLineGraphS__Container}>
            <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
                <div className={dbChartsStyle.DBLineGraphS__Category}>
                    <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>구매자 수</p>
                    <div className='spacing-4'/>
                    <CustomTooltip tipText={"젠투 추천 72시간 내, 유저 토큰 기준"} />
                </div>
                <div className='spacing-8' />
                {
                    isLoading ? (
                        <img src='/img/units/loading-ani-S.gif' width={105} height={30}/>
                    ) : (
                        <p className='h3 fc-gray-800'>{graphValue}</p>
                    )
                }
            </div>
            <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
                {
                    isLoading ? (
                        <div style={{ width: '100%', height: '182px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                            <img src='/img/units/loading-ani-L.gif' width={261} height={121} style={{ objectFit: 'cover' }}/>
                        </div>
                    ) : (
                        <>
                            <Chart options={usersChartOptions} series={series} type="area" height='140px' />
                            <div className='spacing-16'/>
                            <hr className={dbChartsStyle.DBLineGraphS__XAxis}/>
                            <div className='spacing-8'/>
                            <div className={dbChartsStyle.DBLineGraphS__Dates}>
                                <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedStartDate}</p>
                                <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedEndDate}</p>
                            </div>
                        </>
                    )
                }
            </div>
        </div>
    );
}

export const ConversionRateChart = (props) => {
    const { isLoading, data, startDate, endDate } = props;
    const [noData, setNoData] = useState();
    const [graphValue, setGraphValue] = useState(null);
    const formattedStartDate = formatStartEndDate(startDate);
    const formattedEndDate = formatStartEndDate(endDate);

    // dummy data
    const _series = [{ name: '노출 대비 구매 전환율',
        data: [
        { x: '05/06/2024', y: 154 }, 
        { x: '05/08/2024', y: 110 },
        { x: '05/10/2024', y: 140 },
        { x: '05/12/2024', y: 134 },
        { x: '05/14/2024', y: 149 },
        { x: '05/16/2024', y: 138 },
    ] }];

    const series = [{...data?.series, name: '노출 대비 구매 전환율'}];

    const conversionRateChartOptions = createDBLineSmallOptions({
        colors: ['#49ADE5'],
        tooltip: {
            enabled: true,
            custom: function({series, seriesIndex, dataPointIndex, w}) {
                const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;

                return DBLineGraphS_CustomTooltip(w, seriesIndex, formattedDate, w.config.series[seriesIndex].data[dataPointIndex].y, '#49ADE5');
              }
        }
    });

    useEffect(() => {
        setGraphValue((_) => {
            const newVal = data?.textData.value;
            const formattedNewVal = getFormattedNumberValue(newVal);
            return formattedNewVal;
        });
    }, [data])

    return (
        <div className={dbChartsStyle.DBLineGraphS__Container}>
            <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
                <div className={dbChartsStyle.DBLineGraphS__Category}>
                    <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>노출 대비 구매 전환율</p>
                    <div className='spacing-4'/>
                    <CustomTooltip tipText={"젠투 버튼 노출 횟수 대비 구매 건수"} />
                </div>
                <div className='spacing-8' />
                {
                    isLoading ? (
                        <img src='/img/units/loading-ani-S.gif' width={105} height={30}/>
                    ) : (
                        <p className='h3 fc-gray-800'>{data?.textData.unit}{graphValue}</p>
                    )
                }
            </div>
            <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
                {
                    isLoading ? (
                        <div style={{ width: '100%', height: '182px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                            <img src='/img/units/loading-ani-L.gif' width={261} height={121} style={{ objectFit: 'cover' }}/>
                        </div>
                    ) : (
                        <>
                            <Chart options={conversionRateChartOptions} series={series} type="area" height='140px' />
                            <div className='spacing-16'/>
                            <hr className={dbChartsStyle.DBLineGraphS__XAxis}/>
                            <div className='spacing-8'/>
                            <div className={dbChartsStyle.DBLineGraphS__Dates}>
                                <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedStartDate}</p>
                                <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedEndDate}</p>
                            </div>
                        </>
                    )
                }
            </div>
        </div>
    );
}


export const ConversationChart = (props) => {
    const { isLoading, data, startDate, endDate } = props;
    const [noData, setNoData] = useState();
    const [graphValue, setGraphValue] = useState(null);
    const formattedStartDate = formatStartEndDate(startDate);
    const formattedEndDate = formatStartEndDate(endDate);

    const series = [{...data?.series, name: '대화쌍 수'}];

    const conversationChartOptions = createDBLineSmallOptions({
        colors: ['#103B9C'],
        tooltip: {
            enabled: true,
            custom: function({series, seriesIndex, dataPointIndex, w}) {
                const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;
                const formattedValue = formatValue(w, seriesIndex, dataPointIndex);

                return DBLineGraphS_CustomTooltip(w, seriesIndex, formattedDate, formattedValue, '#103B9C');
              },
        }
    });

    useEffect(() => {
        setGraphValue((_) => {
            const newVal = data?.textData.value;
            const formattedNewVal = getFormattedNumberValue(newVal);
            return formattedNewVal;
        });
    }, [data])

    return (
            <div className={dbChartsStyle.DBLineGraphS__Container}>
                <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
                    <div className={dbChartsStyle.DBLineGraphS__Category}>
                        <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>대화쌍 수</p>
                        <div className='spacing-4'/>
                        <CustomTooltip tipText={"젠투와 대화를 주고받은 총 횟수"} />
                    </div>
                    <div className='spacing-8' />
                    {
                        isLoading ? (
                            <img src='/img/units/loading-ani-S.gif' width={105} height={30}/>
                        ) : (
                            <p className='h3 fc-gray-800'>{graphValue}</p>
                        )
                    }
                </div>
                <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
                    {
                        isLoading ? (
                            <div style={{ width: '100%', height: '182px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                                <img src='/img/units/loading-ani-L.gif' width={261} height={121} style={{ objectFit: 'cover' }}/>
                            </div>
                        ) : (
                            <>
                                <Chart options={conversationChartOptions} series={series} type="area" height='140px' />
                                <div className='spacing-16'/>
                                <hr className={dbChartsStyle.DBLineGraphS__XAxis}/>
                                <div className='spacing-8'/>
                                <div className={dbChartsStyle.DBLineGraphS__Dates}>
                                    <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedStartDate}</p>
                                    <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedEndDate}</p>
                                </div>
                            </>
                        )
                    }
                </div>
            </div>
    );
}

export const ARPPUChart = (props) => {
    const { isLoading, data, startDate, endDate } = props;
    const [noData, setNoData] = useState();
    const [graphValue, setGraphValue] = useState(null);
    const formattedStartDate = formatStartEndDate(startDate);
    const formattedEndDate = formatStartEndDate(endDate);

    const series = [{...data?.series, name: 'ARPPU'}];

    const ARPPUChartOptions = createDBLineSmallOptions({
        colors: ['#1C89A1'],
        tooltip: {
            enabled: true,
            custom: function({series, seriesIndex, dataPointIndex, w}) {
                const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;
                const formattedMoney = formatMoney(w, seriesIndex, dataPointIndex);

                return DBLineGraphS_CustomTooltip(w, seriesIndex, formattedDate, formattedMoney, '#1C89A1');
              },
        }
    });

    useEffect(() => {
        setGraphValue((_) => {
            const newVal = data?.textData.value;
            const formattedNewVal = getFormattedNumberValue(newVal);
            return formattedNewVal;
        });
    }, [data])

    return (
        <div className={dbChartsStyle.DBLineGraphS__Container}>
            <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
                <div className={dbChartsStyle.DBLineGraphS__Category}>
                    <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>ARPPU</p>
                    <div className='spacing-4'/>
                    <CustomTooltip tipText={"결제 고객 당 평균 객단가"} />
                </div>
                <div className='spacing-8' />
                {
                    isLoading ? (
                        <img src='/img/units/loading-ani-S.gif' width={105} height={30}/>
                    ) : (
                        <p className='h3 fc-gray-800'>{data?.textData.unit}{graphValue}</p>
                    )
                }
            </div>
            <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
                {
                    isLoading ? (
                        <div style={{ width: '100%', height: '182px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                            <img src='/img/units/loading-ani-L.gif' width={261} height={121} style={{ objectFit: 'cover' }}/>
                        </div>
                    ) : (
                        <>
                            <Chart options={ARPPUChartOptions} series={series} type="area" height='140px' />
                            <div className='spacing-16'/>
                            <hr className={dbChartsStyle.DBLineGraphS__XAxis}/>
                            <div className='spacing-8'/>
                            <div className={dbChartsStyle.DBLineGraphS__Dates}>
                                <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedStartDate}</p>
                                <p className='h9 fc-gray-400' style={{ cursor: 'default'}}>{formattedEndDate}</p>
                            </div>
                        </>
                    )
                }
            </div>
        </div>
    );
}

export const CartNPurchaseChart = (props) => {
    const { isLoading, data, startDate, endDate } = props;
    const [noData, setNoData] = useState();
    const formattedStartDate = formatStartEndDate(startDate);
    const formattedEndDate = formatStartEndDate(endDate);

    const series = data?.multiSeries;

    const options = {
        ...DBLineGraphLOption,
        tooltip: {
            enabled: true,
            shared: true,
            custom: function({series, seriesIndex, dataPointIndex, w}) {
                const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;

                const rawValueCart = w.config.series[0].data[dataPointIndex].y; 
                const formattedValueCart = !rawValueCart ? null : getFormattedNumberValue(rawValueCart);

                const rawValuePurchase = w.config.series[1].data[dataPointIndex].y; 
                const formattedValuePurchase = !rawValuePurchase ? null : getFormattedNumberValue(rawValuePurchase);

                return DBLineGraphL_CustomTooltip(w, seriesIndex, formattedDate, [formattedValueCart, formattedValuePurchase], ['#BBC8E5', '#154CCA']);
              },
        },
    };

    return (
            <div className={dbChartsStyle.DBLineGraphL__Container}>
                {
                    isLoading ? (
                        <div style={{ width: '100%', height: '335px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                            <img src='/img/units/loading-ani-L.gif' width={572} height={322} style={{ objectFit: 'cover' }}/>
                        </div>
                    ) : (
                        <>
                            <Chart options={options} series={series} type="line" height={320}/>
                            <p className={`${dbChartsStyle.DBLineGraphL__Date__left} h9 fc-gray-600`}>{formattedStartDate}</p>
                            <p className={`${dbChartsStyle.DBLineGraphL__Date__right} h9 fc-gray-600`}>{formattedEndDate}</p>
                        </>
                    )
                }
            </div>
    );
}

export const FunnelChart = (props) => {
    const { isLoading, data } = props;
    const [noData, setNoData] = useState();

    const series = [{...data?.series, name: '상품 탐색 퍼널'}];

    const options = {
        ...DBBarGraphLOption,
        tooltip: {
            enabled: true,
            custom: function({series, seriesIndex, dataPointIndex, w}) {
                const rawValue = w.config.series[seriesIndex].data[dataPointIndex].y; 
                const formattedValue = getFormattedNumberWithSuffix(rawValue)

                return DBBarGraphL_CustomTooltip(w, seriesIndex, dataPointIndex, formattedValue, '#154CCA');
              },
        },
    };

    return (
            <div className={dbChartsStyle.DBBarGraphL__Container}>
                {
                    isLoading ? (
                        <div style={{ width: '100%', height: '495px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                            <img src='/img/units/loading-ani-L.gif' width={839} height={472} style={{ objectFit: 'cover' }}/>
                        </div>
                    ) : (
                        <Chart options={options} series={series} type="bar" height={480} />
                    )
                }
            </div>
    );
}

const formatStartEndDate = (dateStr) => {
    const date = new Date(dateStr);
    const formattedDate = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });

    return formattedDate;
}

const formatMoney = (w, seriesIndex, dataPointIndex) => {
    const moneyValue = w.config.series[seriesIndex].data[dataPointIndex].y; 
    const formattedMoney = new Intl.NumberFormat('ko-KR', {
        style: 'currency',
        currency: 'KRW',
        minimumFractionDigits: 0 
    }).format(moneyValue);
    return formattedMoney;
}

const formatValue = (w, seriesIndex, dataPointIndex) => {
    const rawValue = w.config.series[seriesIndex].data[dataPointIndex].y; 
    const formattedValue = new Intl.NumberFormat('en-US').format(rawValue);
    return formattedValue;
}

const DBLineGraphS_CustomTooltip = (w, seriesIndex, formattedX, formattedY, color) => {
    return (
        '<div class="custom-tooltip" style="display: flex; flex-direction: column; width: fit-content; padding: 8px 12px; background: #FFF; gap: 8px; ">' +
            '<p style="font-size: 12px; color: #666666; font-weight: 400;">' + formattedX + '</p>' +
            '<div class="custom-tooltip-body" style="display: flex; align-items: center; gap: 12px; align-self: stretch;">' +
                '<div class="custom-tooltip-label" style="display: flex; align-items: center; gap: 4px; width: fit-content; justify-content: flex-start;">' + 
                    '<div style="width: 14px; height: 14px; border-radius: 4px; background:' + color + ';"></div>' +
                    '<p style="font-size: 12px; color: #666666; font-weight: 600">' + w.config.series[seriesIndex].name + '</p>' +
                '</div>' +
                '<p style="font-size: 12px; color: #222222; font-weight: 600">' + formattedY + '</p>' +
            '</div>' +
        '</div>'
    );
}

const DBLineGraphL_CustomTooltip = (w, seriesIndex, formattedX, formattedYs, colors) => {
    return (
        '<div class="custom-tooltip" style="display: flex; flex-direction: column; width: fit-content; padding: 8px 12px; background: #FFF; gap: 8px; ">' +
            '<p style="font-size: 12px; color: #666666; font-weight: 400;">' + formattedX + '</p>' +
            '<div class="custom-tooltip-body" style="display: flex; align-items: center; gap: 12px; align-self: stretch;">' +
                '<div class="custom-tooltip-label" style="display: flex; align-items: center; gap: 4px; width: fit-content; justify-content: flex-start;">' + 
                    '<div style="width: 14px; height: 14px; border-radius: 4px; background:' + colors[0] + ';"></div>' +
                    '<p style="font-size: 12px; color: #666666; font-weight: 600">총 장바구니 담기 건수</p>' +
                '</div>' +
                '<p style="font-size: 12px; color: #222222; font-weight: 600">' + formattedYs[0] + '</p>' +
            '</div>' +
            '<div class="custom-tooltip-body" style="display: flex; align-items: center; gap: 12px; align-self: stretch;">' +
                '<div class="custom-tooltip-label" style="display: flex; align-items: center; gap: 4px; width: fit-content; justify-content: flex-start;">' + 
                    '<div style="width: 14px; height: 14px; border-radius: 4px; background: ' + colors[1] + ';"></div>' +
                    '<p style="font-size: 12px; color: #666666; font-weight: 600">총 구매 건수</p>' +
                '</div>' +
                '<p style="font-size: 12px; color: #222222; font-weight: 600">' + formattedYs[1] + '</p>' +
            '</div>' +
        '</div>'
    );
}

const DBBarGraphL_CustomTooltip = (w, seriesIndex, dataPointIndex, formattedY, color) => {
    return (
        '<div class="custom-tooltip" style="display: flex; flex-direction: column; width: fit-content; padding: 8px 12px; background: #FFF; gap: 8px; ">' +
            '<div class="custom-tooltip-body" style="display: flex; align-items: center; gap: 12px; align-self: stretch;">' +
                '<div class="custom-tooltip-label" style="display: flex; align-items: center; gap: 4px; width: fit-content; justify-content: flex-start;">' + 
                    '<div style="width: 14px; height: 14px; border-radius: 4px; background: ' + color + ';"></div>' +
                    '<p style="font-size: 12px; color: #666666; font-weight: 600">' + w.globals.labels[dataPointIndex] + '</p>' +
                '</div>' +
                '<p style="font-size: 12px; color: #222222; font-weight: 600">' + formattedY + '</p>' +
            '</div>' +
        '</div>'
    );
}