import styles from '../../style/units.module.css';

export const NoticeBanner = (props) => {

    const { bannerType, text } = props;
    let bannerTypeImg = '';
    let bannerTypeContainerClass = '';

    switch (bannerType) {
        case 'success':
            bannerTypeImg = '/img/units/toast-success.png';
            bannerTypeContainerClass = styles.NoticeBanner__Container__success;
            break;
        case 'warning':
            bannerTypeImg = '/img/units/notice-banner-warning.png';
            bannerTypeContainerClass = styles.NoticeBanner__Container__warning;
            break;
        default:
            bannerTypeImg = '/img/units/notice-banner-warning.png';
            bannerTypeContainerClass = styles.NoticeBanner__Container__warning;
    }
    return (
        <div className={bannerTypeContainerClass}>
            <img src={bannerTypeImg} alt="NoticeBanner" width={24} height={24} />
            <div className='spacing-4'/>
            <p className='h9 fc-gray-800'>{text}</p>
        </div>
    );
}

export const NoticeBannerSmall = (props) => {
    const { bannerType, text } = props;
    let bannerTypeImg = '';
    let bannerTypeContainerClass = '';

    switch (bannerType) {
        case 'warning':
            bannerTypeImg = '/img/units/notice-banner-warning.png';
            bannerTypeContainerClass = styles.NoticeBanner__Small__Container__warning;
            break;
        default:
            bannerTypeImg = '/img/units/notice-banner-warning.png';
            bannerTypeContainerClass = styles.NoticeBanner__Small__Container__warning;
    }
    
    return (
        <div className={bannerTypeContainerClass}>
            <img src={bannerTypeImg} alt="NoticeBanner" width={18} height={18} />
            <div className='spacing-4'/>
            <p className='h9 fc-gray-800'>{text}</p>
        </div>
    );
}