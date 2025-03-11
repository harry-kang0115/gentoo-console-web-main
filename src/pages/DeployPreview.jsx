import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const DeployPreview = () => {
    const [searchParams] = useSearchParams();
    const isMobile = searchParams.get('isMobile') === 'true';
    const posX = searchParams.get('posX') || 0;
    const posY = searchParams.get('posY') || 66;

    return (
        <>
            {
                isMobile ?
                <div style={{ width: '100%', overflowY: 'scroll', display: 'flex', justifyContent: 'center', position: 'relative'}}>
                    <img 
                        src='/img/deployPreview/background-mobile.png' 
                        style={{width: '320px', height: 'auto'}} 
                        alt="background"
                    />
                    <img 
                        src='/img/units/deploypreview-fb-mobile.gif' 
                        style={{
                            width: '208px', 
                            height: '60px', 
                            position: 'fixed', 
                            bottom: posY + 'px', 
                            left: `calc(50% + (320px/2) - ${posX}px)`, 
                            transform: 'translateX(-100%)',
                            zIndex: 5
                    }} 
                        alt="gentoo-floating-preview"
                    />
                </div> :
                <div style={{ width: '100%', height: '100%', overflowY: 'scroll'}}>
                    <img 
                        src='/img/deployPreview/background.svg' 
                        style={{width: '100%', height: 'auto'}} 
                        alt="background"
                    />
                    <img 
                        src='/img/units/deploypreview-fb-desktop.gif' 
                        style={{width: '380px', height: '80px', position: 'absolute', bottom: posY + 'px', right: posX + 'px', zIndex: 5}} 
                        alt="gentoo-floating-preview"
                    />
                </div>
            }
        </>
    )
}

export default DeployPreview;