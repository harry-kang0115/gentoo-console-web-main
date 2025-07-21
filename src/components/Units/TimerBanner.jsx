import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import unitStyle from '../../style/units.module.css';
import { useTranslation, Trans } from 'react-i18next';
import ZendeskController from '../ZendeskController';
import axios from 'axios';

export const TimerBanner = (props) => {
  const { userAccessLevel, initializeState } = props;
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isHover, setIsHover] = useState(false);
  const [isExp, setIsExp] = useState(false);

  if (userAccessLevel > 0) {
    console.log('TimerBanner userAccessLevel > 0', userAccessLevel);
    
    return;
  }

  if (initializeState < 2) {
    return;
    {
      /* <div className={unitStyle.TimerBanner__Container}>
        <div className={unitStyle.TimerBanner__Training__Box}>
          <div className={unitStyle.TimerBanner__Training__Title}>
            <img
              src='/img/units/onboard-modeling-badge.png'
              width={78}
              height={21}
              alt='onboard-modeling-badge'
            />
            <div className='spacing-8' />
            <p className='h8 fc-gray-700' style={{ textAlign: 'center' }}>
              {t('timebanner.status')}
            </p>
          </div>
          <div className='spacing-8' />
          <p className='h12 fc-gray-600' style={{ textAlign: 'center' }}>
            {t('timebanner.desc')}
          </p>
          <div className='spacing-12' />
          <div className={unitStyle.TimerBanner__Training__Gif}>
            <img src='/img/units/loading-ani-S.gif' width={81} height={23} alt='loading-ani-S' />
          </div>
        </div>
      </div> */
    }
  }

  if (userAccessLevel === 0 && initializeState > 1) {
    return (
      <div
        onMouseOver={() => {
          setIsHover(true);
        }}
        onMouseLeave={() => {
          setIsHover(false);
        }}
        className={unitStyle.TimerBanner__Container}
      >
        {isHover && !isExp ? (
          // <div
          //   className={unitStyle.TimerBanner__Trial__Box__Hover}
          // >
          <button
            type='button'
            // className={unitStyle.TimerBanner__Trial__CtaBtn}
            className={unitStyle.TimerBanner__Trial__Box__Hover}
            onClick={() => navigate('/setting/plans')}
          >
            <p className='h6 fc-white'>{t('timebanner.startSubscription')}</p>
          </button>
        ) : (
          // </div>
          <div className={unitStyle.TimerBanner__Trial__Box}>
            {/* <div className={unitStyle.TimerBanner__Trial__Title}> */}
            {/* <div className={unitStyle.TimerBanner__Trial__Label}>
                <p className='h14 fc-gray-800'>{t('timebanner.title')}</p>
              </div>
              <div className='spacing-8' /> */}
            {/* <p className='h8 fc-gray-700'>{t('timebanner.trial')}</p> */}
            <TimeProgress setIsExp={setIsExp} />
            {/* </div> */}
          </div>
        )}
        {/* <div className='spacing-8' />
          <button
            type='button'
            className={unitStyle.TimerBanner__Trial__CtaBtn}
            onClick={() => navigate('/setting/plans')}
          >
            <p className='h8 fc-white'>{t('timebanner.startSubscription')}</p>
          </button> */}
        {/* <div className='spacing-8' />
          <ZendeskController /> */}
      </div>
    );
  }
};

const TimeProgress = (props) => {
  const { setIsExp } = props;
  const [percentage, setPercentage] = useState();
  const [remainingDay, setRemainingDay] = useState();
  const expirationTime = sessionStorage.getItem('expirationTime');
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    const time = new Date(expirationTime);
    const now = new Date();
    const totalDuration = 7 * 24 * 60 * 60 * 1000; // 7일을 밀리초로 변환
    const remainingTime = time - now;
    setRemainingDay(remainingTime < 0 ? 0 : Math.floor(remainingTime / (24 * 60 * 60 * 1000)));

    if (remainingTime <= 0) {
      setPercentage(0);
      sessionStorage.setItem('isExp', true);
      setIsExp(true);
    } else {
      const percent = (remainingTime / totalDuration) * 100;
      setPercentage(percent.toFixed(2)); // 소수점 두 자리까지 표시
      sessionStorage.setItem('isExp', false);
      setIsExp(false);
    }
  }, []);

  return (
    <>
      {percentage > 0 ? (
        <>
          <p className='h11 fc-gray-600'>
            <Trans
              i18nKey='timebanner.remainingDays'
              components={{ 1: <span className='h11 fc-prim-900' /> }}
              values={{
                remainingDay:
                  remainingDay === 1 ? `1${t('units.day')}` : `${remainingDay}${t('units.days')}`,
              }}
            />
          </p>
          <div className='spacing-8' />
          <div className={unitStyle.TimeProgress__Container}>
            <div className={unitStyle.TimeProgress__Bar} style={{ width: `${percentage}%` }} />
          </div>
          <div className='spacing-16' />
          <p className='h11 fc-gray-600'>사용량</p>
          <div className={unitStyle.TimeProgress__Container}>
            <div className={unitStyle.TimeProgress__Bar} style={{ width: `${percentage}%` }} />
          </div>
        </>
      ) : (
        <>
          <p className='h11 fc-gray-600'>{t('timebanner.expired')}</p>
          <div className='spacing-8' />
          <div
            className={unitStyle.TimerBanner__Trial__Box__Inside}
            onClick={() => navigate('/setting/plans')}
          >
            <p className='h8 fc-white'>{t('timebanner.startSubscription')}</p>
          </div>
        </>
      )}
    </>
  );
};
