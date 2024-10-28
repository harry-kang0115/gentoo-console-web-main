import { useEffect, useState } from 'react';
import unitStyle from '../../style/units.module.css';


const TimeProgress = () => {
    const [percentage, setPercentage] = useState();
    // const activatedTime = sessionStorage.getItem('at');

    useEffect(() => {
        const time = new Date('2024-10-27T04:30:37.761Z');
        const now = new Date();
        const elapsedTime = now - time;
        const totalDuration = 7 * 24 * 60 * 60 * 1000; // 7일을 밀리초로 변환
        const remainingTime = totalDuration - elapsedTime;

        if (remainingTime <= 0) {
            setPercentage(100);
        } else {
            const percent = (remainingTime / totalDuration) * 100;
            setPercentage(percent.toFixed(2)); // 소수점 두 자리까지 표시
        }
    }, [])

    return (
        <>
            <div className={unitStyle.TimeProgress__Container}>
                <div className={unitStyle.TimeProgress__Bar} style={{ width: `${percentage}%` }} />
            </div>
            <div className='spacing-8' />
            <p className='h12 fc-prim-800'>체험 기간이 7일 남았습니다</p>
        </>
    )
}

export default TimeProgress;