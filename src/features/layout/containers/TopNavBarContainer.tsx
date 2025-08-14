import { TopNavBar } from "../components/TopNavBar";

export const TopNavBarContainer = (props: { currentPage: string }) => {
    const { currentPage } = props;
    
    return (
        <TopNavBar currentPage={currentPage} />
    );
};