import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { PositionRangeInput } from '@/features/designMode/components/AgentCustomSet';
import floatingStyle from '../styles/floatingCustom.module.scss';
import agentStyle from '../styles/agentCustom.module.scss';
import type { CSSProperties } from 'react';
import type { Avatar } from '@/features/designMode/types/designMode.types';

export const FloatingCustom = (props: any) => {
  const {
    isMobile,
    setIsMobile,
    fbPos,
    mobileFbPos,
    deployedPositions,
    setFbPos,
    setMobileFbPos,
    openDeployPreviewWindow,
    avatarList,
    selectedAvatarId,
    isFloatingButtonVisiblityToggleActive,
    t
  } = props;

  const renderFloatingButton = () => {
    if (!isFloatingButtonVisiblityToggleActive) {
      return null;
    }

    const currentPos = isMobile ? mobileFbPos : fbPos;
    const selectedAvatar = avatarList?.find((avatar: Avatar) => avatar.avatarId === selectedAvatarId);
    const isGentooType = selectedAvatar?.type === 'GENTOO';

    return (
      <div
        className={isMobile ? floatingStyle.FloatingCustom__FbPos__FbImg__mo : floatingStyle.FloatingCustom__FbPos__FbImg__dt}
        style={{
          '--fb-pos-bottom': currentPos.bottom,
          '--fb-pos-right': currentPos.right,
        } as CSSProperties}
      >
        <img
          src={
            isGentooType
              ? t(isMobile ? 'imgSrc.widgetSet.floatingBubbleMobile' : 'imgSrc.widgetSet.floatingBubble')
              : t(isMobile ? 'imgSrc.widgetSet.floatingBubbleMobileGray' : 'imgSrc.widgetSet.floatingBubbleGray')
          }
          width={isMobile ? 105 : 135}
          height={isMobile ? 46.5 : isGentooType ? 48 : 57}
          style={isMobile ? { paddingBottom: '3px' } : { paddingBottom: isGentooType ? '4px' : '13px' }}
          alt={isMobile ? 'mobile floating button' : 'desktop floating button'}
        />
        {(!selectedAvatar?.floatingAsset || selectedAvatar?.floatingAsset.endsWith('.lottie')) ? (
          <DotLottieReact
            src={selectedAvatar?.floatingAsset || '/img/deployPreview/gentoo-floating.lottie'}
            autoplay={true}
            loop={true}
            style={{
              width: isMobile ? 51 : 70,
              height: isMobile ? 51 : 70,
            }}
          />
        ) : (
          <img
            src={selectedAvatar?.floatingAsset}
            alt='floating button'
            style={{
              width: isMobile ? 51 : 70,
              height: isMobile ? 51 : 70,
            }}
          />
        )}
      </div>
    );
  };

  return (
    <>
    <div className={floatingStyle.FloatingCustom__FbPos__Container}>
      <div className={isMobile ? floatingStyle.FloatingCustom__FbPos__ScreenBg__mo : floatingStyle.FloatingCustom__FbPos__ScreenBg__dt}>
        <div className={isMobile ? floatingStyle.FloatingCustom__FbPos__AppScreen__mo : floatingStyle.FloatingCustom__FbPos__AppScreen__dt}>
          {renderFloatingButton()}
        </div>
      </div>
      <div className='spacing-48' />
      <div className={isFloatingButtonVisiblityToggleActive ? 
        floatingStyle.FloatingCustom__FbPos__ButtonSettingWrap__default : 
        floatingStyle.FloatingCustom__FbPos__ButtonSettingWrap__disabled}
      >
        <div className={floatingStyle.FloatingCustom__FbPos__TabGroup}>
          <div
            className={isMobile ? floatingStyle.FloatingCustom__FbPos__TabWrap__unselected : floatingStyle.FloatingCustom__FbPos__TabWrap__selected}
            onClick={() => {
              if (isMobile) {
                setIsMobile(false);
              }
            }}
          >
            <div className={isMobile ? floatingStyle.FloatingCustom__FbPos__Tab__unselected : floatingStyle.FloatingCustom__FbPos__Tab__selected}>
              <p className={isMobile ? 'h9 fc-gray-500' : 'h8 fc-prim-800'} style={{ textAlign: 'center' }}>
                {t('designMode.desktop')}
              </p>
            </div>
          </div>
          <div
            className={isMobile ? floatingStyle.FloatingCustom__FbPos__TabWrap__selected : floatingStyle.FloatingCustom__FbPos__TabWrap__unselected}
            onClick={() => {
              if (!isMobile) {
                setIsMobile(true);
              }
            }}
          >
            <div className={isMobile ? floatingStyle.FloatingCustom__FbPos__Tab__selected : floatingStyle.FloatingCustom__FbPos__Tab__unselected}>
              <p className={isMobile ? 'h8 fc-prim-800' : 'h9 fc-gray-500'} style={{ textAlign: 'center' }}>
                {t('designMode.mobile')}
              </p>
            </div>
          </div>
        </div>
        <div className='spacing-40' />
        <div className={floatingStyle.FloatingCustom__FbPos__ControlWrap}>
          <p className='h6 fc-gray-600'>{t('designMode.positionAdjust')}</p>
          <div className='spacing-20' />
          <PositionRangeInput
              label={t('designMode.horizontal')}
              axis='right'
              positions={isMobile ? mobileFbPos : fbPos}
              deployedPositions={isMobile ? deployedPositions[1] : deployedPositions[0]}
              setPositions={isMobile ? setMobileFbPos : setFbPos}
              disabled={false}
              max={isMobile ? 96 : 200}
          />
          <div className='spacing-24' />
          <PositionRangeInput
              label={t('designMode.vertical')}
              axis='bottom'
              positions={isMobile ? mobileFbPos : fbPos}
              deployedPositions={isMobile ? deployedPositions[1] : deployedPositions[0]}
              setPositions={isMobile ? setMobileFbPos : setFbPos}
              max={200}
          />
        </div>
        <div className='spacing-40' />
        <div className={agentStyle.AgentCustom__ButtonWrap}>
          <button
              type='button'
              className={floatingStyle.FloatingCustom__PreviewButton}
              onClick={openDeployPreviewWindow}
          >
              <p className='h8 fc-prim-800'>{t('designMode.preview')}</p>
              <img
                  src='/img/deployPreview/preview-open.png'
                  width={16}
                  height={16}
                  alt='preview-open'
              />
          </button>
        </div>
      </div>
    </div>
    <div className='spacing-12' />
    </>
  );
};
