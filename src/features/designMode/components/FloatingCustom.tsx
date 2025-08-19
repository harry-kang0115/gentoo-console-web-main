import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { PositionRangeInput } from '@/features/designMode/components/AgentCustomSet';
import agentStyle from '../styles/agentCustom.module.scss';
import floatingStyle from '../styles/floatingCustom.module.scss';
import type { CSSProperties } from 'react';
import type { 
    FloatingCustomProps
} from '@/features/designMode/types/designMode.types';

export const FloatingCustom = (props: FloatingCustomProps) => {
  const {
    isMobile,
    fbPos,
    mobileFbPos,
    deployedPositions,
    setFbPos,
    setMobileFbPos,
    handleDtTabClick,
    handleMoTabClick,
    handlePreviewClick,
    handleDeployClick,
    deployBtnDisabled,
    avatarList,
    selectedAvatarId,
    partnerType,
    t
  } = props;

  const renderFloatingButton = () => {
    const currentPos = isMobile ? mobileFbPos : fbPos;
    const selectedAvatar = avatarList?.find((avatar) => avatar.avatarId === selectedAvatarId);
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
    <div>
      <div className={floatingStyle.FloatingCustom__FbPos__Container}>
        <div className={isMobile ? floatingStyle.FloatingCustom__FbPos__ScreenBg__mo : floatingStyle.FloatingCustom__FbPos__ScreenBg__dt}>
          <div className={isMobile ? floatingStyle.FloatingCustom__FbPos__AppScreen__mo : floatingStyle.FloatingCustom__FbPos__AppScreen__dt}>
            {renderFloatingButton()}
          </div>
        </div>
        <div className='spacing-48' />
        <div className={floatingStyle.FloatingCustom__FbPos__ButtonSettingWrap}>
          <div className={floatingStyle.FloatingCustom__FbPos__TabGroup}>
            <div
              className={isMobile ? floatingStyle.FloatingCustom__FbPos__TabWrap__unselected : floatingStyle.FloatingCustom__FbPos__TabWrap__selected}
              onClick={handleDtTabClick}
            >
              <div className={isMobile ? floatingStyle.FloatingCustom__FbPos__Tab__unselected : floatingStyle.FloatingCustom__FbPos__Tab__selected}>
                <p className={isMobile ? 'h9 fc-gray-500' : 'h8 fc-prim-800'} style={{ textAlign: 'center' }}>
                  {t('designMode.desktop')}
                </p>
              </div>
            </div>
            <div
              className={isMobile ? floatingStyle.FloatingCustom__FbPos__TabWrap__selected : floatingStyle.FloatingCustom__FbPos__TabWrap__unselected}
              onClick={handleMoTabClick}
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
        </div>
      </div>
      <div className='spacing-48' />
      <div className={agentStyle.AgentCustom__ButtonWrap}>
        <button
            type='button'
            className={floatingStyle.FloatingCustom__PreviewButton}
            onClick={handlePreviewClick}
        >
            <p className='h4 fc-prim-800'>{t('designMode.preview')}</p>
            <img
                src='/img/deployPreview/preview-open.png'
                width={24}
                height={24}
                alt='preview-open'
            />
        </button>
        <div className='spacing-8' />
        {/* Shopify deploy button */}
        {(partnerType === 'shopify' || partnerType === 'shopifyTest') && (
            <button
                type='button'
                className={deployBtnDisabled ? agentStyle.AgentCustom__Button__Inactive : agentStyle.AgentCustom__Button}
                onClick={handleDeployClick}
            >
                <p className='h4 fc-white'>{t('designMode.save')}</p>
            </button>
        )}
        {/* Cafe24, Godomall deploy button */}
        {(partnerType === 'cafe24' || partnerType === 'godomall') && (
            <button
                type='button'
                className={deployBtnDisabled ? agentStyle.AgentCustom__Button__Inactive : agentStyle.AgentCustom__Button}
                onClick={handleDeployClick}
            >
                <p className='h4 fc-white'>{t('designMode.deploy')}</p>
            </button>
        )}
        {/* General customer deploy button */}
        {(partnerType === 'gentoo' || partnerType === 'fastfive') && (
            <button
                type='button'
                className={deployBtnDisabled ? agentStyle.AgentCustom__Button__Inactive : agentStyle.AgentCustom__Button}
                onClick={handleDeployClick}
            >
                <p className='h4 fc-white'>{t('designMode.save')}</p>
            </button>
        )}
      </div>
      <div className='spacing-24' />
    </div>
  );
};
