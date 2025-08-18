import { NAV_ITEMS } from "../constants/navItems";

export const splitNavLayout = () => {
    const topNavItems = Object.values(NAV_ITEMS).filter((item) => item.position === 'top');
    const bottomNavItems = Object.values(NAV_ITEMS).filter((item) => item.position === 'bottom');
    return { topNavItems, bottomNavItems };
};