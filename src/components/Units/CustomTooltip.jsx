import { useState } from "react";
import unitsStyle from '../../style/units.module.css';

const CustomTooltip = (props) => {
    const { tipText } = props;
    const [tipVisible, setTipVisible] = useState(false);

    const handleMouseEnter = () => {
        setTipVisible(true);
    }

    const handleMouseLeave = () => {
        setTipVisible(false);
    }

    return (
        <div className={unitsStyle.CustomTooltip__Wrap}>
            <div className={unitsStyle.CustomTooltip__Icon} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
                <img src="/img/units/tooltip-question-mark.png" width={20} height={20} padding={4} />
            </div>
            {
                tipVisible ?
                <div className={unitsStyle.CustomTooltip__TipBox}>
                    <p className='h10 fc-gray-300' style={{ textAlign: 'start', whiteSpace: 'pre-wrap'}}>
                        {tipText}
                    </p>
                </div> :
                null
            }
        </div>
    )
}

export default CustomTooltip;