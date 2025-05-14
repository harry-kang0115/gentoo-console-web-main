import { useState, useEffect } from 'react';
import usageStyle from '../../style/usage.module.css';
import Chart from 'react-apexcharts'
import { DropdownBasic } from '../Units/Dropdown';
import { fetchUsagePeriods, fetchUsageData } from '../../apis/api/usage/api';
import { UsagePerDayGraphOption, UsagePerDayGraph_CustomTooltip, graphColors, formatValue, formatStartEndDate } from '../../data/chartData';

const Usage = () => {
    const shopId = sessionStorage.getItem('sid');
    const userAccessLevel = sessionStorage.getItem('l');
    const planBillingType = sessionStorage.getItem('planBillingType');
    const planVisibility = sessionStorage.getItem('planVisibility');
    const [currentPlanName, setCurrentPlanName] = useState('');
    const [selectedPeriod, setSelectedPeriod] = useState(0);
    //const periodOptions = ['2024/12/08 - 2025/01/07', '2024/11/08 - 2024/12/07', '2024/11/01 - 2024/11/07', '2024/10/01 - 2024/10/31', '2024/09/01 - 204/09/30', '2024/08/01 - 2024/08/31']
    const [isLoading, setIsLoading] = useState(true);
    const [periodOptions, setPeriodOptions] = useState([]);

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
                setPeriodOptions(res.paymentRange.map((item) => {
                    return `${item.start.split('-').join('/')} - ${item.end.split('-').join('/')}`
                }))
                fetchUsageData(shopId, res.paymentRange[selectedPeriod].start, res.paymentRange[selectedPeriod].end)
                    .then((res) => {
                        console.log(res);
                    })
                    .catch((err) => {
                        console.log(err);
                    })
            })
            .catch((err) => {
                console.log(err);
            })
            .finally(() => {
                setIsLoading(false);
            })
    }, [])

    useEffect(() => {
        if (!isLoading && periodOptions.length > 0) {
            fetchUsageData(shopId, periodOptions[selectedPeriod].split(' - ')[0].split('/').join('-'), periodOptions[selectedPeriod].split(' - ')[1].split('/').join('-'))
                .then((res) => {
                    console.log(res);
            })
                .catch((err) => {
                    console.log(err);
                })
        }
    }, [selectedPeriod])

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
                            <p className='h3 fc-gray-800'>Pro</p>
                            <div className='spacing-8' />
                            <div className={usageStyle.Usage__TopInfo__Head__Label}>
                                <p className='h11 fc-gray-500'>연 결제</p>
                            </div>
                        </div>
                    </div>
                    <div style={{height: '29px'}}/>
                    <div className={usageStyle.Usage__TopInfo__Body}>
                        <p className='h7 fc-gray-600'>요금제 적용 기간 : {periodOptions[selectedPeriod]}</p>
                        <div className='spacing-4' />
                        <p className='h7 fc-gray-600'>{selectedPeriod !== 0 ? '다음 결제일 : -' : `다음 결제일 : 2026/01/02`}</p>
                    </div>
                </div>
                <div className='spacing-24' />
                <div className={usageStyle.Usage__TopInfo__Box}>
                    <div className={usageStyle.Usage__TopInfo__Head}>
                        <p className='h6 fc-gray-600'>선택 기간 총 사용량</p>
                        <div className='spacing-8' />
                        <div className={usageStyle.Usage__TopInfo__Head__Value}>
                            <p className='h3 fc-gray-800'>29,380건</p>
                            <div className='spacing-6' />
                            <p className='h3 fc-gray-500'>/</p>
                            <div className='spacing-6' />
                            <p className='h3 fc-gray-500'>30,000건</p>
                        </div>
                    </div>
                    <div className='spacing-20'/>
                    <div className={usageStyle.Usage__TopInfo__Body}>
                        <div style={{ width: '100%', height: '24px', borderRadius: '5px', background: '#efefef', position: 'relative'}}>
                            <div style={{ width: '90%', height: '24px', borderRadius: '5px', background: '#154CCA', position: 'absolute', left: '0', top: '0'}}/>
                        </div>
                        <div className='spacing-8' />
                        <p className='h7 fc-gray-500'>{selectedPeriod !== 0 
                            ? `${periodOptions[selectedPeriod].split(' - ')[0].split('-').join('/')} - ${periodOptions[selectedPeriod].split(' - ')[1].split('-').join('/')} 기간의 사용량입니다` 
                            : `사용량은 매월 2일에 초기화됩니다`}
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
                    <UsagePerDayChart />
                </div>
            </div>
            </>
        }
        </div>
    )
}

const UsagePerDayChart = () => {

    const series = [{
        data: [{
            x: '2025-01-01',
            y: 700
        }, {
            x: '2025-01-02',
            y: 880
        }, {
            x: '2025-01-03',
            y: 630
        }, {
            x: '2025-01-04',
            y: 676
        }, {
            x: '2025-01-05',
            y: 565
        }, {
            x: '2025-01-06',
            y: 724
        }, {
            x: '2025-01-07',
            y: 838
        }, {
            x: '2025-01-08',
            y: 970
        }, {
            x: '2025-01-09',
            y: 925
        }, {
            x: '2025-01-10',
            y: 800
        }, {
            x: '2025-01-11',
            y: 750
        }, {
            x: '2025-01-12',
            y: 700
        }, {
            x: '2025-01-13',
            y: 650
        }, {
            x: '2025-01-14',
            y: 690
        }, {
            x: '2025-01-15',
            y: 920
        }, {
            x: '2025-01-16',
            y: 880
        }],
        name: '일별 사용량 추이'
      }]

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

    const formattedStartDate = formatStartEndDate(series[0].data[0].x);
    const formattedEndDate = formatStartEndDate(series[0].data[series[0].data.length - 1].x);


    return (
        <div className={usageStyle.UPGChart__Wrapper}>
            <Chart 
                options={options} 
                series={series}
                type="bar" 
                height={350} 
                width={820} 
            />
            <div className={usageStyle.UPGChart__Date}>
                <p className='h13 fc-gray-600'>{formattedStartDate}</p>
                <p className='h13 fc-gray-600'>{formattedEndDate}</p>
            </div>
        </div>
    )
}

export default Usage;