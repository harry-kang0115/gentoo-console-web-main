import { useState, useRef, useEffect } from "react";
import unitsStyle from '../../style/units.module.css';
import ReactDOM from 'react-dom';

export const CustomTooltip = (props) => {
    const { tipText } = props;
    const [tipVisible, setTipVisible] = useState(false);
    const iconRef = useRef(null);

    const handleMouseEnter = () => {
        setTipVisible(true);
    }

    const handleMouseLeave = () => {
        setTipVisible(false);
    }

    useEffect(() => {
        const handleScroll = () => {
            setTipVisible(false);
        };

        window.addEventListener('scroll', handleScroll, true);

        return () => {
            window.removeEventListener('scroll', handleScroll, true);
        };
    }, []);

    const TipBox = () => {
        if (!iconRef.current) return null;
        
        const rect = iconRef.current.getBoundingClientRect();
        return ReactDOM.createPortal(
            <div 
                className={unitsStyle.CustomTooltip__TipBox}
                style={{
                    position: 'fixed',
                    top: `${rect.bottom}px`,
                    left: `${rect.left + rect.width/2}px`,
                    transform: 'translateX(calc(-50% + 12px))'
                }}
            >
                <p className='h10 fc-gray-300' style={{ textAlign: 'start', whiteSpace: 'pre-wrap'}}>
                    {tipText}
                </p>
            </div>,
            document.body
        );
    };

    return (
        <div className={unitsStyle.CustomTooltip__Wrap}>
            <div 
                ref={iconRef}
                className={unitsStyle.CustomTooltip__Icon} 
                onMouseEnter={handleMouseEnter} 
                onMouseLeave={handleMouseLeave}
            >
                <img src="/img/units/tooltip-question-mark.png" width={20} height={20} padding={4} />
            </div>
            {tipVisible && <TipBox />}
        </div>
    )
}

export const CustomRefreshTooltip = (props) => {
    const { tipText, isGenerating } = props;
    const [tipVisible, setTipVisible] = useState(false);

    const handleMouseEnter = () => {
        setTipVisible(true);
    }

    const handleMouseLeave = () => {
        setTipVisible(false);
    }

    return (
        <div className={unitsStyle.CustomTooltip__Wrap} style={{width: '28px', height: '28px'}}>
            {
                isGenerating ?
                <img src='/img/units/spinner_28px.gif' width={28} height={28} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} style={{cursor: 'default'}}/> :
                <img src='/img/units/refresh-default.png' width={28} height={28} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} style={{cursor: 'pointer'}}/>
            }
            {
                tipVisible ?
                <div className={unitsStyle.CustomTooltip__RefreshTipBox}>
                    <p className='h12 fc-gray-300' style={{ textAlign: 'start', whiteSpace: 'pre-wrap'}}>
                        {tipText}
                    </p>
                </div> :
                null
            }
        </div>
    )
}