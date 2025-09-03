import style from '@/features/layout/styles/sideNav.module.scss';
import unitStyle from '@/style/units.module.scss';

export const MenuList = (props: {
    item: any,
    onClick: (path: string) => void,
    activeSubMenu: string | null,
    currentPage: string,
    mode: string | null,
    handleToggleSubMenu: (parentId: string) => void,
}) => {
    const { item, onClick, activeSubMenu, currentPage, mode, handleToggleSubMenu } = props;

    return (
        <div className={style.SideNav__List}>
            <div className={unitStyle.Flex__HLeft}>
                <input
                    className={style.SideNav__List__MenuInput}
                    id={item.id}
                    type='radio'
                    name='menu'
                    onClick={() => {
                        //onClick(item.path);
                        if (item.child) {
                            handleToggleSubMenu(item.id);
                        } else {
                            onClick(item.path);
                        }
                    }}
                    checked={!item.child && currentPage === item.path}
                    onChange={() => { }}
                />
                <label
                    className={`${style.SideNav__List__MenuLabel} pointer`}
                    htmlFor={item.id}
                >
                    <img src={item.imgSrc} width={18} alt='main-logo' />
                    <div className='spacing-16' />
                    <p className='h9 fc-gray-600'>{item.name}</p>
                    {item.child && (
                        <>
                            <div className='spacing-16' />
                            <img
                                src={
                                    activeSubMenu === item.id
                                        ? '/img/main/main-uparrow.png'
                                        : '/img/main/main-downarrow.png'
                                }
                                width={24}
                                height={24}
                                alt='main-arrow'
                            />
                        </>
                    )}
                </label>
            </div>
            {item.child && activeSubMenu === item.id && (
                <div className={style.SideNav__SubMenu}>
                    {item.child.map((subRoute: any, subIdx: number) => (
                        <div className={style.SideNav__List} key={subIdx}>
                            <div className={unitStyle.Flex__HLeft} key={subIdx}>
                                <input
                                    className={style.SideNav__List__MenuInput}
                                    id={subRoute.id}
                                    type='radio'
                                    name='submenu'
                                    onClick={() => onClick(subRoute.path)}
                                    checked={
                                        (!subRoute.mode && subRoute.path === currentPage) ||
                                        (subRoute.mode && 
                                            subRoute.mode === mode && 
                                            subRoute.path.includes(currentPage))
                                    }
                                    onChange={() => { }}
                                />
                                <label
                                    className={`${style.SideNav__List__SubLabel__Content} pointer`}
                                    htmlFor={subRoute.id}
                                >
                                    <p className='h10 fc-gray-600'>{subRoute.name}</p>
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}