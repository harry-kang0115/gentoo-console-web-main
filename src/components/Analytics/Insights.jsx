import { useState } from 'react';
import style from '../../style/insights.module.css';
import DateRangePicker from '../Units/DateRangePicker';
import { useTranslation } from 'react-i18next';
import { getFormattedDate } from '../../apis/api/utils';
import { CustomTooltip } from '../Units/CustomTooltip';
import RankAccordion from './RankAccordion';
import { DropdownBasic } from '../Units/Dropdown';

const Insights = () => {
    const { t } = useTranslation();
    const [startDate, setStartDate] = useState(
        getFormattedDate(Date.now() - 7 * 24 * 60 * 60 * 1000),
    );
    const [endDate, setEndDate] = useState(getFormattedDate());
    const [selectedFeature, setSelectedFeature] = useState('pdpProduct');

    const featureChannels = [
        { title: '문의량 상위 상품 분석', value: 'pdpProduct', tooltip: t('insights.pdpProduct.tooltip') },
        { title: '인기 상품 분석', value: 'popularProduct', tooltip: t('insights.popularProduct.tooltip') },
    ]

    // helper functions
    const handleDownload = () => {
        console.log('download');
    }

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
                        <p className='h6 fc-gray-600'>분석 기능 선택</p>
                        <div className='spacing-8' />
                        <DropdownBasic
                            options={featureChannels.map((item) => item.title)}
                            selectedOption={featureChannels.findIndex((item) => item.value === selectedFeature)}
                            setSelectedOption={(idx) => setSelectedFeature(featureChannels[idx].value)}
                        />
                    </div>
                </div>
                <div 
                    className={style.Insights__ControlPanel__DownloadCta} 
                    onClick={handleDownload}
                >
                    <p className='h10 fc-gray-700 w-fit-content'>{t('insights.downloadData')}</p>
                    <div className='spacing-4' />
                    <img src='/img/units/icon-download.png' width={20} height={20} alt='icon-download' />
                </div>
            </div>
            <div className='spacing-40' />
            <div className={style.Insights__ContentsWrap}>
                <div className={style.Insights__Content__Header}>
                    <p className='h4 fc-gray-800'>{featureChannels.find((item) => item.value === selectedFeature)?.title}</p>
                    {/* <CustomTooltip tipText={featureChannels.find((item) => item.value === selectedFeature)?.tooltip} /> */}
                </div>
                <div className='spacing-24' />
                <RankAccordion />
            </div>
        </div>
    );
};

export default Insights;