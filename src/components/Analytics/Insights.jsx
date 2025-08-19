import { useState } from 'react';
import style from '../../style/insights.module.css';
import DateRangePicker from '../Units/DateRangePicker';
import { useTranslation } from 'react-i18next';
import { getFormattedDate } from '../../apis/api/utils';
import { Toggle } from '../Units/Toggle';
import Prep from '../Prep';
import { CustomTooltip } from '../Units/CustomTooltip';

const Insights = () => {
    const { t } = useTranslation();
    const [startDate, setStartDate] = useState(
        getFormattedDate(Date.now() - 7 * 24 * 60 * 60 * 1000),
    );
    const [endDate, setEndDate] = useState(getFormattedDate());
    const [selectedRange, setSelectedRange] = useState(0);      // 0: 추천 상품 분석, 1: 대화 토픽 분석

    const rangeToggleItemList = [
        {
            id: 0,
            name: t('insights.rangeToggleItem.product'),
        },
        {
            id: 1,
            name: t('insights.rangeToggleItem.topic'),
        },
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
                        <p className='h6 fc-gray-600'>{t('insights.rangeToggle')}</p>
                        <div className='spacing-8' />
                        <Toggle 
                            itemList={rangeToggleItemList}
                            selectedItemId={selectedRange}
                            setSelectedItemId={setSelectedRange}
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
            <div className='spacing-24' />
            <div className={style.Insights__ContentsWrap}>
                {
                    selectedRange === 0 ? (
                        <>
                        <div className={style.Insights__Content__Container}>
                            <div className={style.Insights__Content__Header}>
                                <p className='h4 fc-gray-800'>{t('insights.popularProduct.title')}</p>
                                <CustomTooltip tipText={t('insights.popularProduct.tooltip')} />
                            </div>
                        </div>
                        <div className='spacing-24' />
                        <div className={style.Insights__Content__Container}>
                            <div className={style.Insights__Content__Header}>
                                <p className='h4 fc-gray-800'>{t('insights.pdpProduct.title')}</p>
                                <CustomTooltip tipText={t('insights.pdpProduct.tooltip')} />
                            </div>
                        </div>
                        </>
                    ) : (
                        <Prep 
                            bigText={t('insights.prep.bigText')}
                            smallText={t('insights.prep.smallText')}
                            betaBtn={false}
                        />
                    )
                }
            </div>
        </div>
    );
};

export default Insights;