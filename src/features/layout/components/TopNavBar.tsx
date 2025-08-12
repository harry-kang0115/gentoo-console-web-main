import { getErrorMessage } from '@/apis/services/utils';
import style from '@/features/layout/styles/topNavBar.module.scss';
import { useTranslation } from 'react-i18next';
import { usePartnerStore } from '@/shared/store/partnerStore';

export const TopNavBar = (props: { currentLocation: { title: string, iconUrl: string } }) => {
    const { currentLocation } = props;
    const { t } = useTranslation();
    const { shopName } = usePartnerStore();

    return (
        <div className={style.TopNavBar__Container}>
            <div className={style.TopNavBar__Title}>
                <img src={currentLocation.iconUrl} width={20} height={20} alt='icon' />
                <div className='spacing-8' />
                <p className='h6 fc-gray-700'>{currentLocation.title}</p>
                <div className='spacing-24' />
                {getErrorMessage(currentLocation.title, t)}
            </div>
            <div className={style.TopNavBar__Profile}>
                <ShopNameIcon />
                <p className={`h12 fc-gray-700 ${style.TopNavBar__Name}`}>
                    {shopName}
                </p>
            </div>
        </div>
    );
};

const ShopNameIcon = () => {
    return (
        <svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20' fill='none'>
            <title>shop name icon</title>
            <circle cx='10' cy='10' r='10' fill='#C0C0C0' />
            <circle cx='10' cy='8' r='2' fill='white' />
            <path d='M10 11C13 11 14 12 14 14H6C6 12 7 11 10 11Z' fill='white' />
        </svg>
    );
};
