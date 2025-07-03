import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchDesignModeSetting } from '../apis/services/create/api';
import deployPreviewStyle from '../style/deployPreview.module.css';
import { useTranslation } from 'react-i18next';

const DeployPreview = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const shopId = sessionStorage.getItem('sid');
  const isMobile = searchParams.get('isMobile') === 'true';
  const posX = searchParams.get('posX') || 0;
  const posY = searchParams.get('posY') || 66;
  const avatarId = searchParams.get('avatarId');
  const [avatarList, setAvatarList] = useState([]);
  const [selectedAvatar, setSelectedAvatar] = useState();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDesignModeSetting(shopId).then((res) => {
      setAvatarList(res.avatarList);
      setSelectedAvatar(res.avatarList.find((avatar) => avatar.avatarId === avatarId));
      setIsLoading(false);
    });
  }, []);

  return (
    <>
      {isLoading ? null : isMobile ? (
        <div className={deployPreviewStyle.Mobile__Container}>
          <img
            src={t('imgSrc.deployPreview.backgroundMobile')}
            className={deployPreviewStyle.Mobile__Background}
            alt='background'
          />
          <div
            className={deployPreviewStyle.Mobile__Fb}
            style={{
              '--posX': posX,
              '--posY': posY,
            }}
          >
            <img
              src={
                selectedAvatar?.type === 'GENTOO'
                  ? t('imgSrc.widgetSet.floatingBubbleMobile')
                  : t('imgSrc.widgetSet.floatingBubbleMobileGray')
              }
              alt='gentoo-floating-preview'
              width={140}
              height={62}
              style={{ paddingBottom: '4px' }}
            />
            {/* Lottie Block */}
            {!selectedAvatar?.floatingAsset || selectedAvatar?.floatingAsset.endsWith('.lottie') ? (
              <DotLottieReact
                src={selectedAvatar?.floatingAsset || '/img/deployPreview/gentoo-floating.lottie'}
                autoplay={true}
                loop={true}
                style={{
                  width: 68,
                  height: 68,
                }}
              />
            ) : (
              <img
                src={selectedAvatar?.floatingAsset}
                alt='floating button'
                style={{
                  width: 68,
                  height: 68,
                }}
              />
            )}
          </div>
        </div>
      ) : (
        <div className={deployPreviewStyle.Desktop__Container}>
          <img
            src={t('imgSrc.deployPreview.background')}
            className={deployPreviewStyle.Desktop__Background}
            alt='background'
          />
          <div
            className={deployPreviewStyle.Desktop__Fb}
            style={{
              '--posX': posX,
              '--posY': posY,
            }}
          >
            <img
              src={
                selectedAvatar?.type === 'GENTOO'
                  ? t('imgSrc.widgetSet.floatingBubble')
                  : t('imgSrc.widgetSet.floatingBubbleGray')
              }
              alt='gentoo-floating-preview'
              width={180}
              height={64}
              style={
                selectedAvatar?.type === 'GENTOO'
                  ? { height: 64, paddingBottom: '6px' }
                  : { height: 76, paddingBottom: '18px' }
              }
            />
            {/* Lottie Block */}
            {!selectedAvatar?.floatingAsset || selectedAvatar?.floatingAsset.endsWith('.lottie') ? (
              <DotLottieReact
                src={selectedAvatar?.floatingAsset || '/img/deployPreview/gentoo-floating.lottie'}
                autoplay={true}
                loop={true}
                style={{
                  width: 94,
                  height: 94,
                }}
              />
            ) : (
              <img
                src={selectedAvatar?.floatingAsset}
                alt='floating button'
                style={{
                  width: 94,
                  height: 94,
                }}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default DeployPreview;
