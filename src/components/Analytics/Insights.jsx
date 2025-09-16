import { use, useEffect, useState } from 'react';
import style from '../../style/insights.module.css';
import DateRangePicker from '../Units/DateRangePicker';
import { useTranslation } from 'react-i18next';
import { getFormattedDate } from '../../apis/api/utils';
import PdpProductInsight from './PdpProductInsight';
import { DropdownBasic } from '../Units/Dropdown';
import { CustomTooltip } from '../Units/CustomTooltip';
import { usePostHogTracking } from '../../hooks/usePostHogTracking';

const Insights = () => {
    const { t } = useTranslation();
    const { trackPageView, trackEvent } = usePostHogTracking();
    const ONE_DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
    const INSIGHT_FEATURE_VALUE_LIST = ['pdpProduct'];
    const [startDate, setStartDate] = useState(
        getFormattedDate(Date.now() - 8 * ONE_DAY_IN_MILLISECONDS, 'iso'),
    );
    const [endDate, setEndDate] = useState(getFormattedDate(Date.now() - ONE_DAY_IN_MILLISECONDS, 'iso'));
    const [selectedFeature, setSelectedFeature] = useState(INSIGHT_FEATURE_VALUE_LIST[0]);

    const featureChannels = [
        { 
            title: t('insights.pdpProduct.title'), 
            value: INSIGHT_FEATURE_VALUE_LIST[0], 
            tooltip: t('insights.pdpProduct.tooltip') 
        },
        /* { title`: '인기 상품 분석', value: 'popularProduct', tooltip: t('insights.popularProduct.tooltip') }, */
    ]

    // dummy
    const downloadInsight = () => {
        console.log('download');
    }
    
    useEffect(() => {
        trackPageView?.('insights');
    }, [trackPageView]);

    useEffect(() => {
        if (startDate && endDate) {
            trackEvent?.('insights_date_range_changed', {
                    feature_type: selectedFeature,
                    start_date: startDate,
                    end_date: endDate,
                });
        }
    }, [startDate, endDate]);

    return (
        <div className={style.Insights__Container}>
            <div className={style.Insights__ControlPanel}>
                <div className={style.Insights__ControlPanel__Wrapper}>
                    <div className={style.Insights__ControlPanel__Date}>
                        <p className='h6 fc-gray-600'>{t('insights.dateSetting')}</p>
                        <div className='spacing-8' />
                        <DateRangePicker
                            startDate={startDate}
                            endDate={endDate}
                            setStartDate={setStartDate}
                            setEndDate={setEndDate}
                        />
                    </div>
                    <div className='spacing-24' />
                    <div className={style.Insights__ControlPanel__Channel}>
                        <p className='h6 fc-gray-600'>{t('insights.featureSelection')}</p>
                        <div className='spacing-8' />
                        <DropdownBasic
                            options={featureChannels.map((item) => item.title)}
                            selectedOption={featureChannels.findIndex((item) => item.value === selectedFeature)}
                            setSelectedOption={(idx) => setSelectedFeature(featureChannels[idx].value)}
                        />
                    </div>
                </div>
                {/* <div 
                    className={style.Insights__ControlPanel__DownloadCta} 
                    onClick={downloadInsight}
                >
                    <p className='h10 fc-gray-700 w-fit-content'>{t('insights.downloadData')}</p>
                    <div className='spacing-4' />
                    <img src='/img/units/icon-download.png' width={20} height={20} alt='icon-download' />
                </div> */}
            </div>
            <div className='spacing-32' />
            <div className={style.Insights__ContentsWrap}>
                <div className={style.Insights__Content__Header}>
                    <p className='h4 fc-gray-800'>
                        {featureChannels.find((item) => item.value === selectedFeature)?.title}
                    </p>
                    <div className={style.Insights__BetaBadge}>
                        <p className='h9 fc-prim-800'>Beta</p>
                    </div>
                    <CustomTooltip tipText={featureChannels.find((item) => item.value === selectedFeature)?.tooltip} />
                </div>
                <div className='spacing-16' />
                <PdpProductInsight 
                    startDate={startDate}
                    endDate={endDate}
                />
            </div>
        </div>
    );
};

export default Insights;