import unitsStyle from '../../style/units.module.css';
import { AgentCustom } from '../Agent/AgentCustom';
import { WidgetSet } from '../Agent/WidgetSet';
import { DefaultInfo, ExternalKey } from '../Setting/General';

export const TopAccodian = (props) => {
    const {title, isBadgeText = true, badgeText = '', badgeIcon = '', ContentComp, subText, compProps} = props;
    const arrowRightUrl = "/img/units/accodian_arrow_right.png";
    const arrowDownUrl = "/img/units/accodian_arrow_down.png";
    const isContentOpen = compProps.isContentOpen;
    const setIsContentOpen = compProps.setIsContentOpen;

    const openContents = () => {
        setIsContentOpen(res => {
            const componentName = ContentComp?.name || '';
            console.log("componentName", componentName);
            console.log("prior isContentOpen", res);
            if (['AgentCustom', 'DefaultInfo'].includes(componentName)) {
                console.log("new isContentOpen", [!res[0], res[1]]);
                return [!res[0], res[1]];
            } else if (['WidgetSet', 'ExternalKey'].includes(componentName)) {
                console.log("new isContentOpen", [res[0], !res[1]]);
                return [res[0], !res[1]];
            } else {
                console.log("new isContentOpen", !res);
                return !res;
            }
        })
    }
    
    return (
        <div 
            className={unitsStyle.Accodian__Container}
        >
            <div
                className={`${unitsStyle.Accodian__TopWrapper} pointer`}
                onClick={() => {openContents()}}
            >
                <div className={unitsStyle.Accodian__TopLeft}>
                    <div className={unitsStyle.Accodian__BadgeWrapper}>
                        {
                            isBadgeText ?
                            <div className={unitsStyle.Accodian__TopBadge__primary}>
                                <p className="h8 fc-gray-600">{badgeText}</p>
                            </div>
                            :
                            <img src={badgeIcon} width={33} height={33} />
                        }
                        <div className="spacing-12" />
                        <p className="h4 fc-gray-700">{title}</p>
                    </div>
                    {
                        subText &&
                        <div>
                            <div className="spacing-12" />
                            <p className='h7 fc-gray-600'>{subText}</p>
                        </div>
                    }
                </div>
                <img 
                    src={isContentOpen ? arrowDownUrl : arrowRightUrl} width={24} height={24} 
                    className='pointer'
                />
            </div>
            {
                isContentOpen &&
                <div className={unitsStyle.Accodian__BottomWrapper}>
                    <ContentComp compProps={compProps} />
                </div>
            }
        </div>
    )
}