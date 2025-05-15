import { useEffect, useState } from 'react';
import { LGSChart1, LGSChart2, LGSChart3, LGSChart4, LGSChart5, CartNPurchaseChart, FunnelChart } from './DashboardCharts';
import dashboardStyle from '../../style/dashboard.module.css';
import { DropdownCheckbox } from '../Units/Dropdown';
import DateRangePicker from '../Units/DateRangePicker';
import { fetchDashboardData, fetchCartPurchaseData, fetchFunnelData, fetchDownloadData } from '../../apis/api/indicators/api';
import { getFormattedNumberValue, getFormattedDecimalValue, getFormattedDate } from '../../apis/api/utils';
import { ConsoleFooterSpacer, ConsoleFooter } from '../Units/ConsoleFooter.jsx';
import { CustomTooltip } from '../Units/CustomTooltip';

const Dashboard = () => {
    const shopId = sessionStorage.getItem('sid');
    const [startDate, setStartDate] = useState(getFormattedDate(Date.now() - 7 * 24 * 60 * 60 * 1000));
    const [endDate, setEndDate] = useState(getFormattedDate());
    const channels = [{ title: '전체', value: 'all' }, { title: '모바일', value: 'mobile' }, { title: '웹', value: 'web' }];
    const [selectedChannels, setSelectedChannels] = useState([channels[0]]);
    const [channelValues, setChannelValues] = useState([true, true, true]);
    const [isLoading, setIsLoading] = useState([true, true, true]);
    const [dashboardData, setDashboardData] = useState();
    const [noData, setNoData] = useState([true, true, true]);
    const [cartPurchaseToggleId, setCartPurchaseToggleId] = useState(0);    // 0, 1, 2
    const [funnelToggleId, setFunnelToggleId] = useState(0);                // 0, 1

    const dbLineGraphLTextContents = ['장바구니 담기 상품 수', '장바구니 담기 금액', '구매 상품 수', '구매 상품 금액'];
    const dbBarGraphLTextContents = [{title: '채팅창 유입률', description: '젠투 노출 횟수 대비 채팅 유입 수'}, {title: '상품 클릭률', description: '대화 세션 수 대비 클릭 상품 수 (같은 상품을 여러 번 클릭해도 1회로 집계)'}, {title: '상품 구매율', description: '상품 클릭 수 대비 상품 구매수'}];

    const updateDashboardData = (key, newData) => {
        const deepCopiedData = structuredClone(newData);

        setDashboardData((prev) => ({
            ...prev,
            [key]: deepCopiedData,
        }));
        /* if (key === 'lineL') {
            setDbLineGraphLTextData(deepCopiedData[0].textDatas);
            console.log(dbLineGraphLTextData);
        } else if (key === 'barL') {
            setDbBarGraphLTextData(deepCopiedData[0].textDatas);
            console.log(dbBarGraphLTextData);
        } */
    }

    // 초기 데이터 로드
    useEffect(() => {
        const channelConcat = selectedChannels.map(channel => channel.value).join(',');
        fetchNewSettingData(startDate, endDate, channelConcat, shopId, cartPurchaseToggleId, funnelToggleId);
    }, []);

    // 날짜 or 채널 변경 시 데이터 로드
    useEffect(() => {
        const channelConcat = selectedChannels.map(channel => channel.value).join(',');
        fetchNewSettingData(startDate, endDate, channelConcat, shopId, cartPurchaseToggleId, funnelToggleId);
    }, [startDate, endDate, selectedChannels]);

    // 구매, 장바구니 차트 토글 시 데이터 로드
    useEffect(() => {
        const channelConcat = selectedChannels.map(channel => channel.value).join(',');
        fetchNewCartPurchaseData(startDate, endDate, channelConcat, shopId, cartPurchaseToggleId);
    }, [cartPurchaseToggleId]);

    // 퍼널 차트 토글 시 데이터 로드
    useEffect(() => {
        const channelConcat = selectedChannels.map(channel => channel.value).join(',');
        fetchNewFunnelData(startDate, endDate, channelConcat, shopId, funnelToggleId);
    }, [funnelToggleId]);

    const fetchNewSettingData = (startDate, endDate, channel, shopId, cartPurchaseToggleId, funnelToggleId) => {
        setIsLoading([true, true, true]);
        if (channel.length === 0) {     // 채널 선택 없음
            setNoData(() => [true, true, true]);
            setIsLoading([false, false, false]);
            return;
        }
        const formattedStartDate = getFormattedDate(startDate);
        if (!endDate) return;
        const formattedEndDate = getFormattedDate(endDate);

        const cartPurchaseToggleParameter = cartPurchaseToggleId === 0 ? 'total' : cartPurchaseToggleId === 1 ? 'pdp' : 'curated';
        const funnelToggleParameter = funnelToggleId === 0 ? 'session' : 'user';
        
        fetchDashboardData(formattedStartDate, formattedEndDate, channel, shopId, cartPurchaseToggleParameter, funnelToggleParameter)
            .then(res => {
                const newNoData = [false, false, false];
                if ((res[0].length===0) || (res[0][0].series.data.length === 0)) newNoData[0] = true;
                updateDashboardData('lineS', res[0]);
                if ((res[1].length === 0) || (res[1][0].multiSeries[0].data.length === 0)) {
                    newNoData[1] = true;
                    updateDashboardData('lineL', res[1]);
                } else {
                    newNoData[1] = false;
                    // check missing dates first
                    const filledMultiseries = fillMultiSeriesMissingDates(res[1][0].multiSeries);
                    const filledLineL = [{ ...res[1][0], multiSeries: filledMultiseries}]
                    updateDashboardData('lineL', filledLineL);
                }
                if ((res[2].length === 0) || (res[2][0].series.data.length === 0) || (res[2][0].textDatas[0].value === null)) {
                    newNoData[2] = true;
                }
                /* 퍼널 차트 에러 대비: 모든 데이터가 5 이하인 경우 로그 처리 모듈 에러 발생, 임시로 No Data 처리 */
                const tooSmallValues = res[2][0].series.data.filter(data => data.y < 6);
                if (tooSmallValues.length >= 5) {
                    newNoData[2] = true;
                }
                updateDashboardData('barL', res[2]);
                setNoData(newNoData);
                setIsLoading([false, false, false]);
            })
    }

    const fetchNewCartPurchaseData = (startDate, endDate, channel, shopId, cartPurchaseToggleId) => {
        setIsLoading([false, true, false]);
        if (channel.length === 0) {     // 채널 선택 없음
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

        const cartPurchaseToggleParameter = cartPurchaseToggleId === 0 ? 'total' : cartPurchaseToggleId === 1 ? 'pdp' : 'curated';
        
        fetchCartPurchaseData(formattedStartDate, formattedEndDate, channel, shopId, cartPurchaseToggleParameter)
            .then(res => {
                if ((res.length === 0) || (res[0].multiSeries[0].data.length === 0)) {
                    setNoData((prev) => {
                        const newNoData = [...prev];
                        newNoData[1] = true;
                        return newNoData;
                    })
                    updateDashboardData('lineL', res);
                } else {
                    setNoData((prev) => {
                        const newNoData = [...prev];
                        newNoData[1] = false;
                        return newNoData;
                    })
                    // check missing dates first
                    const filledMultiseries = fillMultiSeriesMissingDates(res[0].multiSeries);
                    const filledLineL = [{ ...res[0], multiSeries: filledMultiseries}]
                    updateDashboardData('lineL', filledLineL);
                }
                setIsLoading([false, false, false]);
            })
    }

    const fetchNewFunnelData = (startDate, endDate, channel, shopId, funnelToggleId) => {
        setIsLoading([false, false, true]);
        if (channel.length === 0) {     // 채널 선택 없음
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

        const funnelToggleParameter = funnelToggleId === 0 ? 'session' : 'user';

        fetchFunnelData(formattedStartDate, formattedEndDate, channel, shopId, funnelToggleParameter)
            .then(res => {
                if ((res.length === 0) || (res[0].series.data.length === 0) || (res[0].textDatas[0].value === null)) {
                    setNoData((prev) => {
                        const newNoData = [...prev];
                        newNoData[2] = true;
                        return newNoData;
                    })
                }
                /* 퍼널 차트 에러 대비: 모든 데이터가 5 이하인 경우 로그 처리 모듈 에러 발생, 임시로 No Data 처리 */
                const tooSmallValues = res[0].series.data.filter(data => data.y < 6);
                if (tooSmallValues.length >= 5) {
                    setNoData((prev) => {
                        const newNoData = [...prev];
                        newNoData[2] = true;
                        return newNoData;
                    })
                }
                updateDashboardData('barL', res);
                setIsLoading([false, false, false]);
            })
    }

    const handleDownload = () => {
        const formattedStartDate = getFormattedDate(startDate);
        if (!endDate) return;
        const formattedEndDate = getFormattedDate(endDate);
        fetchDownloadData(formattedStartDate, formattedEndDate, shopId)
            .then(res => {
                const url = URL.createObjectURL(
                    new Blob([res], {
                      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    })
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
    }
 
    return (
        <div className={dashboardStyle.Dashboard__Container}>
            {/* dashboard setting block */}
            <div className={dashboardStyle.Dashboard__ControlPanel}>
                <div className={dashboardStyle.Setting__Wrapper}>
                    <div className={dashboardStyle.Setting__Date}>
                        <p className='h6 fc-gray-600'>날짜 설정</p>
                        <div className='spacing-8'/>
                        <DateRangePicker 
                            startDate={startDate} 
                            endDate={endDate} 
                            setStartDate={setStartDate} 
                            setEndDate={setEndDate} 
                        /> 
                    </div>
                    <div className='spacing-24'/>
                    <div className={dashboardStyle.Setting__Channel}>
                        <p className='h6 fc-gray-600'>유입 채널</p>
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
                    <p className='h10 fc-gray-700 w-fit-content'>데이터 다운로드</p>
                    <div className='spacing-4'/>
                    <img src='/img/units/icon-download.png' width={20} height={20}/>
                </div>
            </div>
            <div className='spacing-24'/>
            {/* db line graph small block */}
            <div className={dashboardStyle.DBLineGraphS__Container}>
                <div className={dashboardStyle.DBLineGraphS__Wrap}>
                    <div className={dashboardStyle.DBLineGraphS__Body} style={{width: '342px'}}>
                        <LGSChart1 
                            isLoading={isLoading[0]} 
                            noData={noData[0]} 
                            data={dashboardData?.lineS} 
                            dbLineGraphSIdx={0} 
                            startDate={startDate} 
                            endDate={endDate}
                        />
                    </div>
                    <div className='spacing-8'/>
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
                    <div className='spacing-8'/>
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
                    <div className='spacing-8'/>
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
            <div className='spacing-24'/>
            {/* db line graph large block */}
            <div className={dashboardStyle.DBGraphL__Container}>
                <div className={dashboardStyle.DBGraphL__Header}>
                    <div className={dashboardStyle.DBGraphL__Header__TitleText}>
                        <p className='h4 fc-gray-800'>구매, 장바구니 건수</p>
                        <div className='spacing-4'/>
                        <CustomTooltip tipText={"비회원 상태에서 상품 탐색  후 로그인하여 장바구니 담기 또는 결제를 진행한 경우 성과로 집계되지만, 비회원 상태에서 장바구니 담기 또는 결제를 진행하면 집계되지 않음"} />
                    </div>
                    <div className={dashboardStyle.DBGraphL__Header__TextToggle}>
                        <div 
                            className={`${cartPurchaseToggleId === 0 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`} 
                            onClick={() => setCartPurchaseToggleId(0)}
                        >
                            <p className={`h8 ${cartPurchaseToggleId === 0 ? 'fc-gray-800' : 'fc-gray-500'}`}>전체</p>
                            <div className='spacing-2'/>
                            <CustomTooltip tipText={"상품 탐색 여정에서 젠투와의 대화 이후 발생한 구매 및 장바구니 담기 건수"} />
                        </div>
                        <div className='spacing-8'/>
                        <div 
                            className={`${cartPurchaseToggleId === 1 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`} 
                            onClick={() => setCartPurchaseToggleId(1)}
                        >
                            <p className={`h8 ${cartPurchaseToggleId === 1 ? 'fc-gray-800' : 'fc-gray-500'}`}>탐색</p>
                            <div className='spacing-2'/>
                            <CustomTooltip tipText={"사용자가 직접 선택한 상품 상세 페이지에서 젠투와 대화한 후 발생한 구매·장바구니 담기 건수"} />
                        </div>
                        <div className='spacing-8'/>
                        <div 
                            className={`${cartPurchaseToggleId === 2 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`} 
                            onClick={() => setCartPurchaseToggleId(2)}
                        >
                            <p className={`h8 ${cartPurchaseToggleId === 2 ? 'fc-gray-800' : 'fc-gray-500'}`}>추천</p>
                            <div className='spacing-2'/>
                            <CustomTooltip tipText={"젠투가 추천하여 진입한 상품 상세 페이지에서 발생한 구매·장바구니 담기 건수"} />
                        </div>
                    </div>
                </div>
                <div className={dashboardStyle.DBGraphL__TextContainer}>
                    {
                        dbLineGraphLTextContents.map((title, key) => (
                            <div key={key} className={dashboardStyle.DBGraphL__TextWrap}>
                                <p className='h6 fc-gray-600 t-center-w100'>{title}</p>
                                <div className='spacing-16'/>
                                {
                                    isLoading[1] ? (
                                        <img src='/img/units/loading-ani-S.gif' width={105} height={30}/>
                                    ) : (
                                        <p className='h3 fc-gray-800 t-center-w100'>
                                            {
                                                noData[1] ? `No data` :
                                                    (dashboardData?.lineL[0].textDatas[key].unitPosition === 'prefix' 
                                                    ? `${dashboardData?.lineL[0].textDatas[key].unit}${getFormattedNumberValue(dashboardData?.lineL[0].textDatas[key].value)}` 
                                                    : `${getFormattedNumberValue(dashboardData?.lineL[0].textDatas[key].value)}${dashboardData?.lineL[0].textDatas[key].unit}` )
                                            }
                                        </p>
                                    )
                                }
                            </div>
                        ))
                    }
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
                        <div className={dashboardStyle.DBGraphL__Marker__cart}/>
                        <div className='spacing-8'/>
                        <p className='h7 fc-gray-700'>총 장바구니 담기 건수</p>
                    </div>
                    <div className='spacing-8'/>
                    <div className={dashboardStyle.DBGraphL__Legend}>
                        <div className={dashboardStyle.DBGraphL__Marker__purchase}/>
                        <div className='spacing-8'/>
                        <p className='h7 fc-gray-700'>총 구매건수</p>
                    </div>
                </div>
            </div>
            <div className='spacing-24'/>
            {/* 퍼널 chart */}
            <div className={dashboardStyle.DBGraphL__Container}>
                <div className={dashboardStyle.DBGraphL__Header}>
                    <div className={dashboardStyle.DBGraphL__Header__TitleText}>
                        <p className='h4 fc-gray-800'>상품 탐색 퍼널</p>
                        <div className='spacing-4'/>
                        <CustomTooltip tipText={"사용자가 사이트를 방문해서 상품을 구매하기까지의 단계별 과정"} />
                    </div>
                    <div className={dashboardStyle.DBGraphL__Header__TextToggle}>
                        <div 
                            className={`${funnelToggleId === 0 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`} 
                            onClick={() => setFunnelToggleId(0)}
                        >
                            <p className={`h8 ${funnelToggleId === 0 ? 'fc-gray-800' : 'fc-gray-500'}`}>세션 단위</p>
                            {/* <div className='spacing-2'/>
                            <CustomTooltip tipText={"사용자가 사이트를 방문해서 일정 시간 동안 머무르며 활동한 단위"} /> */}
                        </div>
                        <div className='spacing-8'/>
                        <div 
                            className={`${funnelToggleId === 1 ? dashboardStyle.DBGraphL__Header__TextToggleItem__active : dashboardStyle.DBGraphL__Header__TextToggleItem__inactive}`} 
                            onClick={() => setFunnelToggleId(1)}
                        >
                            <p className={`h8 ${funnelToggleId === 1 ? 'fc-gray-800' : 'fc-gray-500'}`}>유저 단위</p>
                            {/* <div className='spacing-2'/>
                            <CustomTooltip tipText={"일정 기간 동안 사이트를 방문한 유저 기준 분석. 한 유저가 여러번 방문해도 1로 카운트"} /> */}
                        </div>
                    </div>
                </div>
                <div className={dashboardStyle.DBGraphL__TextContainer}>
                    {
                        dbBarGraphLTextContents.map((content, key) => (
                            <div key={key} className={dashboardStyle.DBGraphL__TextWrap}>
                                <div className={dashboardStyle.DBGraphL__TitleWrap}>
                                    <p className='h6 fc-gray-600 t-center-w100'>{content.title}</p>
                                    <div className='spacing-4'/>
                                    <CustomTooltip tipText={content.description} />
                                </div>
                                <div className='spacing-16'/>
                                {
                                    isLoading[2] ? (
                                        <img src='/img/units/loading-ani-S.gif' width={105} height={30}/>
                                    ) : (
                                        <p className='h3 fc-gray-800 t-center-w100'>
                                            {
                                                noData[2] ? `No data` :
                                                    (dashboardData?.barL[0].textDatas[key].unitPosition === 'prefix' 
                                                    ? `${dashboardData?.barL[0].textDatas[key].unit}${getFormattedDecimalValue(dashboardData?.barL[0].textDatas[key].value, dashboardData?.barL[0].textDatas[key].decimalPlaces)}` 
                                                    : `${getFormattedDecimalValue(dashboardData?.barL[0].textDatas[key].value, dashboardData?.barL[0].textDatas[key].decimalPlaces)}${dashboardData?.barL[0].textDatas[key].unit}` )
                                            }
                                        </p>
                                    )
                                }
                            </div>
                        ))
                    }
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
            <ConsoleFooterSpacer />
            <ConsoleFooter />
        </div>
    )
};

const fillMultiSeriesMissingDates = (multiSeries) => {
    if (!multiSeries) return [];

    const allDates = new Set();
    multiSeries.forEach(series => {
        series.data.forEach(entry => allDates.add(entry.x));
    });

    const sortedDates = Array.from(allDates).sort((a, b) => new Date(a) - new Date(b));

    const filledSeries = multiSeries.map(series => {
        const dataMap = new Map(series.data.map(entry => [entry.x, entry.y]));
        const filledData = sortedDates.map(x => ({
            x,
            y: dataMap.has(x) ? dataMap.get(x) : null
        }));
        return { ...series, data: filledData };
    });

    return filledSeries;
}

export default Dashboard