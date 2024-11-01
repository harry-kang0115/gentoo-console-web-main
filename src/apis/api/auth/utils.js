export const convertAccessLevel = (accesslevel) => {
    switch (accesslevel) {
        case 'Pro': 
            return 1;
        case 'Advanced':
            return 2;
        case 'Expert':
            return 3;
        case 'Enterprise':
            return 4;
        default:
            return 0;
    }
}