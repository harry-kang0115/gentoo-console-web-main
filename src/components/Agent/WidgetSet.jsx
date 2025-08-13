import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { useEffect, useState } from 'react';
import agentStyle from '../../style/agent.module.css';
import widgetStyle from '../../style/units.module.css';
import { PositionRangeInput } from '../Units/CustomSet';
import { useTranslation } from 'react-i18next';
import { useTutorialStatusQuery, useUpdateTutorialStatusMutation } from '../../apis/services/queries/tutorialQueries';
import { TUTORIAL_PARTNER_TYPES } from '../Tutorial/constants/tutorialConfig';
import { feCustomErrorCode } from '../../data/errorCode';

export const WidgetSet = (props) => {
  const { compProps } = props;
  const clickedButton = compProps.clickedButton;
  const setClickedButton = compProps.setClickedButton;

  const handleButtonClick = (id) => {
    const buttonId = id;
    const clickedButtonCopy = [...clickedButton];
    clickedButtonCopy[buttonId] = !clickedButtonCopy[buttonId];
    setClickedButton(clickedButtonCopy);
  };

  return (
    <>
      <PosCustom compProps={compProps} />
    </>
  );
};

export const PosCustom = (props) => {
  const { compProps } = props;
  const setIsToastVisible = compProps.setIsToastVisible;
  const initSettings = compProps.initSettings;
  const updateSetting = compProps.updateSetting;
  const setIsModalVisible = compProps.setIsModalVisible;
  const partnerType = sessionStorage.getItem('ptt');
  const partnerId = sessionStorage.getItem('ptid');
  const chatbotId = sessionStorage.getItem('cbid');
  const userAccessLevel = sessionStorage.getItem('l');
  const setUnsavedChanges = compProps.setUnsavedChanges;
  const deployBtnDisabled = compProps.deployBtnDisabled;
  const avatarList = compProps.avatarList;
  const selectedAvatarId = compProps.selectedAvatarId;
  const updateChatbotInfo = compProps.updateChatbotInfo;
  const handleSetErrorToastMessage = compProps.handleSetErrorToastMessage;
  const setIsErrorToastVisible = compProps.setIsErrorToastVisible;
  const { t } = useTranslation();

  // tutorial status check & update
  const shouldFetchTutorial = TUTORIAL_PARTNER_TYPES.includes(partnerType) && !!partnerId;
  const { data: tutorialStatus } = useTutorialStatusQuery(partnerId, shouldFetchTutorial);
  const updateTutorialStatusMutation = useUpdateTutorialStatusMutation();

  const [isMobile, setIsMobile] = useState(false);
  const [fbPos, setFbPos] = useState(
    initSettings?.position && Object.keys(initSettings.position).length > 0
      ? initSettings.position
      : {
          top: null,
          bottom: 66,
          left: null,
          right: 0,
        },
  );
  const [mobileFbPos, setMobileFbPos] = useState(
    initSettings?.mobilePosition && Object.keys(initSettings.mobilePosition).length > 0
      ? initSettings.mobilePosition
      : {
          top: null,
          bottom: 66,
          left: null,
          right: 0,
        },
  );
  const [deployedPositions, setDeployedPositions] = useState([fbPos, mobileFbPos]);

  useEffect(() => {
    updateSetting('position', fbPos);
  }, [fbPos]);

  useEffect(() => {
    updateSetting('mobilePosition', mobileFbPos);
  }, [mobileFbPos]);

  const handleDtTabClick = () => {
    if (isMobile) {
      setIsMobile(false);
    }
  };

  const handleMoTabClick = () => {
    if (!isMobile) {
      setIsMobile(true);
    }
  };

  return (
    <div>
      <div className={widgetStyle.WidgetSet__FbPos__Container}>
        {isMobile ? (
          <div className={widgetStyle.WidgetSet__FbPos__ScreenBg__mo}>
            <div className={widgetStyle.WidgetSet__FbPos__AppScreen__mo}>
              <div
                className={widgetStyle.WidgetSet__FbPos__FbImg__mo}
                style={{
                  '--fb-pos-bottom': mobileFbPos.bottom,
                  '--fb-pos-right': mobileFbPos.right,
                }}
              >
                <img
                  src={
                    avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)?.type ===
                    'GENTOO'
                      ? t('imgSrc.widgetSet.floatingBubbleMobile')
                      : t('imgSrc.widgetSet.floatingBubbleMobileGray')
                  }
                  width={105}
                  height={46.5}
                  style={{ paddingBottom: '3px' }}
                  alt='mobile floating button'
                />
                {/* Lottie Block */}
                {!avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)
                  ?.floatingAsset ||
                avatarList
                  .find((avatar) => avatar.avatarId === selectedAvatarId)
                  ?.floatingAsset.endsWith('.lottie') ? (
                  <DotLottieReact
                    src={
                      avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)
                        ?.floatingAsset || '/img/deployPreview/gentoo-floating.lottie'
                    }
                    autoplay={true}
                    loop={true}
                    style={{
                      width: 51,
                      height: 51,
                    }}
                  />
                ) : (
                  <img
                    src={
                      avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)
                        ?.floatingAsset
                    }
                    alt='floating button'
                    style={{
                      width: 51,
                      height: 51,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className={widgetStyle.WidgetSet__FbPos__ScreenBg__dt}>
            <div className={widgetStyle.WidgetSet__FbPos__AppScreen__dt}>
              <div
                className={widgetStyle.WidgetSet__FbPos__FbImg__dt}
                style={{ '--fb-pos-bottom': fbPos.bottom, '--fb-pos-right': fbPos.right }}
              >
                <img
                  src={
                    avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)?.type ===
                    'GENTOO'
                      ? t('imgSrc.widgetSet.floatingBubble')
                      : t('imgSrc.widgetSet.floatingBubbleGray')
                  }
                  width={135}
                  style={
                    avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)?.type ===
                    'GENTOO'
                      ? { height: 48, paddingBottom: '4px' }
                      : { height: 57, paddingBottom: '13px' }
                  }
                  alt='desktop floating button'
                />
                {/* Lottie Block */}
                {!avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)
                  ?.floatingAsset ||
                avatarList
                  .find((avatar) => avatar.avatarId === selectedAvatarId)
                  ?.floatingAsset.endsWith('.lottie') ? (
                  <DotLottieReact
                    src={
                      avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)
                        ?.floatingAsset || '/img/deployPreview/gentoo-floating.lottie'
                    }
                    autoplay={true}
                    loop={true}
                    style={{
                      width: 70,
                      height: 70,
                    }}
                  />
                ) : (
                  <img
                    src={
                      avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)
                        ?.floatingAsset
                    }
                    alt='floating button'
                    style={{
                      width: 70,
                      height: 70,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        )}
        <div className='spacing-48' />
        <div className={widgetStyle.WidgetSet__FbPos__ButtonSettingWrap}>
          <div className={widgetStyle.WidgetSet__FbPos__TabGroup}>
            <div
              className={
                isMobile
                  ? widgetStyle.WidgetSet__FbPos__TabWrap__unselected
                  : widgetStyle.WidgetSet__FbPos__TabWrap__selected
              }
              onClick={handleDtTabClick}
            >
              <div
                className={
                  isMobile
                    ? widgetStyle.WidgetSet__FbPos__Tab__unselected
                    : widgetStyle.WidgetSet__FbPos__Tab__selected
                }
              >
                <p
                  className={isMobile ? 'h9 fc-gray-500' : 'h8 fc-prim-800'}
                  style={{ textAlign: 'center' }}
                >
                  {t('designMode.desktop')}
                </p>
              </div>
            </div>
            <div
              className={
                isMobile
                  ? widgetStyle.WidgetSet__FbPos__TabWrap__selected
                  : widgetStyle.WidgetSet__FbPos__TabWrap__unselected
              }
              onClick={handleMoTabClick}
            >
              <div
                className={
                  isMobile
                    ? widgetStyle.WidgetSet__FbPos__Tab__selected
                    : widgetStyle.WidgetSet__FbPos__Tab__unselected
                }
              >
                <p
                  className={isMobile ? 'h8 fc-prim-800' : 'h9 fc-gray-500'}
                  style={{ textAlign: 'center' }}
                >
                  {t('designMode.mobile')}
                </p>
              </div>
            </div>
          </div>
          <div className='spacing-40' />
          <div className={widgetStyle.WidgetSet__FbPos__ControlWrap}>
            <p className='h6 fc-gray-600'>{t('designMode.positionAdjust')}</p>
            <div className='spacing-20' />
            <PositionRangeInput
              label={t('designMode.horizontal')}
              axis='right'
              positions={isMobile ? mobileFbPos : fbPos}
              deployedPositions={isMobile ? deployedPositions[1] : deployedPositions[0]}
              setPositions={isMobile ? setMobileFbPos : setFbPos}
              //disabled={isMobile ? true : false}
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
          className={widgetStyle.WidgetSet__PreviewButton}
          onClick={() => {
            if (isMobile) {
              window.open(
                `/deploy-preview?isMobile=${isMobile}&posX=${mobileFbPos.right}&posY=${mobileFbPos.bottom}&avatarId=${selectedAvatarId}`,
                '_blank',
              );
            } else {
              window.open(
                `/deploy-preview?isMobile=${isMobile}&posX=${fbPos.right}&posY=${fbPos.bottom}&avatarId=${selectedAvatarId}`,
                '_blank',
              );
            }
          }}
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
        {/* shopify 배포 버튼 */}
        {(partnerType === 'shopify' || partnerType === 'shopifyTest') && (
          <button
            type='button'
            className={
              deployBtnDisabled
                ? agentStyle.AgentCustom__Button__Inactive
                : agentStyle.AgentCustom__Button
            }
            onClick={() => {
              if (!deployBtnDisabled) {
                updateChatbotInfo(partnerId, initSettings, chatbotId)
                .then((res) => {
                  if (res.status === 200) {
                    setIsToastVisible(true);
                    setUnsavedChanges(false);
                    if (tutorialStatus?.currentStep === 2 && tutorialStatus?.steps[1].status === 'notStarted') {
                      updateTutorialStatusMutation.mutate({
                        partnerId,
                        stepTitle: "Customize",
                        stepSeq: 2,
                        binaryStatus: true,
                        statusValue: "completed",
                        required: true
                      });
                    }
                  }
                })
                .catch((error) => {
                  setIsModalVisible(false);
                  handleSetErrorToastMessage(feCustomErrorCode.designModeDeployError.code);
                  setIsErrorToastVisible(true);
                  setUnsavedChanges(false);
                  return;
                });
              }
            }}
          >
            <p className='h4 fc-white'>{t('designMode.save')}</p>
          </button>
        )}
        {/* cafe24, godomall 배포 버튼 */}
        {(partnerType === 'cafe24' || partnerType === 'godomall') &&
          (<button
            type='button'
            className={
              deployBtnDisabled
                ? agentStyle.AgentCustom__Button__Inactive
                : agentStyle.AgentCustom__Button
            }
            onClick={() => {
              if (!deployBtnDisabled) {
                if (Number(userAccessLevel) === 0) {
                  setUnsavedChanges(false);
                }
                setIsModalVisible(true);
              }
            }}
          >
            <p className='h4 fc-white'>{t('designMode.deploy')}</p>
          </button>
        )}
        {/* 일반 고객 배포 버튼 */}
        {(partnerType === 'gentoo' || partnerType === 'fastfive') &&
          (
            <button
              type='button'
              className={
                deployBtnDisabled
                  ? agentStyle.AgentCustom__Button__Inactive
                  : agentStyle.AgentCustom__Button
              }
              onClick={() => {
                if (!deployBtnDisabled) {
                  setIsModalVisible(true);
                }
              }}
            >
              <p className='h4 fc-white'>{t('designMode.save')}</p>
            </button>
          )
        }
      </div>
      <div className='spacing-24' />
    </div>
  );
};
