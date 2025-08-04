import { create, StateCreator } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

interface PartnerStore {
    partnerInfo: any;
    partnerId: string;
    shopId: string;
    partnerType: string;
    accessLevel: number;
    initializeState: boolean;
    isAnalyticsReady: boolean;
    isDeployed: boolean;
    shopUrl: string;
    shopName: string;
    setPartnerInfo: (partnerInfo: any) => void;
}

type PartnerStoreStateCreator = StateCreator<PartnerStore, [['zustand/devtools', never], ['zustand/persist', unknown]], [], PartnerStore>;

export const usePartnerStore = create<PartnerStore, [['zustand/devtools', never], ['zustand/persist', unknown]]>(
    devtools(
        persist(
            ((set) => ({
                partnerInfo: {},
                partnerId: '',
                shopId: '',
                partnerType: '',
                accessLevel: 0,
                initializeState: false,
                isAnalyticsReady: false,
                isDeployed: false,
                shopUrl: '',
                shopName: '',
                setPartnerInfo: (partnerInfo: any) => {
                    console.log('[DEBUG] setPartnerInfo', partnerInfo);
                    set({
                        partnerInfo,
                        partnerId: partnerInfo.partnerId,
                        shopId: partnerInfo.shopId,
                        partnerType: partnerInfo.partnerType,
                        accessLevel: partnerInfo.accessLevel,
                        initializeState: partnerInfo.initializeState,
                        isAnalyticsReady: partnerInfo.isAnalyticsReady,
                        isDeployed: partnerInfo.isDeployed,
                        shopUrl: partnerInfo.shopUrl,
                        shopName: partnerInfo.shopName,
                    });
                },
            })) as PartnerStoreStateCreator,
            {
                name: 'partner-store',
                storage: createJSONStorage(() => sessionStorage),
            },
        ),
    )
);