import { useState, useEffect } from 'react';
import usageStyle from '../../style/usage.module.css';
import Chart from 'react-apexcharts'
import { DropdownBasic } from '../Units/Dropdown';
import { fetchUsagePeriods, fetchUsageData } from '../../apis/api/usage/api';
import { UsagePerDayGraphOption, UsagePerDayGraph_CustomTooltip, graphColors, formatValue, formatStartEndDate } from '../../data/chartData';
import { ConsoleFooterSpacer, ConsoleFooter } from '../Units/ConsoleFooter';

const Usage = () => {
    const shopId = sessionStorage.getItem('sid');
    const userAccessLevel = sessionStorage.getItem('l');
    const planBillingType = sessionStorage.getItem('planBillingType');
    const planVisibility = JSON.parse(sessionStorage.getItem('planVisibility'));
    const [currentPlanName, setCurrentPlanName] = useState('');
    const [selectedPeriod, setSelectedPeriod] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [periodOptions, setPeriodOptions] = useState([]);         // format: '2024/12/08 - 2025/01/07'
    const [nextPaymentDate, setNextPaymentDate] = useState('');
    const [selectedUsageData, setSelectedUsageData] = useState();   // object

    useEffect(() => {
        if (Number(userAccessLevel) === 3) {
            setCurrentPlanName('Expert');
        } else if (Number(userAccessLevel) === 2) {
            setCurrentPlanName('Advanced');
        } else if (Number(userAccessLevel) === 1) {
            if (planVisibility && planVisibility.PRO_LITE) {
                setCurrentPlanName('Pro Lite');
            } else {
                setCurrentPlanName('Pro');
            }
        } else {
            setCurrentPlanName('무료');
        }

        fetchUsagePeriods(shopId)
            .then((res) => {
                if (res.paymentRange.length > 0) {
                    setPeriodOptions(res.paymentRange.map((item) => {
                        return `${item.start.split('-').join('/')} - ${item.end.split('-').join('/')}`
                    }))
                    setNextPaymentDate(res.paymentRange[selectedPeriod].nextPaymentDate.split('-').join('/'))
                    fetchUsageData(shopId, res.paymentRange[selectedPeriod].start, res.paymentRange[selectedPeriod].end)
                        .then((res) => {
                            setSelectedUsageData(res);
                        })
                        .catch((err) => {
                            console.log(err);
                        })
                } else {
                    // 결제 기록이 없음
                    const currentDate = new Date();
                    const oneMonthBeforeDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, currentDate.getDate());
                    setPeriodOptions([`${oneMonthBeforeDate.getFullYear()}/${oneMonthBeforeDate.getMonth() + 1}/${oneMonthBeforeDate.getDate()} - ${currentDate.getFullYear()}/${currentDate.getMonth() + 1}/${currentDate.getDate()}`]);
                    setSelectedUsageData({
                        subscriptionType: 'FREE',
                        subscriptionPeriod: '',
                        maxUsage: 0,
                        rangeUsage: 0,
                        dailyData: [{
                            date: `${oneMonthBeforeDate.getFullYear()}-${oneMonthBeforeDate.getMonth() + 1}-${oneMonthBeforeDate.getDate()}`,
                            count: 0
                        }, {
                            date: `${currentDate.getFullYear()}-${currentDate.getMonth() + 1}-${currentDate.getDate()}`,
                            count: 0
                        }]
                    });
                    setIsLoading(false);
                }
            })
            .catch((err) => {
                console.log(err);
            })
    }, [])

    useEffect(() => {
        if (!isLoading && periodOptions.length > 0) {
            fetchUsageData(shopId, periodOptions[selectedPeriod].split(' - ')[0].split('/').join('-'), periodOptions[selectedPeriod].split(' - ')[1].split('/').join('-'))
                .then((res) => {
                    setSelectedUsageData(res);
            })
                .catch((err) => {
                    console.log(err);
                })
        }
    }, [selectedPeriod])

    useEffect(() => {
        if (selectedUsageData) {
            setIsLoading(false);
        }
    }, [selectedUsageData])

    return (
        <div className={usageStyle.Usage__Container}>
        {
            !isLoading &&
            <>
            <div className={usageStyle.Usage__Settings}>
                <div className={usageStyle.Usage__PeriodSetting}>
                    <p className='h9 fc-gray-600'>기간 설정</p>
                    <div className='spacing-8' />
                    <DropdownBasic 
                        options={periodOptions}
                        selectedOption={selectedPeriod}
                        setSelectedOption={setSelectedPeriod}
                    />
                </div>
                <div className='spacing-24'/>
                <div className={usageStyle.Usage__CurrentPlan}>
                    <p className='h7 fc-gray-600'>구독중인 요금제</p>
                    <div className='spacing-20'/>
                    <div className={usageStyle.Usage__CurrentPlan__Info}>
                        <p className='h6 fc-gray-800'>{currentPlanName}</p>
                        <div className='spacing-4' />
                        {currentPlanName !== '무료' && 
                            <div className={usageStyle.Usage__CurrentPlan__Label}>
                                <p className='h12 fc-gray-600'>{planBillingType === 'MONTHLY' ? '월 결제' : '연 결제'}</p>
                            </div>
                        }
                    </div>
                </div>
            </div>
            <div className='spacing-24' />
            <div className={usageStyle.Usage__TopInfo}>
                <div className={usageStyle.Usage__TopInfo__Box}>
                    <div className={usageStyle.Usage__TopInfo__Head}>
                        <p className='h6 fc-gray-600'>선택 기간 요금제 정보</p>
                        <div className='spacing-8' />
                        <div className={usageStyle.Usage__TopInfo__Head__PlanName}>
                            <p className='h3 fc-gray-800'>{
                                selectedUsageData?.subscriptionType === 'FREE' ? '무료' :
                                (selectedUsageData?.subscriptionType.includes('_') 
                                ? selectedUsageData?.subscriptionType.split('_').map((item) => {
                                    return item[0].toUpperCase() + item.slice(1).toLowerCase();
                                }).join(' ')
                                : selectedUsageData?.subscriptionType[0].toUpperCase() + selectedUsageData?.subscriptionType.slice(1).toLowerCase())
                            }</p>
                            <div className='spacing-8' />
                            {
                                selectedUsageData?.subscriptionType !== 'FREE' &&
                                <div className={usageStyle.Usage__TopInfo__Head__Label}>
                                    <p className='h11 fc-gray-500'>{selectedUsageData?.subscriptionPeriod === 'MONTHLY' ? '월 결제' : '연 결제'}</p>
                                </div>
                            }
                        </div>
                    </div>
                    <div style={{height: '29px'}}/>
                    <div className={usageStyle.Usage__TopInfo__Body}>
                        <p className='h7 fc-gray-600'>요금제 적용 기간 : {selectedUsageData?.subscriptionType === 'FREE' ? '-' : periodOptions[selectedPeriod]}</p>
                        <div className='spacing-4' />
                        <p className='h7 fc-gray-600'>{((selectedPeriod !== 0) || (selectedUsageData?.subscriptionType === 'FREE')) ? '다음 결제일 : -' : `다음 결제일 : ${nextPaymentDate}`}</p>
                    </div>
                </div>
                <div className='spacing-24' />
                <div className={usageStyle.Usage__TopInfo__Box}>
                    <div className={usageStyle.Usage__TopInfo__Head}>
                        <p className='h6 fc-gray-600'>선택 기간 총 사용량</p>
                        <div className='spacing-8' />
                        <div className={usageStyle.Usage__TopInfo__Head__Value}>
                            <p className={`h3 ${(selectedUsageData?.maxUsage && (selectedUsageData?.rangeUsage > selectedUsageData?.maxUsage)) ? 'fc-warning' : 'fc-gray-800'}`}>
                                {selectedUsageData?.subscriptionType === 'FREE' ? '0건' : `${selectedUsageData?.rangeUsage}건`}
                            </p>
                            <div className='spacing-6' />
                            <p className='h3 fc-gray-500'>/</p>
                            <div className='spacing-6' />
                            <p className='h3 fc-gray-500'>{selectedUsageData?.subscriptionType === 'FREE' ? '0건' : `${selectedUsageData?.maxUsage}건`}</p>
                        </div>
                    </div>
                    <div className='spacing-20'/>
                    <div className={usageStyle.Usage__TopInfo__Body}>
                        <div className={usageStyle.Usage__TopInfo__UsageBarGraph__bg}>
                            <div 
                                className={usageStyle.Usage__TopInfo__UsageBarGraph__bar} 
                                style={{
                                    '--bar-percentage': selectedUsageData?.subscriptionType === 'FREE' 
                                        ? '0%' 
                                        : (!selectedUsageData?.maxUsage 
                                            ? '0%' 
                                            : (selectedUsageData?.rangeUsage > selectedUsageData?.maxUsage 
                                            ? '100%'
                                            : `${selectedUsageData?.rangeUsage / selectedUsageData?.maxUsage * 100}%`)),
                                    background: (selectedUsageData?.maxUsage && (selectedUsageData?.rangeUsage > selectedUsageData?.maxUsage)
                                        ? '#ff5555'
                                        : '#154CCA')
                                    }}
                            />
                        </div>
                        <div className='spacing-8' />
                        <p className='h7 fc-gray-500'>{
                            selectedUsageData?.subscriptionType === 'FREE' ? '사용량은 매월 -일에 초기화됩니다' :
                            selectedPeriod !== 0 
                            ? `${periodOptions[selectedPeriod].split(' - ')[0].split('-').join('/')} - ${periodOptions[selectedPeriod].split(' - ')[1].split('-').join('/')} 기간의 사용량입니다` 
                            : `사용량은 매월 ${nextPaymentDate.split('/')[2]}일에 초기화됩니다`}
                        </p>
                    </div>
                </div>
            </div>
            <div className='spacing-24' />
            <div className={usageStyle.Usage__PerDay}>
                <div className={usageStyle.Usage__PerDay__Head}>
                    <p className='h4 fc-gray-600'>일별 사용량 추이</p>
                </div>
                <div className={usageStyle.Usage__PerDay__Body}>
                    <UsagePerDayChart data={selectedUsageData?.dailyData.map((item) => {
                        return {
                            x: item.date,
                            y: item.count
                        }
                    })}/>
                </div>
            </div>
            </>
        }
        <ConsoleFooterSpacer />
        <ConsoleFooter />
        </div>
    )
}

const UsagePerDayChart = (props) => {

    const { data } = props;
    const [series, setSeries] = useState([{name: '일별 사용량 추이', data: []}]);
    const [seriesStatus, setSeriesStatus] = useState(false);
    const [formattedStartDate, setFormattedStartDate] = useState('');
    const [formattedEndDate, setFormattedEndDate] = useState('');

    useEffect(() => {
        if (data) {
            setSeries((prev) => {
                return [
                    {
                        ...prev,
                        data: data,
                        name: '일별 사용량 추이'
                    }
                ]
            });
            setFormattedStartDate(formatStartEndDate(data[0].x));
            setFormattedEndDate(formatStartEndDate(data[data.length - 1].x));
            if (!seriesStatus) {
                setSeriesStatus(true);
            }
        }
    }, [data])

    const options = {
        ...UsagePerDayGraphOption,
        tooltip: {
            enabled: true,
            custom: function({series, seriesIndex, dataPointIndex, w}) {
                const formattedDate = formatStartEndDate(w.config.series[seriesIndex].data[dataPointIndex].x);
                const formattedValue = formatValue(w, seriesIndex, dataPointIndex);
                
                return UsagePerDayGraph_CustomTooltip(w, seriesIndex, formattedDate, formattedValue, graphColors.primary_900, '건', 'suffix');
            },
        },
    }

    return (
        <div className={usageStyle.UPGChart__Wrapper}>
            {seriesStatus &&
            <>
            <Chart 
                options={options} 
                series={series}
                type="bar" 
                height={365} 
                width={820} 
            />
            <div className={usageStyle.UPGChart__Date}>
                <p className='h13 fc-gray-600'>{formattedStartDate}</p>
                <p className='h13 fc-gray-600'>{formattedEndDate}</p>
                </div>
            </>
            }
        </div>
    )
}

export default Usage;