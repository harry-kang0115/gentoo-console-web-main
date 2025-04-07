import usageStyle from '../../style/usage.module.css';
import Chart from 'react-apexcharts'

const Usage = () => {
    return (
        <div className={usageStyle.Usage__Container}>
            <div className={usageStyle.Usage__PeriodSetting}>
                <p className='h9 fc-gray-600'>기간 설정</p>
                <div className='spacing-8' />
            </div>
            <div className='spacing-24' />
            <div className={usageStyle.Usage__TopInfo}>
                <div className={usageStyle.Usage__TopInfo__Box}>
                    <div className={usageStyle.Usage__TopInfo__Head}>
                        <p className='h6 fc-gray-600'>내 요금제</p>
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
                        <p className='h7 fc-gray-600'>요금제 적용 기간 : 2025/01/01 - 2026/01/01</p>
                        <div className='spacing-4' />
                        <p className='h7 fc-gray-600'>다음 결제일 : 2026/01/02</p>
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
                        <p className='h7 fc-gray-500'>사용량은 매월 2일에 초기화됩니다</p>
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
        </div>
    )
}

const UsagePerDayChart = () => {

    const options = {
        chart: {
          type: 'bar'
        },
        plotOptions: {
          bar: {
            horizontal: false
          }
        },
      }
    const series = [{
        data: [{
          x: 'category A',
          y: 10
        }, {
          x: 'category B',
          y: 18
        }, {
          x: 'category C',
          y: 13
        }]
      }]

    return (
        <Chart 
            options={options} 
            series={series}
            type="bar" 
            height={350} 
            width={820} 
        />
    )
}

export default Usage;