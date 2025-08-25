import { useTranslation } from "react-i18next";
import DeployPreviewShop from "../components/DeployPreviewShop";
import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchDesignModeSetting } from "@/apis/services/create/api";
import type { Avatar } from "../types/designMode.types";
import { usePartnerStore } from "@/shared/store/partnerStore";

const DeployPreviewShopContainer = () => {

    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    const shopId = sessionStorage.getItem('sid');
    const isMobile = searchParams.get('isMobile') === 'true';
    const posX = searchParams.get('posX') || 0;
    const posY = searchParams.get('posY') || 66;
    const avatarId = searchParams.get('avatarId');
    const [avatarList, setAvatarList] = useState([]);
    const [selectedAvatar, setSelectedAvatar] = useState<Avatar>();
    const [isLoading, setIsLoading] = useState(true);
    const { shopUrl } = usePartnerStore();

    useEffect(() => {
    fetchDesignModeSetting(shopId).then((res) => {
        console.log('[DEBUG] avatarList from API', res.avatarList);
        console.log('[DEBUG] avatarId from URL', avatarId);
        const found = res.avatarList.find((avatar: Avatar) => avatar.avatarId === avatarId);
        console.log('[DEBUG] found', found);    
        setAvatarList(res.avatarList);
        setSelectedAvatar(found as Avatar);
        setIsLoading(false);
    });
    }, []);
  
    return (
        <DeployPreviewShop
            shopUrl={shopUrl}
            isMobile={isMobile}
            posX={Number(posX)}
            posY={Number(posY)}
            selectedAvatar={selectedAvatar as Avatar}
            isLoading={isLoading}
            t={t}
        />
    )
}

export default DeployPreviewShopContainer;