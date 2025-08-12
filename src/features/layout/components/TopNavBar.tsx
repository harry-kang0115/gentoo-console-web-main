import { useEffect, useState } from 'react';
import { getErrorMessage } from '@/apis/services/utils';
import mainStyle from '@/style/pages/main.module.scss';
import { useTranslation } from 'react-i18next';
import { getAccountInfo } from '@/apis/api/auth/api';

export const TopNavBar = (props: { currentLocation: { title: string, iconUrl: string } }) => {
    const { currentLocation } = props;
    const { t } = useTranslation();
    const [shopName, setShopName] = useState('');
    const partnerId = sessionStorage.getItem('ptid');

    useEffect(() => {
        const getShopName = async () => {
            if (partnerId) {
                const res = await getAccountInfo(partnerId);
                setShopName(res?.shopName || '');
            }
        };
        getShopName();
    }, []);

    // useEffect(() => {
    //     switch (currentPage) {
    //         case '/home/agent/custom':
    //             setPage(t('sidebar.designMode'));
    //             setIcon('/img/main/main-designmode.png');
    //             break;
    //         case '/home/dashboard':
    //             setPage(t('sidebar.dashboard'));
    //             setIcon('/img/main/main-dashboard.png');
    //             break;
    //         case '/home/analytics':
    //             setPage(t('sidebar.analytics'));
    //             setIcon('/img/main/main-analytics.png');
    //             break;
    //         case '/setting/plans':
    //             setPage(t('sidebar.settings.plan'));
    //             setIcon('/img/main/main-plans.png');
    //             break;
    //         case '/setting/experiment':
    //             setPage(t('sidebar.lab'));
    //             setIcon('/img/main/main-experiment.png');
    //             break;
    //         case '/home/tutorial':
    //             setPage(t('sidebar.tutorial'));
    //             setIcon('/img/main/main-tutorial.png');
    //             break;
    //         case '/setting/usage':
    //             setPage(t('sidebar.settings.usage'));
    //             setIcon('/img/main/main-usage.png');
    //             break;
    //         case '/setting/billing':
    //             setPage(t('sidebar.settings.billing'));
    //             setIcon('/img/main/main-billing.png');
    //             break;
    //         case '/setting':
    //             setPage(t('sidebar.settings.general'));
    //             setIcon('/img/main/main-general.png');
    //             break;
    //         default:
    //             setPage(t('sidebar.agentBuilder.agentBuilder'));
    //             setIcon('/img/main/main-gentoo-agent.png');
    //             break;
    //     }
    // }, [currentPage, t]);

    return (
        <div className={mainStyle.TopNav__Container}>
            <div className={mainStyle.TopNav__Wrap}>
                <img src={currentLocation.iconUrl} width={20} height={20} alt='icon' />
                <div className='spacing-8' />
                <p className='h6 fc-gray-700'>{currentLocation.title}</p>
                <div className='spacing-24' />
                {getErrorMessage(currentLocation.title, t)}
            </div>
            <div
                style={{
                    display: 'flex',
                    maxWidth: '169px',
                    padding: '6px 8px',
                    alignItems: 'center',
                    gap: '6px',
                    borderRadius: '999px',
                    background: '#F6F6F6',
                }}
            >
                <ShopNameIcon />
                <p
                    className='h12 fc-gray-700'
                    style={{
                        display: 'inline-flex',
                        justifyContent: 'flex-start',
                        alignItems: 'center',
                        width: '100%',
                        gap: '10px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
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
