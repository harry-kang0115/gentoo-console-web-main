import { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { 
  getUsagePeriodList,
  getSelectedPeriodUsage,
} from '../../apis/api/usage/api';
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
import { usePartnerStore } from '../../shared/store/partnerStore';
import { useBillingStore } from '../../shared/store/billingStore';

const Usage = () => {
  const { t } = useTranslation();
  const { trackPageView } = usePostHogTracking();
  const { shopId, accessLevel } = usePartnerStore();
  const { planBillingType: subscribingPlanBillingType, planType: subscribingPlanType } = useBillingStore();
  
  const [usagePeriodList, setUsagePeriodList] = useState();
  const [selectedPeriodIdx, setSelectedPeriodIdx] = useState(0);
  const [selectedPeriodStartDate, setSelectedPeriodStartDate] = useState();
  const [selectedPeriodEndDate, setSelectedPeriodEndDate] = useState();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriodPlanType, setSelectedPeriodPlanType] = useState();
  const [selectedPeriodPlanBillingType, setSelectedPeriodPlanBillingType] = useState();
  const [selectedPeriodTotalUsage, setSelectedPeriodTotalUsage] = useState({
    usageAmount: 0,
    limitAmount: 0,
  });
  const [selectedPeriodDailyUsageList, setSelectedPeriodDailyUsageList] = useState(); // object
  
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');
  const UNPAID_PLAN_TYPE_LIST = ['FREE', 'TRIAL'];

  useEffect(() => {
    trackPageView?.('usage');
  }, [trackPageView]);

  useEffect(() => {
    getUsagePeriodList(shopId)
      .then((response) => {
        const usagePeriodList = response.data?.list?.map((item, idx) => {
          return {
            idx: idx,
            visibleText: `${item.startDate.split('T')[0].split('-').join('/')} - ${item.endDate.split('T')[0].split('-').join('/')}`,
            startDate: item.startDate,
            endDate: item.endDate,
          }
        }) || [];
        setUsagePeriodList(usagePeriodList);
        setSelectedPeriodIdx(0);
      })
      .then(() => {
        if (usagePeriodList.length > 0) {
          getSelectedPeriodUsage(shopId, selectedPeriodStartDate, selectedPeriodEndDate)
          .then((response) => {
            setSelectedPeriodPlanAndUsageData(response.data);
          })
          .catch((error) => {
            handleSetErrorToastMessage(feCustomErrorCode.usageDataError.code);
            setIsErrorToastVisible(true);
          });
        } else {
          // 결제 기록이 없음 (무료)
          setSelectedPeriodPlanAndUsageData({}, true);
          setIsLoading(false);
        }
      })
      .catch((error) => {
        handleSetErrorToastMessage(feCustomErrorCode.usagePeriodError.code);
        setIsErrorToastVisible(true);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!isLoading && usagePeriodList.length > 0 && selectedPeriodIdx < usagePeriodList.length) {
      getSelectedPeriodUsage(shopId, usagePeriodList[selectedPeriodIdx].startDate, usagePeriodList[selectedPeriodIdx].endDate)
        .then((response) => {
          setSelectedPeriodPlanAndUsageData(response.data);
        })
        .catch((error) => {
          handleSetErrorToastMessage(feCustomErrorCode.usageDataError.code);
          setIsErrorToastVisible(true);
        });
    }
  }, [selectedPeriodIdx]);

  /* useEffect(() => {
    if (selectedUsageData) {
      setIsLoading(false);
    }
  }, [selectedUsageData]); */

  const setSelectedPeriodPlanAndUsageData = (usageResponseData, isPlaceholder = false) => {
    if (isPlaceholder) {
      const currentDate = new Date();
      const oneMonthBeforeDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        currentDate.getDate(),
      );
      setSelectedPeriodStartDate(oneMonthBeforeDate);
      setSelectedPeriodEndDate(currentDate);
      const placeholderDailyUsageList = [
        {
          date: `${oneMonthBeforeDate.getFullYear()}-${oneMonthBeforeDate.getMonth() + 1}-${oneMonthBeforeDate.getDate()}`,
          usageAmount: 0,
        },
        {
          date: `${currentDate.getFullYear()}-${currentDate.getMonth() + 1}-${currentDate.getDate()}`,
          usageAmount: 0,
        },
      ]
      setSelectedPeriodPlanType('FREE');
      setSelectedPeriodPlanBillingType(null);
      setSelectedPeriodTotalUsage({
        usageAmount: 0,
        limitAmount: 0,
      });
      setSelectedPeriodDailyUsageList(placeholderDailyUsageList);
    } else {
      if (usageResponseData) {
        setSelectedPeriodPlanType(usageResponseData.planData?.plan);
        setSelectedPeriodPlanBillingType(usageResponseData.planData?.billingCycle);
        setSelectedPeriodTotalUsage({
          usageAmount: usageResponseData.totalUsage?.usageAmount,
          limitAmount: usageResponseData.totalUsage?.limitAmount,
        });
        setSelectedPeriodDailyUsageList(usageResponseData.dailyUsage);
      }
    }
  }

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
                options={usagePeriodList.map((period) => period.visibleText)}
                selectedOption={selectedPeriodIdx}
                setSelectedOption={(idx) => setSelectedPeriodIdx(idx)}
              />
            </div>
          </div>
          <div className='spacing-24' />
          <div className={usageStyle.Usage__TopInfo}>
            <div className={usageStyle.Usage__TopInfo__Box}>
              <div className={usageStyle.Usage__TopInfo__Head}>
                <p className='h6 fc-gray-600'>{t('settings.usage.selectedPeriodPlanInfo')}</p>
                <div className='spacing-8' />
                <div className={usageStyle.Usage__TopInfo__Head__PlanName}>
                  <p className='h3 fc-gray-800'>
                    {UNPAID_PLAN_TYPE_LIST.includes(selectedPeriodPlanType)
                      ? t('settings.usage.free')
                      : selectedPeriodPlanType[0].toUpperCase() +
                          selectedPeriodPlanType.slice(1).toLowerCase()}
                  </p>
                  <div className='spacing-8' />
                  {!UNPAID_PLAN_TYPE_LIST.includes(selectedPeriodPlanType) && (
                    <div className={usageStyle.Usage__TopInfo__Head__Label}>
                      <p className='h11 fc-gray-500'>
                        {selectedPeriodPlanBillingType === 'MONTHLY'
                          ? t('settings.usage.monthlyPayment')
                          : t('settings.usage.annualPayment')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ height: '25px' }} />
              <p className='h7 fc-gray-600'>
                {
                  UNPAID_PLAN_TYPE_LIST.includes(subscribingPlanType)
                    ? t('settings.usage.currentFreePlan')
                    : t('settings.usage.currentPlanInfo', {
                      planName: subscribingPlanType[0] + subscribingPlanType.slice(1).toLowerCase(),
                      planBillingType: subscribingPlanBillingType === 'MONTHLY' ? t('settings.usage.monthlyPayment') : t('settings.usage.annualPayment'),
                    })
                }
              </p>
            </div>
            <div className='spacing-24' />
            <div className={usageStyle.Usage__TopInfo__Box}>
              <div className={usageStyle.Usage__TopInfo__Head}>
                <p className='h6 fc-gray-600'>{t('settings.usage.selectedPeriodTotalUsage')}</p>
                <div className='spacing-8' />
                <div className={usageStyle.Usage__TopInfo__Head__Value}>
                  <p
                    className={`h3 ${selectedPeriodTotalUsage?.limitAmount && selectedPeriodTotalUsage?.usageAmount > selectedPeriodTotalUsage?.limitAmount 
                      ? 'fc-warning' 
                      : 'fc-gray-800'}`}
                  >
                    {selectedPeriodPlanType === 'FREE'
                      ? `0${t('settings.usage.units')}`
                      : `${selectedPeriodTotalUsage?.usageAmount}${t('settings.usage.units')}`}
                  </p>
                  <div className='spacing-6' />
                  <p className='h3 fc-gray-500'>/</p>
                  <div className='spacing-6' />
                  <p className='h3 fc-gray-500'>
                    {selectedPeriodPlanType === 'FREE'
                      ? `0${t('settings.usage.units')}`
                      : `${selectedPeriodTotalUsage?.limitAmount}${t('settings.usage.units')}`}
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
                        ((selectedPeriodPlanType === 'FREE') || (!selectedPeriodTotalUsage?.limitAmount))
                          ? '0%'
                          : selectedPeriodTotalUsage?.usageAmount > selectedPeriodTotalUsage?.limitAmount
                              ? '100%'
                              : `${(selectedPeriodTotalUsage?.usageAmount / selectedPeriodTotalUsage?.limitAmount) * 100}%`,
                      background:
                        selectedPeriodTotalUsage?.limitAmount &&
                        selectedPeriodTotalUsage?.usageAmount > selectedPeriodTotalUsage?.limitAmount
                          ? '#ff5555'
                          : '#154CCA',
                    }}
                  />
                </div>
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
                data={selectedPeriodDailyUsageList.map((item) => {
                  return {
                    x: item.date,
                    y: item.usageAmount,
                  };
                })}
                selectedPeriodIdx={selectedPeriodIdx}
                usagePeriodList={usagePeriodList}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const UsagePerDayChart = (props) => {
  const { 
    data, 
    selectedPeriodIdx, 
    usagePeriodList 
  } = props;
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
    } else if (data && data.length === 0 && usagePeriodList && usagePeriodList[selectedPeriodIdx]) {
      // Create dummy data when no data is available using selected period dates
      const periodString = usagePeriodList[selectedPeriodIdx]?.visibleText;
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
