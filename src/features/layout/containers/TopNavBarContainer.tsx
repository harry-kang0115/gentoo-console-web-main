import { TopNavBar } from "../components/TopNavBar";
import { TOP_NAV_ITEMS } from "../constants/navItems";
import { useLocation } from "react-router-dom";

export const TopNavBarContainer = (props: { currentPage: string }) => {
    const location = useLocation();
    const currentLocation = TOP_NAV_ITEMS[location.pathname as keyof typeof TOP_NAV_ITEMS];
    console.log('[DEBUG] currentLocation', currentLocation, location.pathname);
    return (
        <TopNavBar currentLocation={currentLocation} />
    );
};