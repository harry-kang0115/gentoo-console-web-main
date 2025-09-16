import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import unitStyle from '../../style/units.module.css';
import { useTranslation, Trans } from 'react-i18next';
import { getCurrentUsageAndLimit } from '../../apis/api/usage/api';
import { useBillingStore } from '../../shared/store/billingStore';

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
  
  // Debug logging
  console.log('TimerBanner rendered with:', { userAccessLevel, initializeState, shopId });
  const { planBillingType, planType } = useBillingStore();
  const [currentUsageAndLimit, setCurrentUsageAndLimit] = useState({
    remainingUsageAmount: INITIAL_PLAN_AMOUNT,
    limitAmount: INITIAL_PLAN_AMOUNT,
  });
  const [remainingUsagePercentage, setRemainingUsagePercentage] = useState( currentUsageAndLimit.limitAmount > 0
    ? (currentUsageAndLimit.remainingUsageAmount / currentUsageAndLimit.limitAmount) * 100
    : 0);
  const [isUsageDataLoaded, setIsUsageDataLoaded] = useState(false);

  useEffect(() => {
    if (shopId) {
      const setCurrentUsageAndLimitAndPercentage = async () => {
        try {
          console.log('Fetching usage data...');
          const response = await getCurrentUsageAndLimit(shopId);
          const remainingUsageAmount = response.data?.usageAmount;
          const limitAmount = response.data?.limitAmount;
          console.log('Got usage data:', { remainingUsageAmount, limitAmount });
          setCurrentUsageAndLimit({ remainingUsageAmount, limitAmount });
          const newRemainingUsagePercentage = limitAmount > 0 ? (remainingUsageAmount / limitAmount) * 100 : 0;
          setRemainingUsagePercentage(newRemainingUsagePercentage);
          setIsUsageDataLoaded(true);
          console.log('Set isUsageDataLoaded to true');
        } catch (error) {
          console.error('Error in getCurrentPlanStatus:', error);
          // Set loaded to true even on error to prevent indefinite waiting
          setIsUsageDataLoaded(true);
        }
      };
      
      setCurrentUsageAndLimitAndPercentage();
    }
  }, [shopId]);

  console.log('Checking userAccessLevel > 0:', userAccessLevel > 0);
  if (userAccessLevel > 0) {
    console.log('Returning early - userAccessLevel > 0');
    return (
      <div className={unitStyle.TimerBanner__Trial__Box}>
        <p className='h11 fc-gray-600'>
          <Trans
            i18nKey='timebanner.remainingUsage'
            components={{ 1: <span className='h11 fc-prim-900' /> }}
            values={{ remainingUsage: `${remainingUsagePercentage.toFixed(0)}%` }}
          />
        </p>
        <div className='spacing-8' />
        <div className={unitStyle.TimeProgress__Container}>
          <div
            className={unitStyle.TimeProgress__Bar}
            style={{
              width: `${remainingUsagePercentage}%`,
            }}
          />
        </div>
      </div>
    );
  }

  console.log('Checking initializeState < 2:', initializeState < 2);
  if (initializeState < 2) {
    console.log('Returning early - initializeState < 2');
    return;
  }

  const isTrial = userAccessLevel === 0 && initializeState > 1;
  console.log('isTrial check:', { userAccessLevel, initializeState, isTrial });
  if (isTrial) {
    console.log('Rendering TrialProgress component');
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
              remainUsagePercentage={remainingUsagePercentage}
              isUsageDataLoaded={isUsageDataLoaded}
            />
          </div>
        )}
      </div>
    );
  }
};

const TrialProgress = (props) => {
  const { setIsExp, remainUsagePercentage, isUsageDataLoaded } = props;
  const [percentage, setPercentage] = useState();
  const [remainingDay, setRemainingDay] = useState();
  const expirationTime = sessionStorage.getItem('expirationTime');
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    // Don't update expiration status until we have actual usage data
    if (!isUsageDataLoaded) {
      return;
    }

    const time = new Date(expirationTime);
    const now = new Date();
    const totalDuration = TRIAL_PERIOD_DAYS * MILLISECONDS_IN_A_DAY;
    const remainingTime = time - now;
    setRemainingDay(remainingTime < 0 ? 0 : Math.floor(remainingTime / MILLISECONDS_IN_A_DAY));

    console.log('time', time);
    console.log('now', now);
    console.log('remainingTime', remainingTime);
    console.log('remainUsagePercentage', remainUsagePercentage);
    console.log('remainingTime <= 0 || remainUsagePercentage <= 0', remainingTime <= 0 || remainUsagePercentage <= 0);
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
  }, [remainUsagePercentage, isUsageDataLoaded]);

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
