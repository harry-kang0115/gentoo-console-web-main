import { create, StateCreator } from 'zustand';
import { devtools } from 'zustand/middleware';

interface BillingStore {
    billingInfo: any;
    planType: string;
    planExpirationTime: string;
    planBillingType: string;
    planVisibility: string;
    setBillingInfo: (billingInfo: any) => void;
    setPlanType: (planType: string) => void;
    setPlanExpirationTime: (planExpirationTime: string) => void;
    setPlanBillingType: (planBillingType: string) => void;
    setPlanVisibility: (planVisibility: string) => void;
}

type BillingStoreStateCreator = StateCreator<BillingStore, [['zustand/devtools', never]], [], BillingStore>;

export const useBillingStore = create<BillingStore, [['zustand/devtools', never]]>(
    devtools(
        ((set) => ({
            billingInfo: {},
            setBillingInfo: (billingInfo: any) => set({ billingInfo }),
            planType: '',
            setPlanType: (planType: string) => set({ planType }),
            planExpirationTime: '',
            setPlanExpirationTime: (planExpirationTime: string) => set({ planExpirationTime }),
            planBillingType: '',
            setPlanBillingType: (planBillingType: string) => set({ planBillingType }),
            planVisibility: '',
            setPlanVisibility: (planVisibility: string) => set({ planVisibility }),
        })) as BillingStoreStateCreator,
        {
            name: 'billingStore',
        },
    )
);