import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import deployPreviewStyle from '../style/deployPreview.module.css';
import { fetchDesignModeSetting } from "../apis/services/create/api";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const DeployPreview = () => {
    const [searchParams] = useSearchParams();
    const shopId = sessionStorage.getItem('sid');
    const isMobile = searchParams.get('isMobile') === 'true';
    const posX = searchParams.get('posX') || 0;
    const posY = searchParams.get('posY') || 66;
    const avatarId = Number(searchParams.get('avatarId'));
    const [avatarList, setAvatarList] = useState([]);

    useEffect(() => {
        fetchDesignModeSetting(shopId)
            .then(res => {
                setAvatarList(res.avatarList);
            })
    }, [])

    return (
        <>
            {
                isMobile ?
                <div className={deployPreviewStyle.Mobile__Container}>
                    <img 
                        src='/img/deployPreview/background-mobile.png' 
                        className={deployPreviewStyle.Mobile__Background} 
                        alt="background"
                    />
                    <div 
                        className={deployPreviewStyle.Mobile__Fb}
                        style={{
                            '--posX': posX,
                            '--posY': posY
                        }}
                    >
                        <img 
                            src='/img/units/designmode-fb-mb-bubble.png' 
                            alt="gentoo-floating-preview"
                            width={140}
                            height={60}
                            style={{ paddingBottom: '2px'}}
                        />
                        <div className='spacing-8'/>
                        {/* Lottie Block */}
                        <DotLottieReact
                            src={avatarList.find(avatar => avatar.avatarId === avatarId)?.floatingAsset || '/img/deployPreview/gentoo-floating.lottie'} 
                            autoplay={true}
                            loop={true}
                            style={{
                                width: 60,
                                height: 60,
                            }}
                        />
                    </div>
                </div> :
                <div className={deployPreviewStyle.Desktop__Container}>
                    <img 
                        src='/img/deployPreview/background.svg' 
                        className={deployPreviewStyle.Desktop__Background} 
                        alt="background"
                    />
                    <div 
                        className={deployPreviewStyle.Desktop__Fb}
                        style={{
                            '--posX': posX,
                            '--posY': posY
                        }}
                    >
                        <img 
                            src='/img/units/designmode-fb-dt-bubble.png' 
                            alt="gentoo-floating-preview"
                            width={180}
                            height={62}
                            style={{ paddingBottom: '4px'}}
                        />
                        <div className='spacing-8'/>
                        {/* Lottie Block */}
                        <DotLottieReact
                            src={avatarList.find(avatar => avatar.avatarId === avatarId)?.floatingAsset || '/img/deployPreview/gentoo-floating.lottie'} 
                            autoplay={true}
                            loop={true}
                            style={{
                                width: 80,
                                height: 80,
                            }}
                        />
                    </div>
                </div>
            }
        </>
    )
}

export default DeployPreview;