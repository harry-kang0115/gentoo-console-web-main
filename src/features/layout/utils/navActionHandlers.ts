export type NavAction = 'navigate' | 'openZendesk' | 'openTutorial';

export type NavItem = {
    id: string;
    position: 'top' | 'bottom';
    path: string;
    name: string;
    imgSrc: string;
    accessLevel: number;
    exceptPartnerType: string[];
    action?: NavAction;
    child?: any[];
}

export type HandlerContext = {
    navigate: (path: string) => void;
    getCurrentPath: () => string;
    openZendesk: () => void;
    openTutorial?: () => void;
};

export const runNavAction = (navItem: NavItem, ctx: HandlerContext) => {
    const action: NavAction = navItem.action ?? 'navigate';
    switch (action) {
        case 'openZendesk': {
            ctx.openZendesk();
            return;
        }
        case 'openTutorial': {
            ctx.openTutorial && ctx.openTutorial();
            return;
        }
        case 'navigate':
        default: {
            sessionStorage.setItem('previousPath', ctx.getCurrentPath());
            ctx.navigate(navItem.path);
            return;
        }
    }
};