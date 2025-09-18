import unitsStyle from '../../style/units.module.css';
import { NoticeBannerSmall } from './NoticeBanner';

export const TopAccodian = (props) => {
  const {
    title,
    isBadgeText = true,
    isFoldable = true,
    badgeText = '',
    badgeIcon = '',
    ContentComp,
    subText,
    headerRightCompProps,
    compProps,
  } = props;

  /* 
  headerRightCompProps: {
    type: 'none' | 'noticeBanner' | 'toggle',
    noticeBannerProps: {
      isVisible: boolean,
      setIsVisible: (isVisible: boolean) => void,
      bannerType: 'success' | 'warning' | string,
      text: string,
    } | null,
    toggleProps: {
      toggleText: string,
      isActive: boolean,
      setIsActive: (isActive: boolean) => void,
    } | null,
  }
  */
  const arrowRightUrl = '/img/units/accodian_arrow_right.png';
  const arrowDownUrl = '/img/units/accodian_arrow_down.png';
  const isContentOpen = compProps?.isContentOpen;
  const setIsContentOpen = compProps?.setIsContentOpen;
  const isNoticeBannerVisible = headerRightCompProps?.noticeBannerProps?.isVisible || false;

  const getHeaderRightCompBasedOnType = () => {
    switch (headerRightCompProps?.type) {
      case 'noticeBanner':
        return (<>
          {isNoticeBannerVisible && (
            <NoticeBannerSmall
              bannerType={headerRightCompProps?.noticeBannerProps?.bannerType}
              text={headerRightCompProps?.noticeBannerProps?.text}
            />
          )}
        </>);
      case 'toggle':
        return (<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'}}>
          <p className='h9 fc-gray-500'>
            {headerRightCompProps?.toggleProps?.toggleText}
          </p>
          <img 
            src={headerRightCompProps?.toggleProps?.isActive ? '/img/units/switch-active-on.png' : '/img/units/switch-active-off.png'} 
            alt='toggle' 
            width={50}
            height={30}
            onClick={() => headerRightCompProps?.toggleProps?.setIsActive(!headerRightCompProps?.toggleProps?.isActive)}
            style={{ cursor: 'pointer' }}
          />
        </div>);
      case 'none':
        return null;
      default:
        return null;
    }
  };

  return (
    <div className={unitsStyle.Accodian__Container}>
      <div
        className={`${unitsStyle.Accodian__TopWrapper} ${isFoldable ? 'pointer' : ''}`}
        onClick={() => {
          if (isFoldable) {
            setIsContentOpen((prev) => !prev);
          }
        }}
      >
        <div className={unitsStyle.Accodian__TopLeft}>
          <div className={unitsStyle.Accodian__BadgeWrapper}>
            {isBadgeText ? (
              <div className={unitsStyle.Accodian__TopBadge__primary}>
                <p className='h8 fc-gray-600'>{badgeText}</p>
              </div>
            ) : (
              <img src={badgeIcon} width={33} height={33} alt='badge' />
            )}
            <div className='spacing-12' />
            <p className='h4 fc-gray-700'>{title}</p>
          </div>
          {subText && (
            <div>
              <div className='spacing-12' />
              <p className='h7 fc-gray-600'>{subText}</p>
            </div>
          )}
        </div>
        <div className={unitsStyle.Accodian__TopRight}>
          {
            getHeaderRightCompBasedOnType()
          }
          {
            isFoldable && <>
            <div className='spacing-32' />
            <img
              src={isContentOpen ? arrowDownUrl : arrowRightUrl}
              width={24}
              height={24}
              className='pointer'
              alt='pointer'
            />
            </>
          }
        </div>
      </div>
      {(!isFoldable || isContentOpen) && (
        <div className={unitsStyle.Accodian__BottomWrapper}>
          <ContentComp 
            compProps={compProps} 
            accodianHeaderRightCompProps={headerRightCompProps} 
          />
        </div>
      )}
    </div>
  );
};