import unitsStyle from '../../style/units.module.css';
import { AgentCustom } from '../Agent/AgentCustom';
import { WidgetSet } from '../Agent/WidgetSet';
import { DefaultInfo, ExternalKey } from '../Setting/General';
import { InputField } from './InputField';

export const TopAccodian = (props) => {
    const {title, isBadgeText = true, badgeText = '', badgeIcon = '', ContentComp, subText, compProps} = props;
    const arrowRightUrl = "/img/units/accodian_arrow_right.png";
    const arrowDownUrl = "/img/units/accodian_arrow_down.png";
    const isContentOpen = compProps.isContentOpen;
    const setIsContentOpen = compProps.setIsContentOpen;

    const openContents = () => {
        setIsContentOpen(prev => !prev);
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

export const SquaredAccodianList = (props) => {
    const {accodianConfig, compProps} = props;
    const arrowRightUrl = "/img/units/accodian_arrow_right.png";
    const arrowDownUrl = "/img/units/accodian_arrow_down.png";
    const isContentOpen = compProps.isContentOpen;
    const setIsContentOpen = compProps.setIsContentOpen;

    const openContents = () => {
        setIsContentOpen(prev => !prev);
    }

    return (
        <div>
            {
                accodianConfig.map((item, index) => {
                    return (
                        <>
                            <div
                                className={`${unitsStyle.SquaredAccodianList__ListWrapper} pointer`}
                                onClick={() => {openContents()}}
                            >
                                <div className={unitsStyle.SquaredAccodianList__Title}>
                                    <p className="h4 fc-gray-700">{item.accodianText}</p>
                                </div>
                                <img 
                                    src={isContentOpen ? arrowDownUrl : arrowRightUrl} width={24} height={24} 
                                    className='pointer'
                                />
                            </div>
                            {
                                isContentOpen &&
                                <div className={unitsStyle.SquaredAccodianList__BottomWrapper}>
                                    {item.accodianContent.map((content, index) => {
                                        return (
                                            <div className={unitsStyle.SquaredAccodianList__ContentWrapper}>
                                                <div>
                                                    <label className="h11 fc-gray-700">{content.inputLabel}</label>
                                                    {
                                                        content.recommended ?
                                                        <span className="h11 fc-prim-800">{' '}[{content.recommendedText}]</span> :
                                                        <span className="h11 fc-gray-500">{' '}[{content.recommendedText}]</span>
                                                    }
                                                </div>
                                                {
                                                    content.inputType === 'textarea' ?
                                                    <textarea
                                                        type={content.inputType} 
                                                        placeholder={content.inputPlaceholder} 
                                                        className={unitsStyle.SquaredAccodianList__Textarea}
                                                    />
                                                    :
                                                    <input
                                                        type={content.inputType} 
                                                        placeholder={content.inputPlaceholder} 
                                                        className={unitsStyle.SquaredAccodianList__Input}
                                                    />
                                                }
                                            </div>
                                        )
                                    })}
                                </div>
                            }
                        </>
                    )
                })
            }
        </div>
    )
                
    
}