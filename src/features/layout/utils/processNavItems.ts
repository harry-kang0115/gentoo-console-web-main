import { NAV_ITEMS } from "../constants/navItems";

export const splitNavLayout = () => {
    const topNavItems = Object.values(NAV_ITEMS).filter((item) => item.position === 'top');
    const bottomNavItems = Object.values(NAV_ITEMS).filter((item) => item.position === 'bottom');
    //console.log('[DEBUG] => topNavItems: ', topNavItems, 'bottomNavItems: ', bottomNavItems);
    return { topNavItems, bottomNavItems };
};