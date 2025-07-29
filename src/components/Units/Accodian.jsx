import { useEffect, useState } from 'react';
import { customPromptDataInitial } from '../../data/promptData';
import unitsStyle from '../../style/units.module.css';
import { NoticeBannerSmall } from './NoticeBanner';
import { useTranslation } from 'react-i18next';

export const TopAccodian = (props) => {
  const {
    title,
    isBadgeText = true,
    badgeText = '',
    badgeIcon = '',
    ContentComp,
    subText,
    noticeBannerProps,
    compProps,
  } = props;
  const { t } = useTranslation();
  const arrowRightUrl = '/img/units/accodian_arrow_right.png';
  const arrowDownUrl = '/img/units/accodian_arrow_down.png';
  const isContentOpen = compProps.isContentOpen;
  const setIsContentOpen = compProps.setIsContentOpen;
  const isNoticeBannerVisible = noticeBannerProps?.isVisible || false;

  const openContents = () => {
    setIsContentOpen((prev) => !prev);
  };

  return (
    <div className={unitsStyle.Accodian__Container}>
      <div
        className={`${unitsStyle.Accodian__TopWrapper} pointer`}
        onClick={() => {
          openContents();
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
          {isNoticeBannerVisible && (
            <NoticeBannerSmall
              bannerType={noticeBannerProps?.bannerType}
              text={noticeBannerProps?.text}
            />
          )}
          <div className='spacing-32' />
          <img
            src={isContentOpen ? arrowDownUrl : arrowRightUrl}
            width={24}
            height={24}
            className='pointer'
            alt='pointer'
          />
        </div>
      </div>
      {isContentOpen && (
        <div className={unitsStyle.Accodian__BottomWrapper}>
          <ContentComp compProps={compProps} noticeBannerProps={noticeBannerProps} />
        </div>
      )}
    </div>
  );
};