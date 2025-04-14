import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import deployPreviewStyle from '../style/deployPreview.module.css';

const DeployPreview = () => {
    const [searchParams] = useSearchParams();
    const isMobile = searchParams.get('isMobile') === 'true';
    const posX = searchParams.get('posX') || 0;
    const posY = searchParams.get('posY') || 66;
    const avatarId = Number(searchParams.get('avatarId')) || 1;

    const avatarList = [
        {
            id: 1,
            name: '기본 아바타',
            fbImg: '/img/units/preview-fb-default.png'
        },
        {
            id: 2,
            name: '아바타2',
            fbImg: '/img/units/avatar-bubble1.png'
        },
        {
            id: 3,
            name: '아바타3',
            fbImg: '/img/units/avatar-bubble1.png'
        },
        {
            id: 4,
            name: '아바타4',
            fbImg: '/img/units/avatar-bubble1.png'
        },
        {
            id: 5,
            name: '아바타5',
            fbImg: '/img/units/avatar-bubble1.png'
        }
    ]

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
                            height={58}
                            style={{ paddingBottom: '2px'}}
                        />
                        <div className='spacing-8'/>
                        <img 
                            src={avatarList.find(avatar => avatar.id === avatarId)?.fbImg}
                            alt="gentoo-floating-preview"
                            width={60}
                            height={60}
                            style={{ padding: '6px'}}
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
                            height={58}
                            style={{ paddingBottom: '4px'}}
                        />
                        <div className='spacing-8'/>
                        <img 
                            src={avatarList.find(avatar => avatar.id === avatarId)?.fbImg}
                            alt="gentoo-floating-preview"
                            width={80}
                            height={80}
                            style={{ padding: '8px'}}
                        />
                    </div>
                </div>
            }
        </>
    )
}

export default DeployPreview;