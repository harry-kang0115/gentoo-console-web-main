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
    isFloatingButtonZoomActivated,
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
        <div style={{ 
          width: 'fit-content',
          height: isFloatingButtonZoomActivated ? 120 : isMobile ? 68 : 94,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        {
          isMobile ? (
            <div style={{
              padding: '8px 12px',
              backgroundColor: isGentooType ? '#222' : '#444',
              borderRadius: isGentooType ? '8px 0px 8px 8px' : '8px',
            }}>
                <p 
                    className={isFloatingButtonZoomActivated ? 'h9 fc-white' : 'h12 fc-white'}
                    style={{ maxWidth: isFloatingButtonZoomActivated ? 160 : 120  }}
                >
                    {t('deployPreviewShop.floatingText')}
                </p>
            </div>
          ) : (
            <div style={{
              padding: '12px 14px',
              backgroundColor: isGentooType ? '#222' : '#444',
              borderRadius: isGentooType ? '12px 0px 12px 12px' : '12px',
            }}>
                <p 
                    className={isFloatingButtonZoomActivated ? 'h6 fc-white' : 'h8 fc-white'}
                    style={{ maxWidth: isFloatingButtonZoomActivated ? 180 : 152, fontSize: isFloatingButtonZoomActivated ? 16 : 14 }}
                >
                    {t('deployPreviewShop.floatingText')}
                </p>
            </div>
          )
        }
        </div>
        {(!selectedAvatar?.floatingAsset || selectedAvatar?.floatingAsset.endsWith('.lottie')) ? (
          <DotLottieReact
            src={selectedAvatar?.floatingAsset || '/img/deployPreview/gentoo-floating.lottie'}
            autoplay={true}
            loop={true}
            style={{
              width: isFloatingButtonZoomActivated ? 120 : isMobile ? 68 : 94,
              height: isFloatingButtonZoomActivated ? 120 : isMobile ? 68 : 94,
              objectFit: 'contain',
              objectPosition: 'center',
            }}
          />
        ) : (
          <img
            src={selectedAvatar?.floatingAsset}
            alt='floating button'
            style={{
              width: isFloatingButtonZoomActivated ? 120 : isMobile ? 68 : 94,
              height: isFloatingButtonZoomActivated ? 120 : isMobile ? 68 : 94,
              objectFit: 'contain',
              objectPosition: 'center',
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
