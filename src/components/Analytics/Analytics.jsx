import anlStyle from '../../style/analytics.module.css';
import { KeywordList, KeywordModal } from './KeywordList';
import { TopCharts } from './TopCharts';
import '../../../node_modules/pikaday/css/pikaday.css';
import { Calendar } from '../Units/Calendar';
import { ProdBookmark } from './ProdBookmark';


const Analytics = () => {

    return (
        <div className={anlStyle.Analytics__Container}>
            <div className={anlStyle.Analytics__Header}>
                <div className={anlStyle.Analytics__Header__Tab__selected}>
                    <p className='h6 fc-prim-800'>젠투 에이전트 분석</p>
                </div>
                <div className={anlStyle.Analytics__Header__Blank} />
                <Calendar type="analytics"/>
            </div>
            <div className='spacing-32' />
            <div className={anlStyle.Analytics__Contents}>
                <TopCharts />
            </div>
            <div className='spacing-32' />
            <div className={anlStyle.Analytics__Contents}>
                <ProdBookmark />
            </div>
            <div className='spacing-32' />
            <div className={anlStyle.Analytics__Contents}>
                <KeywordList />
            </div>
        </div>
    )
}

export default Analytics