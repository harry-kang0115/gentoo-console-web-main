import style from '../styles/designMode.module.scss';
import agentStyle from '../styles/agentCustom.module.scss';

const FixedPositionFooter = ({
    partnerType,
    isFirstDeploy,
    deployBtnDisabled,
    processDeployBtnClick,
    t,
}: {
    partnerType: string;
    isFirstDeploy: boolean | undefined;
    deployBtnDisabled: boolean;
    processDeployBtnClick: () => void;
    t: (key: string) => string;
}) => {
    return (
        <div className={style.FixedPositionFooter__Container}>
            <div className={style.FixedPositionFooter__Wrapper}>
                <div className={agentStyle.AgentCustom__ButtonWrap}>
                    <button
                        type='button'
                        className={deployBtnDisabled ? 
                            agentStyle.AgentCustom__Button__Inactive : 
                            agentStyle.AgentCustom__Button
                        }
                        onClick={processDeployBtnClick}
                    >
                        <p className='h4 fc-white'>
                            {
                                (partnerType === 'cafe24' || partnerType === 'godomall' || partnerType === 'imweb') ? 
                                    t('designMode.deploy') : 
                                    t('designMode.save')
                            }
                        </p>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default FixedPositionFooter;