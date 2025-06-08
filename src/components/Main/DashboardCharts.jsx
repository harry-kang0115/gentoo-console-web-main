import { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import {
  DBBarGraphLOption,
  DBBarGraphL_CustomTooltip,
  DBLineGraphLOption,
  DBLineGraphL_CustomTooltip,
  DBLineGraphS_CustomTooltip,
  createDBLineSmallOptions,
  formatStartEndDate,
  formatValue,
  graphColors,
} from '../../data/chartData';
import dbChartsStyle from '../../style/dashboardCharts.module.css';
import { CustomTooltip } from '../Units/CustomTooltip';
import '../../style/apexcharts.css';
import { getFormattedNumberValue, getFormattedNumberWithSuffix } from '../../apis/api/utils';
import { useTranslation } from 'react-i18next';

/* 첫번째 small line graph */
export const LGSChart1 = (props) => {
  const { isLoading, noData, data, dbLineGraphSIdx, startDate, endDate } = props;
  const [graphValue, setGraphValue] = useState(null);
  const formattedStartDate = formatStartEndDate(startDate);
  const formattedEndDate = formatStartEndDate(endDate);
  const [series, setSeries] = useState(null);
  const { t } = useTranslation();

  const chartOptions = createDBLineSmallOptions({
    colors: [graphColors.primary_800],
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;
        const formattedValue = formatValue(w, seriesIndex, dataPointIndex);

        return DBLineGraphS_CustomTooltip(
          w,
          seriesIndex,
          formattedDate,
          formattedValue,
          graphColors.primary_700,
          '',
          '',
        );
      },
    },
  });

  useEffect(() => {
    if (data && Array.isArray(data[dbLineGraphSIdx].series.data)) {
      // Add date validation check
      const isAllDatesValid = data[dbLineGraphSIdx].series.data.every((item) => {
        const parsedDate = Date.parse(item.x);
        return !Number.isNaN(parsedDate);
      });

      if (!isAllDatesValid) {
        console.error(
          'Invalid date format found in series data:',
          data[dbLineGraphSIdx].series.data.filter((item) => Number.isNaN(Date.parse(item.x))),
        );
        return;
      }

      setGraphValue((_) => {
        const newVal = data[dbLineGraphSIdx].textData.value;
        if (newVal === null) return null;
        const formattedNewVal = getFormattedNumberValue(newVal);
        return formattedNewVal;
      });
      setSeries([{ ...data[dbLineGraphSIdx].series, name: t('dashboard.clickUser') }]);
    }
  }, [data]);

  return (
    <div className={dbChartsStyle.DBLineGraphS__Container}>
      <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
        <div className={dbChartsStyle.DBLineGraphS__Category}>
          <p className='h6 fc-gray-600 w-fit-content'>{t('dashboard.clickUser')}</p>
          <div className='spacing-4' />
          <CustomTooltip tipText={t('dashboard.clickUserTip')} />
        </div>
        <div className='spacing-8' />
        {isLoading ? (
          <img src='/img/units/loading-ani-S.gif' width={105} height={30} alt='loading-ani-S' />
        ) : (
          <p className='h3 fc-gray-800'>
            {noData || !series || !series[0]?.data?.length
              ? 'No data'
              : data[dbLineGraphSIdx]?.textData.unitPosition === 'prefix'
                ? `${data[dbLineGraphSIdx]?.textData.unit}${graphValue}`
                : `${graphValue}${data[dbLineGraphSIdx]?.textData.unit}`}
          </p>
        )}
      </div>
      <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
        {isLoading ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <img
              src='/img/units/loading-ani-L.gif'
              width={261}
              height={121}
              style={{ objectFit: 'cover' }}
              alt='loading-ani-L'
            />
          </div>
        ) : noData || !series || !series[0]?.data?.length ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <p className='h6 fc-gray-600'>no data</p>
          </div>
        ) : (
          <>
            <div className={dbChartsStyle.DBLineGraphS__ChartWrap}>
              <Chart
                key={`chart-${dbLineGraphSIdx}-${startDate}-${endDate}`}
                options={chartOptions}
                series={series}
                type='area'
                height='140px'
                width='100%'
              />
            </div>
            <div className='spacing-16' />
            <hr className={dbChartsStyle.DBLineGraphS__XAxis} />
            <div className='spacing-8' />
            <div className={dbChartsStyle.DBLineGraphS__Dates}>
              <p className='h10 fc-gray-400 default-cursor'>{formattedStartDate}</p>
              <p className='h10 fc-gray-400 default-cursor'>{formattedEndDate}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* 두번째 small line graph */
export const LGSChart2 = (props) => {
  const { isLoading, noData, data, dbLineGraphSIdx, startDate, endDate } = props;
  const [graphValue, setGraphValue] = useState(null);
  const formattedStartDate = formatStartEndDate(startDate);
  const formattedEndDate = formatStartEndDate(endDate);
  const [series, setSeries] = useState(null);
  const { t } = useTranslation();
  const chartOptions = createDBLineSmallOptions({
    colors: [graphColors.purple_800],
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;
        const formattedValue = formatValue(w, seriesIndex, dataPointIndex);

        return DBLineGraphS_CustomTooltip(
          w,
          seriesIndex,
          formattedDate,
          formattedValue,
          graphColors.purple_800,
          '',
          '',
        );
      },
    },
  });

  useEffect(() => {
    if (data && Array.isArray(data[dbLineGraphSIdx].series.data)) {
      // Add date validation check
      const isAllDatesValid = data[dbLineGraphSIdx].series.data.every((item) => {
        const parsedDate = Date.parse(item.x);
        return !Number.isNaN(parsedDate);
      });

      if (!isAllDatesValid) {
        console.error(
          'Invalid date format found in series data:',
          data[dbLineGraphSIdx].series.data.filter((item) => Number.isNaN(Date.parse(item.x))),
        );
        return;
      }

      setGraphValue((_) => {
        const newVal = data[dbLineGraphSIdx].textData.value;
        if (newVal === null) return null;
        const formattedNewVal = getFormattedNumberValue(newVal);
        return formattedNewVal;
      });
      setSeries([{ ...data[dbLineGraphSIdx].series, name: t('dashboard.chatUser') }]);
    }
  }, [data]);

  return (
    <div className={dbChartsStyle.DBLineGraphS__Container}>
      <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
        <div className={dbChartsStyle.DBLineGraphS__Category}>
          <p className='h6 fc-gray-600 w-fit-content'>{t('dashboard.chatUser')}</p>
          <div className='spacing-4' />
          <CustomTooltip tipText={t('dashboard.chatUserTip')} />
        </div>
        <div className='spacing-8' />
        {isLoading ? (
          <img src='/img/units/loading-ani-S.gif' width={105} height={30} alt='loading-ani-S' />
        ) : (
          <p className='h3 fc-gray-800'>
            {noData || !series || !series[0]?.data?.length
              ? 'No data'
              : data[dbLineGraphSIdx]?.textData.unitPosition === 'prefix'
                ? `${data[dbLineGraphSIdx]?.textData.unit}${graphValue}`
                : `${graphValue}${data[dbLineGraphSIdx]?.textData.unit}`}
          </p>
        )}
      </div>
      <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
        {isLoading ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <img
              src='/img/units/loading-ani-L.gif'
              width={261}
              height={121}
              style={{ objectFit: 'cover' }}
              alt='loading-ani-L'
            />
          </div>
        ) : noData || !series || !series[0]?.data?.length ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <p className='h6 fc-gray-600'>no data</p>
          </div>
        ) : (
          <>
            <div className={dbChartsStyle.DBLineGraphS__ChartWrap}>
              <Chart
                key={`chart-${dbLineGraphSIdx}-${startDate}-${endDate}`}
                options={chartOptions}
                series={series}
                type='area'
                height='140px'
              />
            </div>
            <div className='spacing-16' />
            <hr className={dbChartsStyle.DBLineGraphS__XAxis} />
            <div className='spacing-8' />
            <div className={dbChartsStyle.DBLineGraphS__Dates}>
              <p className='h10 fc-gray-400 default-cursor'>{formattedStartDate}</p>
              <p className='h10 fc-gray-400 default-cursor'>{formattedEndDate}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* 세번째 small line graph */
export const LGSChart3 = (props) => {
  const { isLoading, noData, data, dbLineGraphSIdx, startDate, endDate } = props;
  const [graphValue, setGraphValue] = useState(null);
  const formattedStartDate = formatStartEndDate(startDate);
  const formattedEndDate = formatStartEndDate(endDate);
  const [series, setSeries] = useState(null);
  const { t } = useTranslation();
  const chartOptions = createDBLineSmallOptions({
    colors: [graphColors.skyblue_900],
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;
        const formattedValue = formatValue(w, seriesIndex, dataPointIndex);

        return DBLineGraphS_CustomTooltip(
          w,
          seriesIndex,
          formattedDate,
          formattedValue,
          graphColors.skyblue_900,
          '',
          '',
        );
      },
    },
  });

  useEffect(() => {
    if (data && Array.isArray(data[dbLineGraphSIdx].series.data)) {
      // Add date validation check
      const isAllDatesValid = data[dbLineGraphSIdx].series.data.every((item) => {
        const parsedDate = Date.parse(item.x);
        return !Number.isNaN(parsedDate);
      });

      if (!isAllDatesValid) {
        console.error(
          'Invalid date format found in series data:',
          data[dbLineGraphSIdx].series.data.filter((item) => Number.isNaN(Date.parse(item.x))),
        );
        return;
      }

      setGraphValue((_) => {
        const newVal = data[dbLineGraphSIdx].textData.value;
        if (newVal === null) return null;
        const formattedNewVal = getFormattedNumberValue(newVal);
        return formattedNewVal;
      });
      setSeries([{ ...data[dbLineGraphSIdx].series, name: t('dashboard.chatPair') }]);
    }
  }, [data]);

  return (
    <div className={dbChartsStyle.DBLineGraphS__Container}>
      <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
        <div className={dbChartsStyle.DBLineGraphS__Category}>
          <p className='h6 fc-gray-600 w-fit-content'>{t('dashboard.chatPair')}</p>
          <div className='spacing-4' />
          <CustomTooltip tipText={t('dashboard.chatPairTip')} />
        </div>
        <div className='spacing-8' />
        {isLoading ? (
          <img src='/img/units/loading-ani-S.gif' width={105} height={30} alt='loading-ani-S' />
        ) : (
          <p className='h3 fc-gray-800'>
            {noData || !series || !series[0]?.data?.length
              ? 'No data'
              : data[dbLineGraphSIdx]?.textData.unitPosition === 'prefix'
                ? `${data[dbLineGraphSIdx]?.textData.unit}${graphValue}`
                : `${graphValue}${data[dbLineGraphSIdx]?.textData.unit}`}
          </p>
        )}
      </div>
      <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
        {isLoading ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <img
              src='/img/units/loading-ani-L.gif'
              width={261}
              height={121}
              style={{ objectFit: 'cover' }}
              alt='loading-ani-L'
            />
          </div>
        ) : noData || !series || !series[0]?.data?.length ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <p className='h6 fc-gray-600'>no data</p>
          </div>
        ) : (
          <>
            <div className={dbChartsStyle.DBLineGraphS__ChartWrap}>
              <Chart
                key={`chart-${dbLineGraphSIdx}-${startDate}-${endDate}`}
                options={chartOptions}
                series={series}
                type='area'
                height='140px'
              />
            </div>
            <div className='spacing-16' />
            <hr className={dbChartsStyle.DBLineGraphS__XAxis} />
            <div className='spacing-8' />
            <div className={dbChartsStyle.DBLineGraphS__Dates}>
              <p className='h10 fc-gray-400 default-cursor'>{formattedStartDate}</p>
              <p className='h10 fc-gray-400 default-cursor'>{formattedEndDate}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* 네번째 small line graph */
export const LGSChart4 = (props) => {
  const { isLoading, noData, data, dbLineGraphSIdx, startDate, endDate } = props;
  const [graphValue, setGraphValue] = useState(null);
  const formattedStartDate = formatStartEndDate(startDate);
  const formattedEndDate = formatStartEndDate(endDate);
  const [series, setSeries] = useState(null);
  const { t } = useTranslation();
  const chartOptions = createDBLineSmallOptions({
    colors: [graphColors.primary_900],
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;
        const formattedValue = formatValue(w, seriesIndex, dataPointIndex);

        return DBLineGraphS_CustomTooltip(
          w,
          seriesIndex,
          formattedDate,
          formattedValue,
          graphColors.primary_900,
          '',
          '',
        );
      },
    },
  });

  useEffect(() => {
    if (data && Array.isArray(data[dbLineGraphSIdx].series.data)) {
      // Add date validation check
      const isAllDatesValid = data[dbLineGraphSIdx].series.data.every((item) => {
        const parsedDate = Date.parse(item.x);
        return !Number.isNaN(parsedDate);
      });

      if (!isAllDatesValid) {
        console.error(
          'Invalid date format found in series data:',
          data[dbLineGraphSIdx].series.data.filter((item) => Number.isNaN(Date.parse(item.x))),
        );
        return;
      }

      setGraphValue((_) => {
        const newVal = data[dbLineGraphSIdx].textData.value;
        if (newVal === null) return null;
        const formattedNewVal = getFormattedNumberValue(newVal);
        return formattedNewVal;
      });
      setSeries([{ ...data[dbLineGraphSIdx].series, name: t('dashboard.recommendedProduct') }]);
    }
  }, [data]);

  return (
    <div className={dbChartsStyle.DBLineGraphS__Container}>
      <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
        <div className={dbChartsStyle.DBLineGraphS__Category}>
          <p className='h6 fc-gray-600 w-fit-content'>{t('dashboard.recommendedProduct')}</p>
          <div className='spacing-4' />
          <CustomTooltip tipText={t('dashboard.recommendedProductTip')} />
        </div>
        <div className='spacing-8' />
        {isLoading ? (
          <img src='/img/units/loading-ani-S.gif' width={105} height={30} alt='loading-ani-S' />
        ) : (
          <p className='h3 fc-gray-800'>
            {noData || !series || !series[0]?.data?.length
              ? 'No data'
              : data[dbLineGraphSIdx]?.textData.unitPosition === 'prefix'
                ? `${data[dbLineGraphSIdx]?.textData.unit}${graphValue}`
                : `${graphValue}${data[dbLineGraphSIdx]?.textData.unit}`}
          </p>
        )}
      </div>
      <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
        {isLoading ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <img
              src='/img/units/loading-ani-L.gif'
              width={261}
              height={121}
              style={{ objectFit: 'cover' }}
              alt='loading-ani-L'
            />
          </div>
        ) : noData || !series || !series[0]?.data?.length ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <p className='h6 fc-gray-600'>no data</p>
          </div>
        ) : (
          <>
            <div className={dbChartsStyle.DBLineGraphS__ChartWrap}>
              <Chart
                key={`chart-${dbLineGraphSIdx}-${startDate}-${endDate}`}
                options={chartOptions}
                series={series}
                type='area'
                height='140px'
              />
            </div>
            <div className='spacing-16' />
            <hr className={dbChartsStyle.DBLineGraphS__XAxis} />
            <div className='spacing-8' />
            <div className={dbChartsStyle.DBLineGraphS__Dates}>
              <p className='h10 fc-gray-400 default-cursor'>{formattedStartDate}</p>
              <p className='h10 fc-gray-400 default-cursor'>{formattedEndDate}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* 다섯번째 small line graph */
export const LGSChart5 = (props) => {
  const { isLoading, noData, data, dbLineGraphSIdx, startDate, endDate } = props;
  const [graphValue, setGraphValue] = useState(null);
  const formattedStartDate = formatStartEndDate(startDate);
  const formattedEndDate = formatStartEndDate(endDate);
  const [series, setSeries] = useState(null);
  const { t } = useTranslation();
  const chartOptions = createDBLineSmallOptions({
    colors: [graphColors.tealgreen_700],
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;
        const formattedValue = formatValue(w, seriesIndex, dataPointIndex);

        return DBLineGraphS_CustomTooltip(
          w,
          seriesIndex,
          formattedDate,
          formattedValue,
          graphColors.tealgreen_700,
          '%',
          'suffix',
        );
      },
    },
  });

  useEffect(() => {
    if (data && Array.isArray(data[dbLineGraphSIdx].series.data)) {
      // Add date validation check
      const isAllDatesValid = data[dbLineGraphSIdx].series.data.every((item) => {
        const parsedDate = Date.parse(item.x);
        return !Number.isNaN(parsedDate);
      });

      if (!isAllDatesValid) {
        console.error(
          'Invalid date format found in series data:',
          data[dbLineGraphSIdx].series.data.filter((item) => Number.isNaN(Date.parse(item.x))),
        );
        return;
      }

      setGraphValue((_) => {
        const newVal = data[dbLineGraphSIdx].textData.value;
        if (newVal === null) return null;
        const formattedDecimalVal = Math.floor(newVal);
        const formattedNewVal = getFormattedNumberValue(formattedDecimalVal);
        return formattedNewVal;
      });
      setSeries([
        { ...data[dbLineGraphSIdx].series, name: t('dashboard.recommendedProductClickRate') },
      ]);
    }
  }, [data]);

  return (
    <div className={dbChartsStyle.DBLineGraphS__Container}>
      <div className={dbChartsStyle.DBLineGraphS__TextWrap}>
        <div className={dbChartsStyle.DBLineGraphS__Category}>
          <p className='h6 fc-gray-600 w-fit-content'>
            {t('dashboard.recommendedProductClickRate')}
          </p>
          <div className='spacing-4' />
          <CustomTooltip tipText={t('dashboard.recommendedProductClickRateTip')} />
        </div>
        <div className='spacing-8' />
        {isLoading ? (
          <img src='/img/units/loading-ani-S.gif' width={105} height={30} alt='loading-ani-S' />
        ) : (
          <p className='h3 fc-gray-800'>
            {noData || !series || !series[0]?.data?.length
              ? 'No data'
              : data[dbLineGraphSIdx]?.textData.unitPosition === 'prefix'
                ? `${data[dbLineGraphSIdx]?.textData.unit}${graphValue}`
                : `${graphValue}${data[dbLineGraphSIdx]?.textData.unit}`}
          </p>
        )}
      </div>
      <div className={dbChartsStyle.DBLineGraphS__GraphWrap}>
        {isLoading ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <img
              src='/img/units/loading-ani-L.gif'
              width={261}
              height={121}
              style={{ objectFit: 'cover' }}
              alt='loading-ani-L'
            />
          </div>
        ) : noData || !series || !series[0]?.data?.length ? (
          <div className={dbChartsStyle.DBLineGraphS__NoChartWrap}>
            <p className='h6 fc-gray-600'>no data</p>
          </div>
        ) : (
          <>
            <div className={dbChartsStyle.DBLineGraphS__ChartWrap}>
              <Chart
                key={`chart-${dbLineGraphSIdx}-${startDate}-${endDate}`}
                options={chartOptions}
                series={series}
                type='area'
                height='140px'
              />
            </div>
            <div className='spacing-16' />
            <hr className={dbChartsStyle.DBLineGraphS__XAxis} />
            <div className='spacing-8' />
            <div className={dbChartsStyle.DBLineGraphS__Dates}>
              <p className='h10 fc-gray-400 default-cursor'>{formattedStartDate}</p>
              <p className='h10 fc-gray-400 default-cursor'>{formattedEndDate}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const CartNPurchaseChart = (props) => {
  const { isLoading, noData, data, startDate, endDate } = props;
  const formattedStartDate = formatStartEndDate(startDate);
  const formattedEndDate = formatStartEndDate(endDate);
  const [series, setSeries] = useState(null);
  const { t } = useTranslation();
  //const series = data?.multiSeries;

  const options = {
    ...DBLineGraphLOption,
    tooltip: {
      enabled: true,
      shared: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const formattedDate = w.config.series[seriesIndex].data[dataPointIndex].x;

        const rawValueCart = w.config.series[0].data[dataPointIndex].y;
        const formattedValueCart = !rawValueCart
          ? rawValueCart === null
            ? null
            : 0
          : getFormattedNumberValue(rawValueCart);

        const rawValuePurchase = w.config.series[1].data[dataPointIndex].y;
        const formattedValuePurchase = !rawValuePurchase
          ? rawValuePurchase === null
            ? null
            : 0
          : getFormattedNumberValue(rawValuePurchase);

        return DBLineGraphL_CustomTooltip(
          w,
          seriesIndex,
          formattedDate,
          [formattedValueCart, formattedValuePurchase],
          [graphColors.primary_200, graphColors.primary_800],
        );
      },
    },
  };

  useEffect(() => {
    if (data && Array.isArray(data[0].multiSeries)) {
      setSeries(data[0].multiSeries);
    }
  }, [data]);

  return (
    <div className={dbChartsStyle.DBLineGraphL__Container}>
      {isLoading ? (
        <div className={dbChartsStyle.DBLineGraphL__NoChartWrap}>
          <img
            src='/img/units/loading-ani-L.gif'
            width={572}
            height={322}
            style={{ objectFit: 'cover' }}
            alt='loading-ani-L'
          />
        </div>
      ) : noData || !series ? (
        <div className={dbChartsStyle.DBLineGraphL__NoChartWrap}>
          <p className='h3 fc-gray-600'>No data</p>
        </div>
      ) : (
        <>
          <Chart
            key={`chart-${startDate}-${endDate}`}
            options={options}
            series={series}
            type='line'
            height={315}
          />
          <p className={`${dbChartsStyle.DBLineGraphL__Date__left} h9 fc-gray-600`}>
            {formattedStartDate}
          </p>
          <p className={`${dbChartsStyle.DBLineGraphL__Date__right} h9 fc-gray-600`}>
            {formattedEndDate}
          </p>
        </>
      )}
    </div>
  );
};

export const FunnelChart = (props) => {
  const { isLoading, noData, data, startDate, endDate } = props;
  const [series, setSeries] = useState(null);
  const { t } = useTranslation();
  const options = {
    ...DBBarGraphLOption,
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => {
        const rawValue = w.config.series[seriesIndex].data[dataPointIndex].y;
        const formattedValue = getFormattedNumberWithSuffix(rawValue);

        return DBBarGraphL_CustomTooltip(
          w,
          seriesIndex,
          dataPointIndex,
          formattedValue,
          graphColors.primary_800,
        );
      },
    },
  };

  useEffect(() => {
    if (data && Array.isArray(data[0].series.data)) {
      setSeries([{ ...data[0].series, name: t('dashboard.productFunnel') }]);
      //setSeries([{name: '상품 탐색 퍼널', data: data[0].series.data}]);
      /* setTimeout(() => {
                setSeries([{...data[0].series, name: '상품 탐색 퍼널'}]);
            }, 200); */
    }
  }, [data]);

  return (
    <div className={dbChartsStyle.DBBarGraphL__Container}>
      {isLoading ? (
        <div className={dbChartsStyle.DBBarGraphL__NoChartWrap}>
          <img
            src='/img/units/loading-ani-L.gif'
            width={839}
            height={472}
            style={{ objectFit: 'cover' }}
            alt='loading-ani-L'
          />
        </div>
      ) : noData || !series ? (
        <div className={dbChartsStyle.DBBarGraphL__NoChartWrap}>
          <p className='h3 fc-gray-600'>No data</p>
        </div>
      ) : (
        <Chart
          key={`chart-${startDate}-${endDate}`}
          options={options}
          series={series}
          type='bar'
          height={480}
          width={900}
        />
      )}
    </div>
  );
};
