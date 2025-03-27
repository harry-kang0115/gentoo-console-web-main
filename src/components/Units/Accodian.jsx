import { useEffect, useState } from 'react';
import unitsStyle from '../../style/units.module.css';
import { AgentCustom } from '../Agent/AgentCustom';
import { WidgetSet } from '../Agent/WidgetSet';
import { DefaultInfo, ExternalKey } from '../Setting/General';
import { InputField } from './InputField';
import { deleteCustomPrompt, deployCustomPrompt, fetchCustomPrompt, updateCustomPrompt } from '../../apis/api/experiments/api';
import { fetchExperimentInfo, updateExperimentInfo } from '../../apis/services/create/api';
import { customPromptDataInitial } from '../../data/promptData';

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
    const {accodianConfig, promptData, mode, setMode, updatePromptData} = props;
    const arrowUpUrl = "/img/units/chevron-up.png";
    const arrowDownUrl = "/img/units/chevron-down.png";
    console.log('promptData', promptData, mode);
    const [isContentOpen, setIsContentOpen] = useState(new Array(accodianConfig.length).fill(false));
    const [applyPromptData, setApplyPromptData] = useState(null);
    const [accodianContentArray, setAccodianContentArray] = useState(Array.from({length: accodianConfig.length}, () => Array(accodianConfig.length).fill(0)));
    const [currentContentConfig, setCurrentContentConfig] = useState({type: 'basicSettingData', index: 0});
    const [showTooltip, setShowTooltip] = useState(new Array(accodianConfig.length).fill(false));
    const openContents = (index) => {
        setIsContentOpen(prev => {
            const newArray = [...prev];
            newArray[index] = !newArray[index];
            return newArray;
        });
    }

    const handleChangeTextarea = (e, item, contentIndex) => {
        e.stopPropagation();
        console.log('item', item.type, item.accodianContent[contentIndex].inputType, contentIndex);
        if (item.type === 'basicSettingData') {
            updatePromptData('basicSettingData', currentContentConfig.index, {
                ...promptData.basicSettingData,
                [item.accodianContent[contentIndex].inputType]: e.target.value,
            });
        } else if (item.type === 'productSettingData') {
            const copy = promptData.productSettingData ? [...promptData.productSettingData] : [];
            copy[currentContentConfig.index] = {
                ...copy[currentContentConfig.index],
                [item.accodianContent[contentIndex].inputType]: e.target.value,
            };
            console.log('copy @ productSettingData', copy, currentContentConfig.index, item.accodianContent[contentIndex].inputType);
            updatePromptData('productSettingData', currentContentConfig.index, copy);
        } else if (item.type === 'customerServiceSettingData') {
            const copy = promptData.customerServiceSettingData ? [...promptData.customerServiceSettingData] : [];
            copy[currentContentConfig.index] = {
                ...copy[currentContentConfig.index],
                [item.accodianContent[contentIndex].inputType]: e.target.value,
            };
            console.log('copy @ customerServiceSettingData', copy, currentContentConfig.index, item.accodianContent[contentIndex].inputType);
            updatePromptData('customerServiceSettingData', currentContentConfig.index, copy);
        }
    }

    const handleApplyAccodian = (type) => {
        console.log('handleApplyAccodian', type, currentContentConfig.index, promptData);
        let payload = type === 'basicSettingData' ? promptData.basicSettingData : promptData[type][currentContentConfig.index];
        if (currentContentConfig.isNew && type === 'basicSettingData') {
            const initPayload = customPromptDataInitial.basicSettingData;
            initPayload.introduction = promptData.basicSettingData?.introduction;
            initPayload.persona = promptData.basicSettingData?.persona;
            payload = initPayload;
        } else if (type !== 'basicSettingData' && (currentContentConfig.isNew || !promptData[type][0].id)) {
            const initPayload = customPromptDataInitial[type];
            initPayload.condition = promptData[type][currentContentConfig.index || 0]?.condition;
            initPayload.answer = promptData[type][currentContentConfig.index || 0]?.answer;
            payload = initPayload;
        }
        console.log('payload @ handleApplyAccodian', payload);
        updateCustomPrompt(type, payload)
            .then(res => {
                console.log('res', res);
            })
        .catch(err => {
            console.log('err', err);
        })
    }

    const handleDeleteAccodian = (id) => {
        console.log("handleDeleteAccodian", id);
        deleteCustomPrompt(id);
    }

    useEffect(() => {
        if (applyPromptData) {
            console.log('applyPromptData', applyPromptData);
            handleApplyAccodian(applyPromptData);
            setApplyPromptData(null);
        }
    }, [applyPromptData]);

    useEffect(() => {
        if (!promptData?.basicSettingData?.activated) {
            setIsContentOpen(prev => {
                const newArray = [...prev];
                newArray[0] = true;
                return newArray;
            });
        }
    }, []);

    const getAccodianEditor = (item) => {        
        console.log('getAccodianEditor', item, currentContentConfig, promptData);
        const isNew = currentContentConfig.isNew;
        const getInputValue = (item, currentIndex, contentIndex) => {
            console.log('getInputValue', item, currentIndex, contentIndex, isNew);
            if (isNew) return;
            if (item.type === 'basicSettingData') {
                return promptData.basicSettingData[item.accodianContent[contentIndex].inputType];
            } else if (item.type === 'productSettingData' && promptData.productSettingData) {
                return promptData.productSettingData[currentIndex][item.accodianContent[contentIndex].inputType];
            } else if (item.type === 'customerServiceSettingData' && promptData.customerServiceSettingData) {
                return promptData.customerServiceSettingData[currentIndex][item.accodianContent[contentIndex].inputType];
            }
        }

        const textAreaElements = document.getElementsByClassName('textarea');
        console.log('textAreaElements', textAreaElements);
        console.log('textAreaElements', document.getElementsByClassName('textarea'));
        const enabledApply = 
                item.type === 'basicSettingData' && (textAreaElements[0]?.value.length > 0 || textAreaElements[1]?.value.length > 0) ||
                item.type === 'productSettingData' && (textAreaElements[2]?.value.length > 0 && textAreaElements[3]?.value.length > 0) ||
                item.type === 'customerServiceSettingData' && (textAreaElements[4]?.value.length > 0 && textAreaElements[5]?.value.length > 0);
        console.log('enabledApply textAreaElements', enabledApply);

        // console.log('textarea', document.getElementsByClassName('textarea')[0].value.length);
        // const isApplied = document.getElementsByClassName('textarea')[0].value.length > 0;

        return (
            <>
                {
                    item.accodianContent.map((content, contentIndex) => {
                        return (
                            <div className={unitsStyle.SquaredAccodianList__ContentWrapper}>
                                <div>
                                    <label className="h11 fc-gray-700">{content.inputLabel}</label>
                                    {
                                        content.recommendedText.length > 0 &&
                                        <span className={`h11 ${content.recommended ? 'fc-prim-800' : 'fc-gray-500'}`}>{' '}[{content.recommendedText}]</span>
                                    }
                                </div>
                                <div className="spacing-8" />
                                <textarea
                                    id={`${content.inputType}-${contentIndex}`}
                                    type={content.inputType} 
                                    placeholder={content.inputPlaceholder} 
                                    value={
                                        getInputValue(item, currentContentConfig.index, contentIndex)
                                    }
                                    className={`${unitsStyle.SquaredAccodianList__Textarea} textarea`}
                                    style={{height: content.height}}
                                    onChange={(e) => handleChangeTextarea(e, item, contentIndex)}
                                    maxLength={200}
                                />
                                {/* <div>
                                    <p className='h12 fc-gray-500'>{textareaLength[index]}/200</p>
                                </div> */}
                            </div>
                        )
                    })
                }
                <div style={{width: '100%', display: 'flex', justifyContent: 'flex-end'}}>
                    {
                        item.type !== 'basicSettingData' &&
                        <>
                            <button 
                                className={unitsStyle.SquaredAccodianList__Button__cancel}
                                onClick={() => {
                                    setMode({
                                    ...mode,
                                    [item.type]: 'list',
                                    });
                                }}
                            >
                                <p className='h8 pointer fc-gray-500'>취소하기</p>
                            </button>
                            <div className="spacing-8" />
                        </>
                    }
                    <button 
                        className={enabledApply ? unitsStyle.SquaredAccodianList__Button__applied : unitsStyle.SquaredAccodianList__Button__applied__disabled}
                        onClick={() => {
                            if (!enabledApply) return;
                            setMode({
                                ...mode,
                                [item.type]: 'list',
                            });
                            handleApplyAccodian(item.type);
                        }}
                    >
                        <p className={`h8 pointer ${enabledApply ? 'fc-prim-800' : 'fc-gray-500'}`}>적용하기</p>
                    </button>
                </div>
            </>
        )
    }

    const getAccodianList = (item) => {
        const accodianList = item.type === 'productSettingData' ? promptData?.productSettingData : promptData?.customerServiceSettingData;
        return (
            item.type === 'basicSettingData' ?
            <div style={{width: '100%', height: 'fit-content', display: 'flex', flexDirection: 'row', alignItems: 'center'}}>
                <div 
                    style={{width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', cursor: 'pointer'}}
                    onClick={() => {
                        setMode({
                            ...mode,
                            basicSettingData: 'editor',
                        });
                        setCurrentContentConfig({type: 'basicSettingData', index: 0});
                    }}
                >
                    <p className='h8 fc-gray-700'>회사 소개, 페르소나 설정</p>
                    <div className="spacing-8" />
                    <p className='h10 fc-gray-500'>
                        {promptData?.basicSettingData?.introduction}
                    </p>
                </div>
                <div style={{width: 'fit-content', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <label className={unitsStyle.SquaredAccodianList__ListSwitch}>
                        <input 
                            className={unitsStyle.SquaredAccodianList__ListSwitch__input} 
                            type="checkbox" 
                            checked={promptData?.basicSettingData?.activated} 
                            onChange={(e) => {
                                e.stopPropagation();
                                updatePromptData('basicSettingData', 0, {
                                    ...promptData.basicSettingData,
                                    activated: Boolean(e.target.checked),
                                });
                                setApplyPromptData('basicSettingData');
                            }}
                        />
                        <span className={unitsStyle.SquaredAccodianList__ListSwitch__slider}></span>
                    </label>
                    <div className="spacing-16" />
                    <img 
                        src='/img/units/trashcan-icon-g500.png' 
                        width={20} height={20} 
                        className='pointer'
                        onClick={() => {handleDeleteAccodian(promptData.basicSettingData.id)}}
                    />
                </div>
            </div> : 
            <>
                {
                    accodianList?.map((content, contentIndex) => {
                        return (
                            <div style={{width: '100%', height: 'fit-content', display: 'flex', flexDirection: 'row', alignItems: 'center'}}>
                                <div 
                                    style={{width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', cursor: 'pointer'}}
                                    onClick={() => {
                                        setMode({
                                            ...mode,
                                            [item.type]: 'editor',
                                        });
                                        setCurrentContentConfig({type: item.type, index: contentIndex});
                                    }}
                                >
                                    <p className='h8 fc-gray-700'>{content.condition}</p>
                                    <div className="spacing-8" />
                                    <p className='h10 fc-gray-500'>
                                        {content.answer}
                                    </p>
                                </div>
                                <div style={{width: 'fit-content', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                                    <label className={unitsStyle.SquaredAccodianList__ListSwitch}>
                                        <input 
                                            className={unitsStyle.SquaredAccodianList__ListSwitch__input} 
                                            type="checkbox" 
                                            checked={content.activated} 
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                setCurrentContentConfig({type: item.type, index: contentIndex});
                                                const copy = promptData[item.type] ? [...promptData[item.type]] : [];
                                                copy[contentIndex] = {
                                                    ...copy[contentIndex],
                                                    activated: Boolean(e.target.checked),
                                                };
                                                console.log('copy @ handleChangeSwitch', copy, content, contentIndex, item.type);
                                                updatePromptData(item.type, contentIndex, copy);
                                                setApplyPromptData(item.type);
                                            }}
                                        />
                                        <span className={unitsStyle.SquaredAccodianList__ListSwitch__slider}></span>
                                    </label>
                                    <div className="spacing-16" />
                                    <img 
                                        src='/img/units/trashcan-icon-g500.png' 
                                        width={20} height={20} 
                                        className='pointer'
                                        onClick={() => {handleDeleteAccodian(content.id)}}
                                    />
                                </div>
                            </div>
                        )
                    })
                }
                <div style={{width: '100%', display: 'flex', justifyContent: 'flex-end'}}>
                    <button 
                        className={unitsStyle.SquaredAccodianList__Button__add}
                        onClick={() => {
                            setCurrentContentConfig({type: item.type, index: accodianList ? accodianList.length : 0, isNew: true});
                            setMode({
                                ...mode,
                                [item.type]: 'editor',
                            });
                        }}
                    >
                        <p className='h8 fc-white'>프롬프트 추가하기</p>
                        <img src='/img/units/add-icon-white.png' width={16} height={16} />
                    </button>
                </div>
            </>
        )
    }

    return (
        <div>
            {
                accodianConfig.map((item, index) => {
                    if (item.type === 'dataConfig') return null;
                    console.log('item typeeeee', mode[item.type], item.type);
                    return (
                        <>
                            <div
                                className={`${unitsStyle.SquaredAccodianList__ListWrapper} pointer`}
                                onClick={() => {openContents(index)}}
                            >
                                <div className={unitsStyle.SquaredAccodianList__Title}>
                                    <p className="h11 fc-gray-600">{item.accodianText}</p>
                                    <div className="spacing-4" />
                                    <div style={{position: 'relative'}}>
                                        <img 
                                            src='/img/units/tooltip-icon-g400.png' 
                                            width={20} height={20} 
                                            className='pointer'
                                            onMouseOver={() => {setShowTooltip(prev => {
                                                const newArray = [...prev];
                                                newArray[index] = true;
                                                return newArray;
                                            })}}
                                            onMouseLeave={() => {setShowTooltip(prev => {
                                                const newArray = [...prev];
                                                newArray[index] = false;
                                                return newArray;
                                            })}}
                                        />
                                        {
                                            showTooltip[index] &&
                                            <div style={{position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', width: 'fit-content', backgroundColor: '#222', padding: '14px', borderRadius: '10px', boxShadow: '0 4px 20px 0 rgba(0, 0, 0, 0.25)', zIndex: 5}}>
                                                {
                                                    item.tooltipText.map((text, index) => {
                                                        return (
                                                            <p 
                                                                className='h10 fc-gray-400'
                                                                style={{width: '100%', wordBreak: 'keep-all', whiteSpace: 'nowrap'}}
                                                            >{text}</p>
                                                        )
                                                    })
                                                }
                                            </div>
                                        }
                                    </div>
                                </div>
                                <img 
                                    src={isContentOpen[index] ? arrowUpUrl : arrowDownUrl} width={20} height={20} 
                                    className='pointer'
                                />
                            </div>
                            {
                                isContentOpen[index] &&
                                <div className={unitsStyle.SquaredAccodianList__BottomWrapper}>
                                    {
                                        mode[item.type] === 'editor' ?
                                        getAccodianEditor(item) :
                                        getAccodianList(item)
                                    }
                                </div>
                            }
                        </>
                    )
                })
            }
        </div>
    )
}

// example response
// {
//     "basicSettingData": {
//         "id": 9,
//         "activated": 1,
//         "introduction": "자전거를 렌탈, 구매할 수 있는 쇼핑몰입니다.",
//         "persona": "일목요연하게 설명을 잘 해주는 점원"
//     },
//     "productSettingData": [],
//     "customerServiceSettingData": [
//         {
//             "id": 8,
//             "activated": 1,
//             "type": "cs",
//             "condition": "고객이 배송 정보를 물어볼 때",
//             "answer": "배송 정보는 1111-2222로 문의하라고 답한다"
//         }
//     ]
// }