import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import unitStyle from '../../style/units.module.css';
import { useTranslation, Trans } from 'react-i18next';
import { fetchCurrentPlanStatus } from '../../apis/api/usage/api';

const TRIAL_PERIOD_DAYS = 14;
const MILLISECONDS_IN_A_DAY = 24 * 60 * 60 * 1000;
const INITIAL_PLAN_AMOUNT = 1;

export const TimerBanner = (props) => {
  const { userAccessLevel, initializeState } = props;
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isHover, setIsHover] = useState(false);
  const [isExp, setIsExp] = useState(false);
  const shopId = sessionStorage.getItem('sid');
  const [currentPlanStatus, setCurrentPlanStatus] = useState({
    remainAmount: INITIAL_PLAN_AMOUNT,
    totalAmount: INITIAL_PLAN_AMOUNT,
    planType: '',
    billingCycle: '',
  });
  const remainUsagePercentage =
    currentPlanStatus.totalAmount > 0
      ? (currentPlanStatus.remainAmount / currentPlanStatus.totalAmount) * 100
      : 0;

  // Debug logging for plan status
  console.log('TimerBanner Plan Status:', {
    currentPlanStatus,
    remainUsagePercentage,
    totalAmount: currentPlanStatus.totalAmount,
    remainAmount: currentPlanStatus.remainAmount
  });

  useEffect(() => {
    if (shopId) {
      const getCurrentPlanStatus = async () => {
        try {
          const res = await fetchCurrentPlanStatus(shopId);
          setCurrentPlanStatus(res);
        } catch (error) {
          console.error('Error in getCurrentPlanStatus:', error);
        }
      };
      getCurrentPlanStatus();
    }
  }, [shopId]);

  if (userAccessLevel > 0) {
    return (
      <div className={unitStyle.TimerBanner__Trial__Box}>
        <p className='h11 fc-gray-600'>
          <Trans
            i18nKey='timebanner.remainingUsage'
            components={{ 1: <span className='h11 fc-prim-900' /> }}
            values={{ remainingUsage: `${remainUsagePercentage.toFixed(0)}%` }}
          />
        </p>
        <div className='spacing-8' />
        <div className={unitStyle.TimeProgress__Container}>
          <div
            className={unitStyle.TimeProgress__Bar}
            style={{
              width: `${remainUsagePercentage}%`,
            }}
          />
        </div>
      </div>
    );
  }

  if (initializeState < 2) {
    return;
  }

  const isTrial = userAccessLevel === 0 && initializeState > 1;
  if (isTrial) {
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
          <button
            type='button'
            className={unitStyle.TimerBanner__Trial__Box__Hover}
            onClick={() => navigate('/setting/plans')}
          >
            <p className='h6 fc-white'>{t('timebanner.startSubscription')}</p>
          </button>
        ) : (
          <div className={unitStyle.TimerBanner__Trial__Box}>
            <TrialProgress
              setIsExp={setIsExp}
              remainUsagePercentage={remainUsagePercentage}
            />
          </div>
        )}
      </div>
    );
  }
};

const TrialProgress = (props) => {
  const { setIsExp, remainUsagePercentage } = props;
  const [percentage, setPercentage] = useState();
  const [remainingDay, setRemainingDay] = useState();
  const expirationTime = sessionStorage.getItem('expirationTime');
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    const time = new Date(expirationTime);
    const now = new Date();
    const totalDuration = TRIAL_PERIOD_DAYS * MILLISECONDS_IN_A_DAY;
    const remainingTime = time - now;
    setRemainingDay(remainingTime < 0 ? 0 : Math.floor(remainingTime / MILLISECONDS_IN_A_DAY));

    // Debug logging
    console.log('TimerBanner Debug:', {
      expirationTime,
      parsedTime: time.toISOString(),
      currentTime: now.toISOString(),
      remainingTime,
      remainUsagePercentage,
      timeExpired: remainingTime <= 0,
      usageExpired: remainUsagePercentage <= 0,
      willExpire: remainingTime <= 0 || remainUsagePercentage <= 0
    });

    if (remainingTime <= 0 || remainUsagePercentage <= 0) {
      setPercentage(0);
      sessionStorage.setItem('isExp', true);
      setIsExp(true);
    } else {
      const percent = (remainingTime / totalDuration) * 100;
      setPercentage(percent.toFixed(2));
      sessionStorage.setItem('isExp', false);
      setIsExp(false);
    }
  }, [remainUsagePercentage]);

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
          <p className='h11 fc-gray-600'>
            <Trans
              i18nKey='timebanner.remainingUsage'
              components={{ 1: <span className='h11 fc-prim-900' /> }}
              values={{ remainingUsage: `${remainUsagePercentage.toFixed(0)}%` }}
            />
          </p>
          <div className='spacing-8' />
          <div className={unitStyle.TimeProgress__Container}>
            <div
              className={unitStyle.TimeProgress__Bar}
              style={{
                width: `${remainUsagePercentage}%`,
              }}
            />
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
