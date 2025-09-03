import { useEffect, useState } from 'react';
import {
  fetchCartPurchaseData,
  fetchDashboardData,
  fetchDownloadData,
  fetchFunnelData,
} from '../../apis/api/indicators/api';
import {
  getFormattedDate,
  getFormattedDecimalValue,
  getFormattedNumberValue,
} from '../../apis/api/utils';
import dashboardStyle from '../../style/dashboard.module.css';
import { CustomTooltip } from '../Units/CustomTooltip';
import DateRangePicker from '../Units/DateRangePicker';
import { DropdownCheckbox } from '../Units/Dropdown';
import {
  CartNPurchaseChart,
  FunnelChart,
  LGSChart1,
  LGSChart2,
  LGSChart3,
  LGSChart4,
  LGSChart5,
} from './DashboardCharts';
import { useTranslation } from 'react-i18next';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';
import Toast from '../Units/Toast';
import { feCustomErrorCode } from '../../data/errorCode';

const Dashboard = () => {
  const { trackPageView } = usePostHogTracking();
  const shopId = sessionStorage.getItem('sid');
  const partnerType = sessionStorage.getItem('ptt');
  const { t } = useTranslation();
  const ONE_DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
  const dayBeforeCurrentDate = new Date(Date.now() - ONE_DAY_IN_MILLISECONDS);
  const [startDate, setStartDate] = useState(getFormattedDate(new Date(dayBeforeCurrentDate.getTime() - ONE_DAY_IN_MILLISECONDS * 7)));
  const [endDate, setEndDate] = useState(getFormattedDate(dayBeforeCurrentDate));
  const channels = [
    { title: t('dashboard.all'), value: 'all' },
    { title: t('dashboard.mobile'), value: 'mobile' },
    { title: t('dashboard.web'), value: 'web' },
  ];
  const [selectedChannels, setSelectedChannels] = useState([channels[0]]);
  const [channelValues, setChannelValues] = useState([true, true, true]);
  const [isLoading, setIsLoading] = useState([true, true, true]);
  const [dashboardData, setDashboardData] = useState();
  const [noData, setNoData] = useState([true, true, true]);
  const [cartPurchaseToggleId, setCartPurchaseToggleId] = useState(0); // 0, 1, 2
  const [funnelToggleId, setFunnelToggleId] = useState(0); // 0, 1
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');

  const cartPurchaseToggleOptions = [
    { id: 0, title: 'dashboard.all', value: 'total' },
    { id: 1, title: 'dashboard.explore', value: 'pdp' },
    { id: 2, title: 'dashboard.recommend', value: 'curated' },
  ];
  const funnelToggleOptions = [
    { id: 0, title: 'dashboard.userUnit', value: 'user' },
    { id: 1, title: 'dashboard.sessionUnit', value: 'session' },
  ]

  const dbLineGraphLTextContents = [
    t('dashboard.cartProductCount'),
    t('dashboard.cartAmount'),
    t('dashboard.purchaseProductCount'),
    t('dashboard.purchaseAmount'),
  ];
  const dbBarGraphLTextContents = [
    {
      title: t('dashboard.gentooClickRate'),
      description: t('dashboard.gentooClickRateTip'),
    },
    {
      title: t('dashboard.startChatConversion'),
      description: t('dashboard.startChatConversionTip'),
    },
    { title: t('dashboard.purchaseConversion'), description: t('dashboard.purchaseConversionTip') },
  ];

  const updateDashboardData = (key, newData) => {
    const deepCopiedData = structuredClone(newData);

    setDashboardData((prev) => ({
      ...prev,
      [key]: deepCopiedData,
    }));
  };

  // 초기 데이터 로드
  useEffect(() => {
    trackPageView?.('dashboard');
    const channelConcat = selectedChannels.map((channel) => channel.value).join(',');
    fetchNewSettingData(
      startDate,
      endDate,
      channelConcat,
      shopId,
      cartPurchaseToggleId,
      funnelToggleId,
    );
  }, []);

  // 날짜 or 채널 변경 시 데이터 로드
  useEffect(() => {
    const channelConcat = selectedChannels.map((channel) => channel.value).join(',');
    fetchNewSettingData(
      startDate,
      endDate,
      channelConcat,
      shopId,
      cartPurchaseToggleId,
      funnelToggleId,
    );
  }, [startDate, endDate, selectedChannels]);

  // 구매, 장바구니 차트 토글 시 데이터 로드
  useEffect(() => {
    const channelConcat = selectedChannels.map((channel) => channel.value).join(',');
    fetchNewCartPurchaseData(startDate, endDate, channelConcat, shopId, cartPurchaseToggleId);
  }, [cartPurchaseToggleId]);

  // 퍼널 차트 토글 시 데이터 로드
  useEffect(() => {
    const channelConcat = selectedChannels.map((channel) => channel.value).join(',');
    fetchNewFunnelData(startDate, endDate, channelConcat, shopId, funnelToggleId);
  }, [funnelToggleId]);

  const fetchNewSettingData = (
    startDate,
    endDate,
    channel,
    shopId,
    cartPurchaseToggleId,
    funnelToggleId,
  ) => {
    setIsLoading([true, true, true]);
    if (channel.length === 0) {
      // 채널 선택 없음
      setNoData(() => [true, true, true]);
      setIsLoading([false, false, false]);
      return;
    }
    const formattedStartDate = getFormattedDate(startDate);
    if (!endDate) return;
    const formattedEndDate = getFormattedDate(endDate);

    const cartPurchaseToggleParameter = cartPurchaseToggleOptions[cartPurchaseToggleId].value;
    const funnelToggleParameter = funnelToggleOptions[funnelToggleId].value;

    fetchDashboardData(
      formattedStartDate,
      formattedEndDate,
      channel,
      shopId,
      cartPurchaseToggleParameter,
      funnelToggleParameter,
    ).then((res) => {
      const newNoData = [false, false, false];
      if (res[0].length === 0 || res[0][0].series.data.length === 0) newNoData[0] = true;
      updateDashboardData('lineS', res[0]);
      if (res[1].length === 0 || res[1][0].multiSeries[0].data.length === 0) {
        newNoData[1] = true;
        updateDashboardData('lineL', res[1]);
      } else {
        newNoData[1] = false;
        // check missing dates first
        const filledMultiseries = fillMultiSeriesMissingDates(res[1][0].multiSeries);
        const filledLineL = [{ ...res[1][0], multiSeries: filledMultiseries }];
        updateDashboardData('lineL', filledLineL);
      }
      if (
        res[2].length === 0 ||
        res[2][0].series.data.length === 0 ||
        res[2][0].textDatas[0].value === null
      ) {
        newNoData[2] = true;
      }
      /* 퍼널 차트 에러 대비: 모든 데이터가 5 이하인 경우 로그 처리 모듈 에러 발생, 임시로 No Data 처리 */
      const tooSmallValues = res[2][0].series.data.filter((data) => data.y < 6);
      if (tooSmallValues.length >= 5) {
        newNoData[2] = true;
      }
      updateDashboardData('barL', res[2]);
      setNoData(newNoData);
      setIsLoading([false, false, false]);
    }).catch((error) => {
      handleSetErrorToastMessage(feCustomErrorCode.dashboardDataError.code);
      setIsErrorToastVisible(true);
    });
  };

  const fetchNewCartPurchaseData = (startDate, endDate, channel, shopId, cartPurchaseToggleId) => {
    setIsLoading([false, true, false]);
    if (channel.length === 0) {
      // 채널 선택 없음
      setNoData((prev) => {
        const newNoData = [...prev];
        newNoData[1] = true;
        return newNoData;
      });
      setIsLoading([false, false, false]);
      return;
    }
    const formattedStartDate = getFormattedDate(startDate);
    if (!endDate) return;
    const formattedEndDate = getFormattedDate(endDate);

    const cartPurchaseToggleParameter = cartPurchaseToggleOptions[cartPurchaseToggleId].value;

    fetchCartPurchaseData(
      formattedStartDate,
      formattedEndDate,
      channel,
      shopId,
      cartPurchaseToggleParameter,
    ).then((res) => {
      if (res.length === 0 || res[0].multiSeries[0].data.length === 0) {
        setNoData((prev) => {
          const newNoData = [...prev];
          newNoData[1] = true;
          return newNoData;
        });
        updateDashboardData('lineL', res);
      } else {
        setNoData((prev) => {
          const newNoData = [...prev];
          newNoData[1] = false;
          return newNoData;
        });
        // check missing dates first
        const filledMultiseries = fillMultiSeriesMissingDates(res[0].multiSeries);
        const filledLineL = [{ ...res[0], multiSeries: filledMultiseries }];
        updateDashboardData('lineL', filledLineL);
      }
      setIsLoading([false, false, false]);
    }).catch((error) => {
      handleSetErrorToastMessage(feCustomErrorCode.dashboardDataError.code);
      setIsErrorToastVisible(true);
    });
  };

  const fetchNewFunnelData = (startDate, endDate, channel, shopId, funnelToggleId) => {
    setIsLoading([false, false, true]);
    if (channel.length === 0) {
      // 채널 선택 없음
      setNoData((prev) => {
        const newNoData = [...prev];
        newNoData[2] = true;
        return newNoData;
      });
      setIsLoading([false, false, false]);
      return;
    }
    const formattedStartDate = getFormattedDate(startDate);
    if (!endDate) return;
    const formattedEndDate = getFormattedDate(endDate);

    const funnelToggleParameter = funnelToggleOptions[funnelToggleId].value;

    fetchFunnelData(
      formattedStartDate,
      formattedEndDate,
      channel,
      shopId,
      funnelToggleParameter,
    ).then((res) => {
      if (
        res.length === 0 ||
        res[0].series.data.length === 0 ||
        res[0].textDatas[0].value === null
      ) {
        setNoData((prev) => {
          const newNoData = [...prev];
          newNoData[2] = true;
          return newNoData;
        });
      }
      /* 퍼널 차트 에러 대비: 모든 데이터가 5 이하인 경우 로그 처리 모듈 에러 발생, 임시로 No Data 처리 */
      const tooSmallValues = res[0].series.data.filter((data) => data.y < 6);
      if (tooSmallValues.length >= 5) {
        setNoData((prev) => {
          const newNoData = [...prev];
          newNoData[2] = true;
          return newNoData;
        });
      }
      updateDashboardData('barL', res);
      setIsLoading([false, false, false]);
    }).catch((error) => {
      handleSetErrorToastMessage(feCustomErrorCode.dashboardDataError.code);
      setIsErrorToastVisible(true);
    });
  };

  const handleDownload = () => {
    const formattedStartDate = getFormattedDate(startDate);
    if (!endDate) return;
    const formattedEndDate = getFormattedDate(endDate);
    fetchDownloadData(formattedStartDate, formattedEndDate, shopId)
      .then((res) => {
        const url = URL.createObjectURL(
          new Blob([res], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          }),
        );
        const link = document.createElement('a');
        link.href = url;
        const fileName = `dashboard-${formattedStartDate}-${formattedEndDate}.xlsx`;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      })
      .catch((error) => {
        handleSetErrorToastMessage(feCustomErrorCode.dashboardDownloadError.code);
        setIsErrorToastVisible(true);
      });
  };

  const handleSetErrorToastMessage = (errorCode) => {
    if (!errorCode) {
      setErrorToastMessage('general.toast.fallbackError');
      return;
    }

    switch (errorCode) {
      case feCustomErrorCode.dashboardDataError.code:
        setErrorToastMessage(t(feCustomErrorCode.dashboardDataError.message));
        break;
      case feCustomErrorCode.dashboardDownloadError.code:
        setErrorToastMessage(t(feCustomErrorCode.dashboardDownloadError.message));
        break;
    }
  }

  return (
    <div className={dashboardStyle.Dashboard__Container}>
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
      {/* dashboard setting block */}
      <div className={dashboardStyle.Dashboard__ControlPanel}>
        <div className={dashboardStyle.Setting__Wrapper}>
          <div className={dashboardStyle.Setting__Date}>
            <p className='h6 fc-gray-600'>{t('dashboard.dateRange')}</p>
            <div className='spacing-8' />
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              setStartDate={setStartDate}
              setEndDate={setEndDate}
            />
          </div>
          <div className='spacing-24' />
          <div className={dashboardStyle.Setting__Channel}>
            <p className='h6 fc-gray-600'>{t('dashboard.channel')}</p>
            <div className='spacing-8' />
            <DropdownCheckbox
              options={channels}
              optionValues={channelValues}
              setOptionValues={setChannelValues}
              selectedChannels={selectedChannels}
              setSelectedChannels={setSelectedChannels}
            />
          </div>
        </div>
        <div className={dashboardStyle.Setting__DownloadCta} onClick={handleDownload}>
          <p className='h10 fc-gray-700 w-fit-content'>{t('dashboard.downloadData')}</p>
          <div className='spacing-4' />
          <img src='/img/units/icon-download.png' width={20} height={20} alt='icon-download' />
        </div>
      </div>
      <div className='spacing-24' />
      {/* db line graph small block */}
      <div className={dashboardStyle.DBLineGraphS__Container}>
        <div className={dashboardStyle.DBLineGraphS__Wrap}>
          <div className={dashboardStyle.DBLineGraphS__Body} style={{ width: '342px' }}>
            <LGSChart1
              isLoading={isLoading[0]}
              noData={noData[0]}
              data={dashboardData?.lineS}
              dbLineGraphSIdx={0}
              startDate={startDate}
              endDate={endDate}
            />
          </div>
          <div className='spacing-8' />
          <div className={dashboardStyle.DBLineGraphS__Body}>
            <LGSChart2
              isLoading={isLoading[0]}
              noData={noData[0]}
              data={dashboardData?.lineS}
              dbLineGraphSIdx={1}
              startDate={startDate}
              endDate={endDate}
            />
          </div>
          <div className='spacing-8' />
          <div className={dashboardStyle.DBLineGraphS__Body}>
            <LGSChart3
              isLoading={isLoading[0]}
              noData={noData[0]}
              data={dashboardData?.lineS}
              dbLineGraphSIdx={2}
              startDate={startDate}
              endDate={endDate}
            />
          </div>
        </div>
        <div className={dashboardStyle.DBLineGraphS__Wrap}>
          <div className={dashboardStyle.DBLineGraphS__Body}>
            <LGSChart4
              isLoading={isLoading[0]}
              noData={noData[0]}
              data={dashboardData?.lineS}
              dbLineGraphSIdx={3}
              startDate={startDate}
              endDate={endDate}
            />
          </div>
          <div className='spacing-8' />
          <div className={dashboardStyle.DBLineGraphS__Body}>
            <LGSChart5
              isLoading={isLoading[0]}
              noData={noData[0]}
              data={dashboardData?.lineS}
              dbLineGraphSIdx={4}
              startDate={startDate}
              endDate={endDate}
            />
          </div>
        </div>
      </div>
      <div className='spacing-24' />
      {/* db line graph large block */}
      <div className={dashboardStyle.DBGraphL__Container}>
        <div className={dashboardStyle.DBGraphL__Header}>
          <div className={dashboardStyle.DBGraphL__Header__TitleText}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <p className='h4 fc-gray-800'>{t('dashboard.purchaseAndCart')}</p>
            </div>
            <div className='spacing-4' />
            <CustomTooltip
              tipText={
                (partnerType === 'shopify' || partnerType === 'shopifyTest')
                  ? t('dashboard.purchaseAndCartTipforShopify')
                  : t('dashboard.purchaseAndCartTip')
              }
            />
          </div>
          <div className={dashboardStyle.DBGraphL__Header__TextToggle}>
            <div
              className={`${cartPurchaseToggleId === 0 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`}
              onClick={() => setCartPurchaseToggleId(0)}
            >
              <p className={`h8 ${cartPurchaseToggleId === 0 ? 'fc-gray-800' : 'fc-gray-500'}`}>
                {t(cartPurchaseToggleOptions[0].title)}
              </p>
              <div className='spacing-2' />
              <CustomTooltip tipText={t('dashboard.allTip')} />
            </div>
            <div className='spacing-8' />
            <div
              className={`${cartPurchaseToggleId === 1 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`}
              onClick={() => setCartPurchaseToggleId(1)}
            >
              <p className={`h8 ${cartPurchaseToggleId === 1 ? 'fc-gray-800' : 'fc-gray-500'}`}>
                {t(cartPurchaseToggleOptions[1].title)}
              </p>
              <div className='spacing-2' />
              <CustomTooltip tipText={t('dashboard.exploreTip')} />
            </div>
            <div className='spacing-8' />
            <div
              className={`${cartPurchaseToggleId === 2 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`}
              onClick={() => setCartPurchaseToggleId(2)}
            >
              <p className={`h8 ${cartPurchaseToggleId === 2 ? 'fc-gray-800' : 'fc-gray-500'}`}>
                {t(cartPurchaseToggleOptions[2].title)}
              </p>
              <div className='spacing-2' />
              <CustomTooltip tipText={t('dashboard.recommendTip')} />
            </div>
          </div>
        </div>
        <div className={dashboardStyle.DBGraphL__TextContainer}>
          {dbLineGraphLTextContents.map((title, key) => (
            <div key={key} className={dashboardStyle.DBGraphL__TextWrap}>
              <p className='h6 fc-gray-600 t-center-w100'>{title}</p>
              <div className='spacing-16' />
              {isLoading[1] ? (
                <img
                  src='/img/units/loading-ani-S.gif'
                  width={105}
                  height={30}
                  alt='loading-ani-S'
                />
              ) : (
                <p className='h3 fc-gray-800 t-center-w100'>
                  {noData[1]
                    ? 'No data'
                    : dashboardData?.lineL[0].textDatas[key].unitPosition === 'prefix'
                      ? `${dashboardData?.lineL[0].textDatas[key].unit}${getFormattedNumberValue(dashboardData?.lineL[0].textDatas[key].value)}`
                      : `${getFormattedNumberValue(dashboardData?.lineL[0].textDatas[key].value)}${dashboardData?.lineL[0].textDatas[key].unit}`}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className={dashboardStyle.DBGraphL__Body__line}>
          <CartNPurchaseChart
            isLoading={isLoading[1]}
            noData={noData[1]}
            data={dashboardData?.lineL}
            startDate={startDate}
            endDate={endDate}
          />
        </div>
        <div className={dashboardStyle.DBGraphL__Footer}>
          <div className={dashboardStyle.DBGraphL__Legend}>
            <div className={dashboardStyle.DBGraphL__Marker__cart} />
            <div className='spacing-8' />
            <p className='h7 fc-gray-700'>{t('dashboard.addToCartLabel')}</p>
          </div>
          <div className='spacing-8' />
          <div className={dashboardStyle.DBGraphL__Legend}>
            <div className={dashboardStyle.DBGraphL__Marker__purchase} />
            <div className='spacing-8' />
            <p className='h7 fc-gray-700'>{t('dashboard.purchaseLabel')}</p>
          </div>
        </div>
      </div>
      <div className='spacing-24' />
      {/* 퍼널 chart */}
      <div className={dashboardStyle.DBGraphL__Container}>
        <div className={dashboardStyle.DBGraphL__Header}>
          <div className={dashboardStyle.DBGraphL__Header__TitleText}>
            <p className='h4 fc-gray-800'>{t('dashboard.productFunnel')}</p>
            <div className='spacing-4' />
            <CustomTooltip tipText={t('dashboard.productFunnelTip')} />
          </div>
          <div className={dashboardStyle.DBGraphL__Header__TextToggle}>
            <div
              className={`${funnelToggleId === 0 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`}
              onClick={() => setFunnelToggleId(0)}
            >
              <p className={`h8 ${funnelToggleId === 0 ? 'fc-gray-800' : 'fc-gray-500'}`}>
                {t(funnelToggleOptions[0].title)}
              </p>
            </div>
            <div className='spacing-8' />
            <div
              className={`${funnelToggleId === 1 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`}
              onClick={() => setFunnelToggleId(1)}
            >
              <p className={`h8 ${funnelToggleId === 1 ? 'fc-gray-800' : 'fc-gray-500'}`}>
                {t(funnelToggleOptions[1].title)}
              </p>
            </div>
          </div>
        </div>
        <div className={dashboardStyle.DBGraphL__TextContainer}>
          {dbBarGraphLTextContents.map((content, key) => (
            <div key={key} className={dashboardStyle.DBGraphL__TextWrap}>
              <div className={dashboardStyle.DBGraphL__TitleWrap}>
                <p className='h6 fc-gray-600 t-center-w100'>{content.title}</p>
                <div className='spacing-4' />
                <CustomTooltip tipText={content.description} />
              </div>
              <div className='spacing-16' />
              {isLoading[2] ? (
                <img
                  src='/img/units/loading-ani-S.gif'
                  width={105}
                  height={30}
                  alt='loading-ani-S'
                />
              ) : (
                <p className='h3 fc-gray-800 t-center-w100'>
                  {noData[2]
                    ? 'No data'
                    : dashboardData?.barL[0].textDatas[key].unitPosition === 'prefix'
                      ? `${dashboardData?.barL[0].textDatas[key].unit}${getFormattedDecimalValue(dashboardData?.barL[0].textDatas[key].value, dashboardData?.barL[0].textDatas[key].decimalPlaces)}`
                      : `${getFormattedDecimalValue(dashboardData?.barL[0].textDatas[key].value, dashboardData?.barL[0].textDatas[key].decimalPlaces)}${dashboardData?.barL[0].textDatas[key].unit}`}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className={dashboardStyle.DBGraphL__Body__bar}>
          <FunnelChart
            isLoading={isLoading[2]}
            noData={noData[2]}
            data={dashboardData?.barL}
            startDate={startDate}
            endDate={endDate}
          />
        </div>
      </div>
    </div>
  );
};

const fillMultiSeriesMissingDates = (multiSeries) => {
  if (!multiSeries) return [];

  const allDates = new Set();
  multiSeries.forEach((series) => {
    series.data.forEach((entry) => allDates.add(entry.x));
  });

  const sortedDates = Array.from(allDates).sort((a, b) => new Date(a) - new Date(b));

  const filledSeries = multiSeries.map((series) => {
    const dataMap = new Map(series.data.map((entry) => [entry.x, entry.y]));
    const filledData = sortedDates.map((x) => ({
      x,
      y: dataMap.has(x) ? dataMap.get(x) : null,
    }));
    return { ...series, data: filledData };
  });

  return filledSeries;
};

export default Dashboard;
