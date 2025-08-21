import { useState } from 'react';
import style from '../../style/insights.module.css';
import DateRangePicker from '../Units/DateRangePicker';
import { useTranslation } from 'react-i18next';
import { getFormattedDate } from '../../apis/api/utils';
import { CustomTooltip } from '../Units/CustomTooltip';
import RankAccordion from './RankAccordion';
import { DropdownBasic } from '../Units/Dropdown';

const InsightsTest = () => {
    const { t } = useTranslation();
    const shopId = sessionStorage.getItem('sid');
    const [startDate, setStartDate] = useState(
        getFormattedDate(Date.now() - 7 * 24 * 60 * 60 * 1000),
    );
    const [endDate, setEndDate] = useState(getFormattedDate());
    const [selectedTab, setSelectedTab] = useState(0);   // 0: pdpProduct, 1: popularProduct, 2: tbc
    const [selectedFeature, setSelectedFeature] = useState('pdpProduct');
    
    const tabItemList = [
        {
            id: 0,
            name: t('insights.pdpProduct.title'),
            tooltip: t('insights.pdpProduct.tooltip'),
        },
        
        {
            id: 1,
            name: t('insights.popularProduct.title'),
            tooltip: t('insights.popularProduct.tooltip'),
        },
    ]

    const featureChannels = [
        { title: '상세 문의 상품 분석', value: 'pdpProduct' },
        { title: '인기 상품 분석', value: 'popularProduct' },
    ]

    // dummy data for now;
    const pdpProductRankTableList = [
        {
            rank: 1,
            productName: 'AAABB 상품',
            userCount: 250,
            dialogueCount: 300,
        },
        {
            rank: 2,
            productName: 'BBBCC 상품',
            userCount: 200,
            dialogueCount: 200,
        },
        {
            rank: 3,
            productName: 'CCCBB 상품',
            userCount: 150,
            dialogueCount: 100,
        },
        {
            rank: 4,
            productName: 'DDDCC 상품',
            userCount: 100,
            dialogueCount: 100,
        },
        {
            rank: 5,
            productName: 'EEEC 상품',
            userCount: 80,
            dialogueCount: 80,
        },
    ]

    // dummy query function for now;
    const getPdpProductRankDetail = (rank) => {
        return {
            rank: rank,
            productName: pdpProductRankTableList[rank - 1].productName,
            userCount: pdpProductRankTableList[rank - 1].userCount,
            dialogueCount: pdpProductRankTableList[rank - 1].dialogueCount,
            agentSummary: [
                {
                    id: 0,
                    summary: 'AAABB 상품은 언제 재입고 될까?',
                    suggestion: '재입고 예정일을 상단 배너로 노출하기'
                },
                {
                    id: 1,
                    summary: '구성요소 중 BCD는 인체에 무해한 재질인가?',
                    suggestion: '상품 상세 페이지에 재질 정보 강조하기'
                },
                {
                    id: 2,
                    summary: '할인 혜택 적용 기간이 언제까지야?',
                    suggestion: '남은 할인 혜택 적용 기간을 보여주기'
                },
                {
                    id: 3,
                    summary: '이것과 비슷한 상품 중 가격대가 더 저렴한 상품이 있나?',
                    suggestion: '비슷한 상품 중 가격대가 더 저렴한 상품 추천하기'
                },
            ]
        }
    }

    // helper functions
    const handleDownload = () => {
        console.log('download');
    }

    const handleTabClick = (id) => {
        setSelectedTab(id);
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
            <div className='spacing-32' />
            <div className={style.Insights__ContentsWrap}>
                <div className={style.Insights__Content__Header}>
                    <p className='h4 fc-gray-800'>{tabItemList[selectedTab].name}</p>
                    <CustomTooltip tipText={tabItemList[selectedTab].tooltip} />
                </div>
                <div className='spacing-64' />
                <RankAccordion />
            </div>
        </div>
    );
};

export default InsightsTest;