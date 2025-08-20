import React, { useState } from 'react';
import style from '../../style/insights.module.css';

const RankTable = (props) => {
    const {
        featureId,
        rankTableList,
        currentOpenRankIdx,
        setCurrentOpenRankIdx,
        getOpenRankDetail,
        getRightSideTabDialogues,
        isRightSideTabOpen,
        setIsRightSideTabOpen,
        t,
    } = props;
    const [openRankDetail, setOpenRankDetail] = useState(null);

    const handleOpenRank = (rank) => {
        if (currentOpenRankIdx === rank) {
            setCurrentOpenRankIdx(0);
            setOpenRankDetail(null);
            return;
        }
        setCurrentOpenRankIdx(rank);
        setOpenRankDetail(getOpenRankDetail(rank));
    }

    const handleViewDetailedDialogues = (itemRank, summaryId) => {
        const dialogueDetails = getRightSideTabDialogues(featureId, itemRank, summaryId);
        setIsRightSideTabOpen(true);
    }

    return (
        <div className={style.RankTable__Wrap} key={featureId}>
            {
                rankTableList.map((item, index) => (
                    <React.Fragment key={`${featureId}-rank-${item.rank}`}>
                    <div 
                        className={`${currentOpenRankIdx === item.rank ? style.RankTable__Item__open : style.RankTable__Item__closed}`} 
                        key={`${featureId}-item-${item.rank}`}
                        onClick={() => handleOpenRank(item.rank)}
                    >
                        <div className={style.RankTable__Item__Column}>
                            <p className='h6 fc-gray-800'>{item.rank}</p>
                        </div>
                        <div className={style.RankTable__Item__Column}>
                            <p className='h7 fc-gray-800'>{item.productName}</p>
                        </div>
                        <div className={style.RankTable__Item__Column}>
                            <p className='h7 fc-gray-800'>{item.userCount}</p>
                        </div>
                        <div className={style.RankTable__Item__Column}>
                            <p className='h7 fc-gray-800'>{item.dialogueCount}</p>
                        </div>
                    </div>
                    {
                        currentOpenRankIdx === item.rank && (
                            <div className={style.RankTable__OpenDetail}>
                                <div className={style.RankTable__OpenDetail__Column}>
                                    <div className={style.RankTable__OpenDetail__Header}>
                                        <div className={style.RankTable__OpenDetail__Badge}>
                                            <p className='h8 fc-prim-800'>AI 요약</p>
                                        </div>
                                        <p className='h6 fc-gray-800'>고객들은 이 상품에 대해 이런 걸 궁금해해요</p>
                                    </div>
                                    <div className='spacing-8' />
                                    <div className={style.RankTable__OpenDetail__SummaryWrap}>
                                    {
                                        openRankDetail?.agentSummary?.map((summary, index) => (
                                            <div 
                                                className={style.RankTable__OpenDetail__Clickable} 
                                                key={`${featureId}-clickable-${item.rank}-${index}`}
                                                onClick={() => handleViewDetailedDialogues(item.rank, summary.id)}
                                            >
                                                <p className='h7 fc-white'>{summary.summary}</p> 
                                            </div>
                                        ))
                                    }
                                    </div>
                                </div>
                                <div className={style.RankTable__OpenDetail__Column}>
                                    <div className={style.RankTable__OpenDetail__Header}>
                                        <div className={style.RankTable__OpenDetail__Badge}>
                                            <p className='h8 fc-prim-800'>AI 제안</p>
                                        </div>
                                        <p className='h6 fc-gray-800'>이런 액션은 어때요?</p>
                                    </div>
                                    <div className='spacing-8' />
                                    <div className={style.RankTable__OpenDetail__SummaryWrap}>
                                    {
                                        openRankDetail?.agentSummary?.map((summary, index) => (
                                            <div 
                                                className={style.RankTable__OpenDetail__NonClickable} 
                                                key={`${featureId}-nonClickable-${item.rank}-${index}`}
                                            >
                                                <p className='h7 fc-gray-800'>{summary.suggestion}</p> 
                                            </div>
                                        ))
                                    }
                                    </div>
                                </div>
                            </div>
                        )
                    }
                    </React.Fragment>
                ))
            }
        </div>
    );
};

export default RankTable;