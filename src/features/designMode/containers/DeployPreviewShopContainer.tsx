import { useTranslation } from "react-i18next";
import DeployPreviewShop from "../components/DeployPreviewShop";
import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchDesignModeSetting, fetchExperimentInfo } from "@/apis/services/create/api";
import type { Avatar } from "../types/designMode.types";
import { usePartnerStore } from "@/shared/store/partnerStore";
import { useChatbotStore } from "@/shared/store/chatbotStore";

const DeployPreviewShopContainer = () => {

    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    const shopId = sessionStorage.getItem('sid');
    const isMobile = searchParams.get('isMobile') === 'true';
    const posX = searchParams.get('posX') || 0;
    const posY = searchParams.get('posY') || 66;
    const avatarId = searchParams.get('avatarId');
    const [selectedAvatar, setSelectedAvatar] = useState<Avatar>();
    const [isFloatingButtonZoomActivated, setIsFloatingButtonZoomActivated] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState(true);
    const { shopUrl, partnerId } = usePartnerStore();
    const { chatbotId } = useChatbotStore();

    useEffect(() => {
        Promise.all([
            fetchDesignModeSetting(shopId),
            fetchExperimentInfo(partnerId, chatbotId)
        ]).then(([designModeSetting, experimentInfo]) => {
            const found = designModeSetting.avatarList.find((avatar: Avatar) => avatar.avatarId === avatarId);
            setSelectedAvatar(found as Avatar);

            const floatingZoom = experimentInfo.find((item: any) => item.key === "floatingZoom");
            setIsFloatingButtonZoomActivated(floatingZoom?.activated);
        }).finally(() => {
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
            isFloatingButtonZoomActivated={isFloatingButtonZoomActivated}
            isLoading={isLoading}
            t={t}
        />
    )
}

export default DeployPreviewShopContainer;