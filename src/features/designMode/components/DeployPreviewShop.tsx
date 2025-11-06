import style from '../styles/designMode.module.scss';
import type { Avatar } from '../types/designMode.types';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { useState, useEffect, type CSSProperties } from 'react';
import Toast from '@/components/Units/Toast';

const DeployPreviewShop = ({
    shopUrl,
    isMobile,
    posX,
    posY,
    selectedAvatar,
    isFloatingButtonZoomActivated,
    isLoading,
    t,
}: {
    shopUrl: string;
    isMobile: boolean;
    posX: number | null;
    posY: number | null;
    selectedAvatar: Avatar;
    isFloatingButtonZoomActivated: boolean;
    isLoading: boolean;
    t: (key: string) => string;
}) => {
    const [isErrorToastVisible, setIsErrorToastVisible] = useState(true);
    const [isIframeSettled, setIsIframeSettled] = useState(false);
    const [floatingAsset, setFloatingAsset] = useState<string>();

    // '건강기능 와들' 쇼핑몰 for no shop url or fail to embed in iframe
    const demoShopUrl = 'https://waddlelab.cafe24.com';   
    const [showDemoShop, setShowDemoShop] = useState<boolean>(!shopUrl 
        || shopUrl === '' 
        || shopUrl === 'undefined'
        || shopUrl === 'null'
        || !shopUrl.includes('.'));

    const initialSrc = showDemoShop ? 
        demoShopUrl : 
        (shopUrl.includes('http') ? shopUrl : `https://${shopUrl}`);

    const handleIframeLoad = () => {
        setIsIframeSettled(true);
    };

    const handleIframeError = () => {
        setShowDemoShop(true);
        setIsIframeSettled(true);
    };

    useEffect(() => {
        if (showDemoShop || isIframeSettled) return;
      
        const timeout = setTimeout(() => {
            setShowDemoShop(true);
            setIsIframeSettled(true);
        }, 5000);
      
        return () => clearTimeout(timeout);
    }, [showDemoShop, isIframeSettled]);

    useEffect(() => {
        if (selectedAvatar?.floatingAsset) {
            setFloatingAsset(selectedAvatar.floatingAsset);
        } else {
            setFloatingAsset('/img/deployPreview/gentoo-floating.lottie');
        }
    }, [selectedAvatar]);

    return (
        <div className={style.DeployPreviewShop__Wrap}>            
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
                {/* <p className='h7 fc-gray-600'>{t('deployPreviewShop.previewNotice.subText')}</p> */}
                <p className='h10 fc-gray-600'>{t('deployPreviewShop.previewNotice.warning')}</p>
            </div>
            <div className={isMobile ? style.DeployPreviewShop__Container__mo : style.DeployPreviewShop__Container__dt}>
                <iframe
                    key={showDemoShop ? 'demo' : shopUrl}
                    src={showDemoShop ? demoShopUrl : initialSrc}
                    title='Deploy Preview Shop'
                    className={style.DeployPreviewShop__Iframe}
                    onLoad={handleIframeLoad}
                    onError={handleIframeError}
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
                            <div style={{ 
                                width: 'fit-content',
                                height: isFloatingButtonZoomActivated ? 120 : 68,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}>
                                <div style={{
                                    padding: '8px 12px',
                                    backgroundColor: selectedAvatar?.type === 'GENTOO' ? '#222' : '#444',
                                    borderRadius: selectedAvatar?.type === 'GENTOO' ? '8px 0px 8px 8px' : '8px',
                                }}>
                                    <p 
                                        className={isFloatingButtonZoomActivated ? 'h9 fc-white' : 'h12 fc-white'}
                                        style={{ maxWidth: isFloatingButtonZoomActivated ? 160 : 120  }}
                                    >
                                        {t('deployPreviewShop.floatingText')}
                                    </p>
                                </div>
                            </div>
                            {/* Lottie Block */}
                            {floatingAsset?.endsWith('.lottie') ? (
                            <DotLottieReact
                                key={floatingAsset}
                                src={floatingAsset}
                                autoplay={true}
                                loop={true}
                                style={{
                                    width: isFloatingButtonZoomActivated ? 120 : 68,
                                    height: isFloatingButtonZoomActivated ? 120 : 68,
                                }}
                            />
                            ) : (
                            <img
                                src={floatingAsset}
                                alt='floating button'
                                style={{
                                    width: isFloatingButtonZoomActivated ? 120 : 68,
                                    height: isFloatingButtonZoomActivated ? 120 : 68,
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
                            <div style={{ 
                                width: 'fit-content',
                                height: isFloatingButtonZoomActivated ? 120 : 94,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}>
                                <div style={{
                                    padding: '12px 14px',
                                    backgroundColor: selectedAvatar?.type === 'GENTOO' ? '#222' : '#444',
                                    borderRadius: selectedAvatar?.type === 'GENTOO' ? '12px 0px 12px 12px' : '12px',
                                }}>
                                    <p 
                                        className={isFloatingButtonZoomActivated ? 'h6 fc-white' : 'h8 fc-white'}
                                        style={{ maxWidth: isFloatingButtonZoomActivated ? 180 : 152, fontSize: isFloatingButtonZoomActivated ? 16 : 14 }}
                                    >
                                        {t('deployPreviewShop.floatingText')}
                                    </p>
                                </div>
                            </div>
                            {/* Lottie Block */}
                            {floatingAsset?.endsWith('.lottie') ? (
                            <DotLottieReact
                                key={floatingAsset}
                                src={floatingAsset}
                                autoplay={true}
                                loop={true}
                                style={{
                                    width: isFloatingButtonZoomActivated ? 120 : 94,
                                    height: isFloatingButtonZoomActivated ? 120 : 94,
                                    objectFit: 'contain',
                                    objectPosition: 'center',
                                }}
                            />
                            ) : (
                            <img
                                src={floatingAsset}
                                alt='floating button'
                                style={{
                                    width: isFloatingButtonZoomActivated ? 120 : 94,
                                    height: isFloatingButtonZoomActivated ? 120 : 94,
                                    objectFit: 'contain',
                                    objectPosition: 'center',
                                }}
                            />
                            )}
                        </div>
                        </>
                    )
                }
            </div>
            {/* Loading overlay */}
            {
                isLoading || !isIframeSettled ? (
                    <div className={style.DeployPreviewShop__Loading}>
                        <img src='/img/units/loading-ani-L.gif' alt='loading' width={600}/>
                    </div>
                ) : null
            }
        </div>
    )
}

export default DeployPreviewShop;