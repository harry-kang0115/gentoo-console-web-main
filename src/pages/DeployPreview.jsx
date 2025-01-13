import { useSearchParams } from "react-router-dom";

const DeployPreview = () => {
    const [searchParams] = useSearchParams();
    const posY = searchParams.get('posY') || 66;

    return (
        <div style={{ width: '100%', height: '100%', overflowY: 'scroll'}}>
            <img src='/img/deployPreview/background.svg' style={{width: '100%', height: 'auto'}} />
            <img 
                src='/img/deployPreview/gentoo-floating-preview.gif' 
                style={{width: '380px', height: '80px', position: 'absolute', bottom: posY + 'px', right: 0, zIndex: 5}} 
            />
        </div>
    )
}

export default DeployPreview;