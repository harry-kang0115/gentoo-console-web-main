import style from '../styles/designMode.module.scss';
import type { Avatar } from '../types/designMode.types';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { useState, useEffect, type CSSProperties } from 'react';
import Toast from '@/components/Units/Toast';
import { checkIframeEmbeddable } from '../utils/iframeUtils';

const DeployPreviewShop = ({
    shopUrl,
    isMobile,
    posX,
    posY,
    selectedAvatar,
    isLoading,
    t,
}: {
    shopUrl: string;
    isMobile: boolean;
    posX: number | null;
    posY: number | null;
    selectedAvatar: Avatar;
    isLoading: boolean;
    t: (key: string) => string;
}) => {

    const [isErrorToastVisible, setIsErrorToastVisible] = useState(true);
    const [embedError, setEmbedError] = useState<string | null>(null);

    // '건강기능 와들' 쇼핑몰 for no shop url or fail to embed in iframe
    const demoShopUrl = 'https://waddlelab.cafe24.com';   
    const showDemoShop = !shopUrl 
        || shopUrl === '' 
        || shopUrl === 'undefined'
        || shopUrl === 'null'
        || !shopUrl.includes('.')
        || embedError !== null;

    useEffect(() => {
        const checkEmbedding = async () => {
            if (!showDemoShop) {
                const fullUrl = shopUrl.includes('http') ? shopUrl : `https://${shopUrl}`;
                const result = await checkIframeEmbeddable(fullUrl);
                if (!result.canEmbed) {
                    setEmbedError(result.reason || 'Cannot embed this website');
                    console.warn(result.reason);
                } else {
                    setEmbedError(null);
                }
            }
        };

        checkEmbedding();
    }, [shopUrl, showDemoShop]);

    return (
        <div className={style.DeployPreviewShop__Wrap}>
            {
                isLoading ? (
                    <div className={style.DeployPreviewShop__Loading}>
                        <img src='/img/units/loading-ani-L.gif' alt='loading' width={300}/>
                    </div>
                ) : (
                    <>
                    {/* showing demo mall toast */}
                    {
                        showDemoShop && (
                            <Toast
                                status={'warning'}
                                message={t('deployPreviewShop.toast.error')}
                                isLinkable={false}
                                isVisible={isErrorToastVisible}
                                setIsVisible={setIsErrorToastVisible}
                            />
                        )
                    }
                    <div className={style.DeployPreviewShop__PreviewNotice}>
                        <p className='h6 fc-gray-600'>{t('deployPreviewShop.previewNotice.title')}</p>
                        <p className='h7 fc-gray-600'>{t('deployPreviewShop.previewNotice.subText')}</p>
                    </div>
                    <div className={isMobile ? style.DeployPreviewShop__Container__mo : style.DeployPreviewShop__Container__dt}>
                        <iframe
                            src={
                                showDemoShop ? 
                                `${demoShopUrl}` : 
                                shopUrl.includes('http') ? 
                                shopUrl : `https://${shopUrl}`
                            }
                            title='Deploy Preview Shop'
                            className={style.DeployPreviewShop__Iframe}
                        />
                        {
                            isMobile ? (
                                <>
                                <div
                                    className={style.DeployPreviewShop__Fb__mo}
                                    style={{
                                        '--posX': posX,
                                        '--posY': posY,
                                    } as CSSProperties }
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
                                </>
                            ) : (
                                <>
                                <div
                                    className={style.DeployPreviewShop__Fb__dt}
                                    style={{
                                    '--posX': posX,
                                    '--posY': posY,
                                    } as CSSProperties }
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
                                </>
                            )
                        }
                    </div>
                    </>
                )
            }
        </div>
    )
}

export default DeployPreviewShop;