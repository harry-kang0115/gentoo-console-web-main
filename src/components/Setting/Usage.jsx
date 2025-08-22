import { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { fetchUsageData, fetchUsagePeriods } from '../../apis/api/usage/api';
import {
  UsagePerDayGraphOption,
  UsagePerDayGraph_CustomTooltip,
  formatStartEndDate,
  formatValue,
  graphColors,
} from '../../data/chartData';
import usageStyle from '../../style/usage.module.css';
import { DropdownBasic } from '../Units/Dropdown';
import { useTranslation } from 'react-i18next';
import { getFormattedDate } from '../../apis/api/utils';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import Toast from '../Units/Toast';
import { feCustomErrorCode } from '../../data/errorCode';

const Usage = () => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  const shopId = sessionStorage.getItem('sid');
  const userAccessLevel = sessionStorage.getItem('l');
  const planBillingType = sessionStorage.getItem('planBillingType');
  const currentPlanType = sessionStorage.getItem('planType');
  const [currentPlanName, setCurrentPlanName] = useState(currentPlanType);
  const [selectedPeriod, setSelectedPeriod] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [periodOptions, setPeriodOptions] = useState([{
    label: '',
    subscriptionLogId: null,
  }]);
  const [selectedSubscriptionLogId, setSelectedSubscriptionLogId] = useState(null);
  const [nextPaymentDate, setNextPaymentDate] = useState('');
  const [selectedUsageData, setSelectedUsageData] = useState(); // object
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');

  useEffect(() => {
    trackPageView?.('usage');
  }, [trackPageView]);

  useEffect(() => {
    // if (Number(userAccessLevel) === 3) {
    //   setCurrentPlanName('Expert');
    // } else if (Number(userAccessLevel) === 2) {
    //   setCurrentPlanName('Advanced');
    // } else if (Number(userAccessLevel) === 1) {
    //   setCurrentPlanName(currentPlanType);
    // } else {
    //   setCurrentPlanName('Free');
    // }

    fetchUsagePeriods(shopId, 'DESC')
      .then((res) => {
        if (res.paymentRange.length > 0) {
          const paymentHistorys = res.paymentRange.map((item) => ({
            label: `${item.start.split('T')[0].split('-').join('/')} - ${item.end.split('T')[0].split('-').join('/')}`,
            subscriptionLogId: item.subscriptionId,
          }));

          setPeriodOptions(paymentHistorys);
          const lastPaymentHistory = paymentHistorys[0];
          setSelectedSubscriptionLogId(lastPaymentHistory.subscriptionLogId);
          setNextPaymentDate(getFormattedDate(new Date(res.nextPaymentDate), 'full'));
          fetchUsageData(shopId, lastPaymentHistory.subscriptionLogId)
            .then((res) => {
              setSelectedUsageData(res);
            })
            .catch((err) => {
              console.log(err);
            });
        } else {
          // 결제 기록이 없음 (무료)
          const currentDate = new Date();
          const oneMonthBeforeDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - 1,
            currentDate.getDate(),
          );
          setPeriodOptions([
            {
              label: `${oneMonthBeforeDate.getFullYear()}/${oneMonthBeforeDate.getMonth() + 1}/${oneMonthBeforeDate.getDate()} - ${currentDate.getFullYear()}/${currentDate.getMonth() + 1}/${currentDate.getDate()}`,
              subscriptionLogId: null,
            },
          ]);
          setSelectedSubscriptionLogId(null);
          setSelectedUsageData({
            subscriptionType: 'FREE',
            subscriptionPeriod: '',
            maxUsage: 0,
            rangeUsage: 0,
            dailyData: [
              {
                date: `${oneMonthBeforeDate.getFullYear()}-${oneMonthBeforeDate.getMonth() + 1}-${oneMonthBeforeDate.getDate()}`,
                count: 0,
              },
              {
                date: `${currentDate.getFullYear()}-${currentDate.getMonth() + 1}-${currentDate.getDate()}`,
                count: 0,
              },
            ],
          });
          setIsLoading(false);
        }
      })
      .catch((error) => {
        handleSetErrorToastMessage(feCustomErrorCode.usagePeriodError.code);
        setIsErrorToastVisible(true);
      });
  }, []);

  useEffect(() => {
    if (!isLoading && periodOptions.length > 0 && selectedSubscriptionLogId) {
      fetchUsageData(shopId, selectedSubscriptionLogId)
        .then((res) => {
          setSelectedUsageData(res);
        })
        .catch((error) => {
          handleSetErrorToastMessage(feCustomErrorCode.usageDataError.code);
          setIsErrorToastVisible(true);
        });
    }
  }, [selectedSubscriptionLogId]);

  useEffect(() => {
    if (selectedUsageData) {
      setIsLoading(false);
    }
  }, [selectedUsageData]);

  const handleSetErrorToastMessage = (errorCode) => {
    if (!errorCode) {
      setErrorToastMessage('general.toast.fallbackError');
      return;
    }

    switch (errorCode) {
      case feCustomErrorCode.usagePeriodError.code:
        setErrorToastMessage(t(feCustomErrorCode.usagePeriodError.message));
        break;
      case feCustomErrorCode.usageDataError.code:
        setErrorToastMessage(t(feCustomErrorCode.usageDataError.message));
        break;
      default:
        setErrorToastMessage('general.toast.fallbackError');
        break;
    }
  }

  return (
    <div className={usageStyle.Usage__Container}>
      {
        isErrorToastVisible && (
          <Toast
            status={'warning'}
            message={errorToastMessage}
            isLinkable={false}
            isVisible={isErrorToastVisible}
            setIsVisible={setIsErrorToastVisible}
          />
        )
      }
      {!isLoading && (
        <>
          <div className={usageStyle.Usage__Settings}>
            <div className={usageStyle.Usage__PeriodSetting}>
              <p className='h9 fc-gray-600'>{t('settings.usage.dateRange')}</p>
              <div className='spacing-8' />
              <DropdownBasic
                options={periodOptions.map((opt) => opt.label)}
                selectedOption={periodOptions.findIndex((opt) => opt.subscriptionLogId === selectedSubscriptionLogId)}
                setSelectedOption={(idx) => setSelectedSubscriptionLogId(periodOptions[idx].subscriptionLogId)}
              />
            </div>
            <div className='spacing-24' />
            <div className={usageStyle.Usage__CurrentPlan}>
              <p className='h7 fc-gray-600'>{t('settings.usage.currentPlan')}</p>
              <div className='spacing-20' />
              <div className={usageStyle.Usage__CurrentPlan__Info}>
                <p className='h6 fc-gray-800'>{currentPlanName}</p>
                <div className='spacing-4' />
                {currentPlanName !== 'Free' && (
                  <div className={usageStyle.Usage__CurrentPlan__Label}>
                    <p className='h12 fc-gray-600'>
                      {planBillingType === 'MONTHLY'
                        ? t('settings.usage.monthlyPayment')
                        : t('settings.usage.annualPayment')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className='spacing-24' />
          <div className={usageStyle.Usage__TopInfo}>
            <div className={usageStyle.Usage__TopInfo__Box}>
              <div className={usageStyle.Usage__TopInfo__Head}>
                <p className='h6 fc-gray-600'>{t('settings.usage.subscriptionPeriod')}</p>
                <div className='spacing-8' />
                <div className={usageStyle.Usage__TopInfo__Head__PlanName}>
                  <p className='h3 fc-gray-800'>
                    {selectedUsageData?.subscriptionType === 'FREE'
                      ? t('settings.usage.free')
                      : selectedUsageData?.subscriptionType.includes('_')
                        ? selectedUsageData?.subscriptionType
                            .split('_')
                            .map((item) => {
                              return item[0].toUpperCase() + item.slice(1).toLowerCase();
                            })
                            .join(' ')
                        : selectedUsageData?.subscriptionType[0].toUpperCase() +
                          selectedUsageData?.subscriptionType.slice(1).toLowerCase()}
                  </p>
                  <div className='spacing-8' />
                  {selectedUsageData?.subscriptionType !== 'FREE' && (
                    <div className={usageStyle.Usage__TopInfo__Head__Label}>
                      <p className='h11 fc-gray-500'>
                        {selectedUsageData?.subscriptionPeriod === 'MONTHLY'
                          ? t('settings.usage.monthlyPayment')
                          : t('settings.usage.annualPayment')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ height: '29px' }} />
              <div className={usageStyle.Usage__TopInfo__Body}>
                <p className='h7 fc-gray-600'>
                  {t('settings.usage.subscriptionPeriod')} :{' '}
                  {selectedUsageData?.subscriptionType === 'FREE'
                    ? '-'
                    : periodOptions.find((opt) => opt.subscriptionLogId === selectedSubscriptionLogId)?.label}
                </p>
                <div className='spacing-4' />
                <p className='h7 fc-gray-600'>
                  {selectedSubscriptionLogId === null || selectedUsageData?.subscriptionType === 'FREE'
                    ? `${t('settings.usage.nextPaymentDate')} : -`
                    : `${t('settings.usage.nextPaymentDate')} : ${nextPaymentDate}`}
                </p>
              </div>
            </div>
            <div className='spacing-24' />
            <div className={usageStyle.Usage__TopInfo__Box}>
              <div className={usageStyle.Usage__TopInfo__Head}>
                <p className='h6 fc-gray-600'>{t('settings.usage.selectedPeriodTotalUsage')}</p>
                <div className='spacing-8' />
                <div className={usageStyle.Usage__TopInfo__Head__Value}>
                  <p
                    className={`h3 ${selectedUsageData?.maxUsage && selectedUsageData?.rangeUsage > selectedUsageData?.maxUsage ? 'fc-warning' : 'fc-gray-800'}`}
                  >
                    {selectedUsageData?.subscriptionType === 'FREE'
                      ? `0${t('settings.usage.units')}`
                      : `${selectedUsageData?.rangeUsage}${t('settings.usage.units')}`}
                  </p>
                  <div className='spacing-6' />
                  <p className='h3 fc-gray-500'>/</p>
                  <div className='spacing-6' />
                  <p className='h3 fc-gray-500'>
                    {selectedUsageData?.subscriptionType === 'FREE'
                      ? `0${t('settings.usage.units')}`
                      : `${selectedUsageData?.maxUsage}${t('settings.usage.units')}`}
                  </p>
                </div>
              </div>
              <div className='spacing-20' />
              <div className={usageStyle.Usage__TopInfo__Body}>
                <div className={usageStyle.Usage__TopInfo__UsageBarGraph__bg}>
                  <div
                    className={usageStyle.Usage__TopInfo__UsageBarGraph__bar}
                    style={{
                      '--bar-percentage':
                        selectedUsageData?.subscriptionType === 'FREE'
                          ? '0%'
                          : !selectedUsageData?.maxUsage
                            ? '0%'
                            : selectedUsageData?.rangeUsage > selectedUsageData?.maxUsage
                              ? '100%'
                              : `${(selectedUsageData?.rangeUsage / selectedUsageData?.maxUsage) * 100}%`,
                      background:
                        selectedUsageData?.maxUsage &&
                        selectedUsageData?.rangeUsage > selectedUsageData?.maxUsage
                          ? '#ff5555'
                          : '#154CCA',
                    }}
                  />
                </div>
                <div className='spacing-8' />
                <p className='h7 fc-gray-500'>
                  {selectedUsageData?.subscriptionType === 'FREE'
                    ? t('settings.usage.usageResetInfo', { date: '-' })
                    : selectedSubscriptionLogId !== null
                      ? t('settings.usage.usageInfo', {
                          startDate: periodOptions.find((opt) => opt.subscriptionLogId === selectedSubscriptionLogId)?.label
                            .split(' - ')[0]
                            .split('-')
                            .join('/'),
                          endDate: periodOptions.find((opt) => opt.subscriptionLogId === selectedSubscriptionLogId)?.label
                            .split(' - ')[1]
                            .split('-')
                            .join('/'),
                        })
                      : t('settings.usage.usageResetInfo', { date: nextPaymentDate.split('/')[2] })}
                </p>
              </div>
            </div>
          </div>
          <div className='spacing-24' />
          <div className={usageStyle.Usage__PerDay}>
            <div className={usageStyle.Usage__PerDay__Head}>
              <p className='h4 fc-gray-600'>{t('settings.usage.dailyUsageTrend')}</p>
            </div>
            <div className={usageStyle.Usage__PerDay__Body}>
              <UsagePerDayChart
                data={selectedUsageData?.dailyData.map((item) => {
                  return {
                    x: item.date,
                    y: item.count,
                  };
                })}
                selectedPeriod={selectedPeriod}
                periodOptions={periodOptions}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const UsagePerDayChart = (props) => {
  const { data, selectedPeriod, periodOptions } = props;
  const { t } = useTranslation();
  const [series, setSeries] = useState([{ name: t('settings.usage.dailyUsageTrend'), data: [] }]);
  const [seriesStatus, setSeriesStatus] = useState(false);
  const [formattedStartDate, setFormattedStartDate] = useState('');
  const [formattedEndDate, setFormattedEndDate] = useState('');

  useEffect(() => {
    if (data && data.length > 0) {
      setSeries((prev) => {
        return [
          {
            ...prev,
            data: data,
            name: t('settings.usage.dailyUsageTrend'),
          },
        ];
      });
      setFormattedStartDate(formatStartEndDate(data[0].x));
      setFormattedEndDate(formatStartEndDate(data[data.length - 1].x));
      if (!seriesStatus) {
        setSeriesStatus(true);
      }
    } else if (data && data.length === 0 && periodOptions && periodOptions[selectedPeriod]) {
      // Create dummy data when no data is available using selected period dates
      const periodString = periodOptions[selectedPeriod]?.label;
      const [startDateStr, endDateStr] = periodString.split(' - ');
      
      const startDate = startDateStr.split('/').join('-');
      const endDate = endDateStr.split('/').join('-');
      
      const dummyData = [
        {
          x: startDate,
          y: 0,
        },
        {
          x: endDate,
          y: 0,
        },
      ];
      
      setSeries((prev) => {
        return [
          {
            ...prev,
            data: dummyData,
            name: t('settings.usage.dailyUsageTrend'),
          },
        ];
      });
      setFormattedStartDate(formatStartEndDate(dummyData[0].x));
      setFormattedEndDate(formatStartEndDate(dummyData[dummyData.length - 1].x));
      if (!seriesStatus) {
        setSeriesStatus(true);
      }
    }
  }, [data]);

  const options = {
    ...UsagePerDayGraphOption,
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const formattedDate = formatStartEndDate(
          w.config.series[seriesIndex].data[dataPointIndex].x,
        );
        const formattedValue = formatValue(w, seriesIndex, dataPointIndex);

        return UsagePerDayGraph_CustomTooltip(
          w,
          seriesIndex,
          formattedDate,
          formattedValue,
          graphColors.primary_900,
          t('settings.usage.units'),
          'suffix',
        );
      },
    },
  };

  return (
    <div className={usageStyle.UPGChart__Wrapper}>
      {seriesStatus && (
        <>
          <Chart options={options} series={series} type='bar' height={365} width={820} />
          <div className={usageStyle.UPGChart__Date}>
            <p className='h13 fc-gray-600'>{formattedStartDate}</p>
            <p className='h13 fc-gray-600'>{formattedEndDate}</p>
          </div>
        </>
      )}
    </div>
  );
};

export default Usage;
