import customStyle from '../../style/units.module.css';
import { useEffect, useState, useRef } from 'react';
import { ChromePicker, SketchPicker } from 'react-color';
import { uploadImg } from '../../apis/services/create/utils';
import { CustomTooltip, CustomRefreshTooltip } from './CustomTooltip';
import { generateStartExample } from '../../apis/services/create/api';
import { CustomColorPicker } from './CustomColorPicker';

export const LogoInput = (props) => {
    const {initLogo, updateSetting, avatarList, selectedAvatarId, setSelectedAvatarId, setPreviewState} = props;
    const [avatarPickerVisible, setAvatarPickerVisible] = useState(false);

    const handlePickerClose = (e) => {
        e?.stopPropagation();
        setAvatarPickerVisible(false);
    }

    return (
        <div className={customStyle.CustomSet__Container}>
            <div className={customStyle.CustomSet__Title}>
                <p className='h6 fc-gray-600 w-fit-content'>아바타</p>
                <CustomTooltip tipText={"아바타를 설정하면 플로팅 버튼, 프로필, 로딩 애니메이션까지 하나의 스타일로 자동 적용됩니다"} />
            </div>
            <div className='spacing-8' />
            <div>
                <div 
                    className={customStyle.CustomSet__LogoInput__ImgWrap}
                    onClick={() => {
                        setAvatarPickerVisible(true);
                    }}
                >
                    <img 
                        src='/img/units/preview-logo-selection.png'
                        className={customStyle.CustomSet__LogoInput__Img}
                        alt='logo-selection'
                    />
                    <img src={avatarList.find(avatar => avatar.avatarId === selectedAvatarId)?.profileAsset} width={80} height={80} alt='avatar'/>
                    {
                        avatarPickerVisible &&
                        <>
                        <div className={customStyle.CustomSet__LogoInput__AvatarPicker}>
                            <div className={customStyle.CustomSet__LogoInput__AvatarItems}>
                                {
                                    avatarList.map((avatar) => {
                                        return (
                                            <div 
                                                className={`${selectedAvatarId === avatar.avatarId ? customStyle.CustomSet__LogoInput__AvatarItem__selected : customStyle.CustomSet__LogoInput__AvatarItem__default}`} 
                                                key={avatar.avatarId} 
                                                onClick={() => {
                                                    setPreviewState('loading');
                                                    setSelectedAvatarId(avatar.avatarId)
                                                    updateSetting('avatar', avatar);
                                                }}
                                            >
                                                <img src={avatar.profileAsset} width={40} height={40} alt='avatar'/>
                                            </div>
                                        )
                                    })
                                }
                                <div 
                                    className={customStyle.CustomSet__LogoInput__AvatarItem__default}  
                                    onClick={() => {
                                        window.open('https://gentoo.gitbook.io/gentoo/onboarding/images', '_blank');
                                    }}
                                >
                                    <img 
                                        src='/img/units/add-icon-gray.png' 
                                        width={32} 
                                        height={32} 
                                        alt='add more avatars'
                                        style={{
                                            filter: 'brightness(0) saturate(100%) invert(76%) sepia(0%) saturate(0%) hue-rotate(358deg) brightness(103%) contrast(88%)'
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                        <div 
                            className={customStyle.CustomSet__LogoInput__AvatarPickerClose} 
                            onClick={(e) => handlePickerClose(e)} 
                        />
                        </>
                    }
                </div>
                <div className='spacing-8' />
                <p className='h12 fc-gray-500' >고객이 보게될 아바타를 설정해주세요</p>
            </div>
        </div>
    )
}

export const NameInput = (props) => {
    const {initName, updateSetting, setPreviewState} = props;

    return (
        <div className={customStyle.CustomSet__Container}>
            <p className='h6 fc-gray-600 w-fit-content'>에이전트 이름</p>
            <div className='spacing-8' />
            <div className={customStyle.CustomSet__TextInputWrap}>
                <input 
                    type='text' 
                    defaultValue={initName}
                    className={customStyle.CustomSet__TextInput}
                    onChange={(e) => {
                        updateSetting('name', e.target.value);
                    }}
                    onFocus={() => {
                        setPreviewState('default');
                    }}
                />
            </div>
        </div>
    )
}

export const ColorInput = (props) => {
    const {initColor, updateSetting, setPreviewState} = props;
    const [background, setBackground] = useState(initColor);
    const [openPicker, setOpenPicker] = useState([false, false, false]);
    const [selected, setSelected] = useState();

    const colorTooltipText = ["사용자 발화 말풍선의 배경색과 예시 버튼의 텍스트 색 등 다양한 요소에 사용되는 대표 색상입니다. 가독성을 위해 명도가 높은 색상은 피하는 것을 권장합니다", 
        "예시 버튼에 마우스를 올렸을 때 변경되는 배경색으로 사용됩니다", 
        "예시 버튼의 배경색으로 사용됩니다"];
    const colorName = ["대표색", "버튼 호버색", "버튼 배경색"]

    const handleChangeComplete = (e, idx) => {
        const newColor = {
            hex: e.hex,
            rgb: e.rgb,
            red: e.rgb.r,
            green: e.rgb.g,
            blue: e.rgb.b,
            alpha: e.rgb.a,
        }
        let newColorInput = [...initColor];
        newColorInput[idx] = newColor;

        updateSetting('colorCode', newColorInput);
    };

    const handleOpenPicker = (e, idx) => {
        // e?.stopPropagation();
        let copy = [...openPicker];
        copy = [false, false, false];
        copy[idx] = true;
        setSelected(idx);
        setOpenPicker(copy);
        setPreviewState('default');
    }

    const handleClosePicker = (e) => {
        e?.stopPropagation();
        setSelected();
        setOpenPicker([false, false, false]);
    }
    
    useEffect(() => {
        setBackground(initColor);
        setSelected(initColor);
    }, [initColor])

    return (
        <div className={customStyle.CustomSet__Container}>
            <p className='h6 fc-gray-600 w-fit-content'>테마 색상</p>
            <div className='spacing-8' />
            <div className={customStyle.CustomSet__ColorInput__Wrap}>
                {
                    background?.map((data, idx) => {
                        return (
                            <div key={idx} className={customStyle.CustomSet__ColorInput__Block}>
                                <div className={`${selected === idx ? customStyle.CustomSet__ColorInput__active : customStyle.CustomSet__ColorInput} pointer`}  onClick={(e) => handleOpenPicker(e, idx)} >
                                    <div className={customStyle.CustomSet__ColorInput__Circle} style={{background: `rgba(${data.red}, ${data.green}, ${data.blue}, ${data.alpha})`}} />
                                    <img 
                                        src={`${selected === idx ? '/img/units/custom-expanded.png' : '/img/units/custom-expand.png'}`} width={24} height={24} 
                                    />
                                </div>
                                <div className={customStyle.CustomSet__ColorInput__NameWrap}>
                                    <p className='h12 fc-gray-500' style={{padding: '4px'}}>{colorName[idx]}</p>
                                    <CustomTooltip tipText={colorTooltipText[idx]}/>
                                </div>
                                {
                                    openPicker[idx] ?
                                    <>
                                        <div className={customStyle.CustomSet__ColorInput__PickerWrap}>
                                            <CustomColorPicker 
                                                hex={ background[idx].hex }
                                            onChange={ (e) => handleChangeComplete(e, idx) }
                                        />
                                    </div>
                                    <div className={customStyle.CustomSet__ColorInput__PickerClose} onClick={(e) => {handleClosePicker(e)}} />
                                    </>
                                    : 
                                    null
                                }
                            </div>
                        )
                    })
                }
            </div>
        </div>
    )
}

export const GreetingInput = (props) => {
    const {initGreeting, updateSetting, setPreviewState} = props;

    return (
        <div className={customStyle.CustomSet__Container}>
            <p className='h6 fc-gray-600 w-fit-content'>시작 문구</p>
            <div className='spacing-8' />
            <div className={customStyle.CustomSet__TextInputWrap}>
                <input 
                    type='text' 
                    defaultValue={initGreeting}
                    className={customStyle.CustomSet__TextInput}
                    onChange={(e) => {
                        updateSetting('greetingMessage', e.target.value);
                    }}
                    onFocus={() => {
                        setPreviewState('default');
                    }}
                />
            </div>
        </div>
    )
}

export const ExamplesInput = (props) => {
    const {initExamples, updateSetting, partnerId, setIsNoticeBannerVisible, setPreviewState} = props;
    const [examples, setExamples] = useState(
        initExamples?.map((text, idx) => {
            const lengthError = text.length < 1 || text.length > 30;
            return {
                id: idx + 1,
                text,
                generating: false,
                error: false,
                lengthError: lengthError,         // 1자 이상, 30자 이하 체크
            }
        }) || []
    );
    const generatingText = "문장을 조립하고 있습니다...";
    // example input 사이즈 조정 용도
    const textareaRefs = useRef(new Map());
    const hiddenDivRefs = useRef(new Map());
    const observerRefs = useRef(new Map());
    const isAdjustingRefs = useRef(new Map());

    const adjustTextareaHeight = (id, textarea, hiddenDiv) => {
        if (!textarea || !hiddenDiv) return;
        const adjusting = isAdjustingRefs.current.get(id);
        if (adjusting) return;
        
        isAdjustingRefs.current.set(id, true);
        
        const parentWidth = textarea.parentElement.offsetWidth;
        
        const computedStyle = window.getComputedStyle(textarea);
        Object.assign(hiddenDiv.style, {
            width: `${parentWidth}px`,
            padding: computedStyle.padding,
            boxSizing: computedStyle.boxSizing,
            lineHeight: computedStyle.lineHeight,
            font: computedStyle.font,
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
        });

        hiddenDiv.textContent = textarea.value || '';
        const newHeight = Math.max(28, hiddenDiv.scrollHeight);
        
        if (parseInt(textarea.style.height) !== newHeight) {
            textarea.style.height = `${newHeight}px`;
        }

        requestAnimationFrame(() => {
            isAdjustingRefs.current.set(id, false);
        });
    };

    // adjustTextareaHeight 디바운싱 처리: timeout을 이용하여 한번만 일어나도록 함
    const debouncedAdjustHeight = (() => {
        const timeouts = new Map();
        return (id, textarea, hiddenDiv) => {
            if (timeouts.has(id)) {
                clearTimeout(timeouts.get(id));
            }
            const timeoutId = setTimeout(() => {
                adjustTextareaHeight(id, textarea, hiddenDiv);
                timeouts.delete(id);
            }, 0); 
            
            timeouts.set(id, timeoutId);
        };
    })();

    useEffect(() => {
        const newExamples = initExamples?.map((text, idx) => ({
            id: idx + 1,
            text,
            generating: false,
            error: false,
            lengthError: false,
        })) || [];

        setExamples((prevExamples) => {
            const isIdentical =
                prevExamples.length === newExamples.length &&
                prevExamples.every((ex, index) => ex.text === newExamples[index].text);
            
            return isIdentical ? prevExamples : newExamples;
        });
    }, [initExamples])

    useEffect(() => {
        const setupRefs = () => {
            examples.forEach((ex) => {
                const textarea = textareaRefs.current.get(ex.id);
                const hiddenDiv = hiddenDivRefs.current.get(ex.id);
                const wrapper = textarea?.parentElement;
        
                if (textarea && hiddenDiv && wrapper && !observerRefs.current.has(ex.id)) {
                    let lastWidth = wrapper.offsetWidth;
                    
                    const observer = new ResizeObserver(([entry]) => {
                        const currentWidth = entry.contentRect.width;
                        // Only trigger if width actually changed
                        if (currentWidth !== lastWidth) {
                            lastWidth = currentWidth;
                            debouncedAdjustHeight(ex.id, textarea, hiddenDiv);
                        }
                    });
                    
                    observer.observe(wrapper);
                    observerRefs.current.set(ex.id, observer);
                }
            });
        };

        requestAnimationFrame(() => {
            setupRefs();
            examples.forEach((ex) => {
                const textarea = textareaRefs.current.get(ex.id);
                const hiddenDiv = hiddenDivRefs.current.get(ex.id);
                if (textarea && hiddenDiv) {
                    adjustTextareaHeight(ex.id, textarea, hiddenDiv);
                }
            });
        });

        if (examples && examples.length > 0) {
            const errorExamples = examples.filter(ex => ex.error || ex.lengthError);
            setIsNoticeBannerVisible(errorExamples.length !== 0);
            updateSetting('examples', examples.map((ex) => ex.text));
        }

        return () => {
            observerRefs.current.forEach((observer) => observer.disconnect());
            observerRefs.current.clear();
            isAdjustingRefs.current.clear();
        };
    }, [examples]);

    const handleAddExample = () => {
        setPreviewState('default');
        if (examples.length < 7) {
            const newExample = {
                id: Date.now(), // unique ID
                text: generatingText,
                generating: true,
                error: false,
                lengthError: false,
            };

            setExamples(prevExamples => [...prevExamples, newExample]);
            generateStartExample(partnerId, 1)
                .then(res => {
                    const newExampleText = res?.examples?.[0] || null;
                    setExamples((prev) =>
                        prev.map((ex) =>
                            ex.id === newExample.id
                                ? (
                                    newExampleText ?
                                    { ...ex, text: newExampleText, generating: false, error: false, lengthError: false } :
                                    { ...ex, text: '', generating: false, error: true, lengthError: false }
                                )
                                : ex
                        )
                    );             
                })
                .catch(() => {
                    setExamples((prev) =>
                        prev.map((ex) =>
                            ex.id === newExample.id
                                ? { ...ex, text: '', generating: false, error: true, lengthError: false }
                                : ex
                        )
                    );
                });
        }
    }

    const handleGenerate = (id) => {
        setExamples((prev) =>
            prev.map((ex) =>
                ex.id === id
                    ? { ...ex, text: generatingText, generating: true, error: false, lengthError: false }
                    : ex
            )
        );
        generateStartExample(partnerId, 1)
            .then(res => {
                const newExampleText = res?.examples?.[0] || null;
                setExamples((prev) => 
                    prev.map((ex) =>
                        ex.id === id
                        ? (
                            newExampleText ?
                            { ...ex, text: newExampleText, generating: false, error: false, lengthError: false } : 
                            { ...ex, text: '', generating: false, error: true, lengthError: false }
                        )
                        : ex
                    )
                );  
            })
            .catch(() => {
                setExamples((prev) =>
                    prev.map((ex) =>
                        ex.id === id
                            ? { ...ex, text: '', generating: false, error: true, lengthError: false }
                            : ex
                    )
                );
            });
    }

    const handleDeleteExample = (id) => {
        if (examples?.length > 3) {
            setExamples(prevExamples => prevExamples.filter((ex) => ex.id !== id));
        }
    }

    return (
        <div className={customStyle.CustomSet__Container}>
            <div className={customStyle.CustomSet__Title}>
                <p className='h6 fc-gray-600 w-fit-content'>시작 예시 버튼</p>
                <CustomTooltip tipText={"예시 버튼은 콘솔에 표시되는 순서와 관계없이 무작위로 보여집니다"} />
            </div>
            <div className='spacing-8' />
            <div className={customStyle.CustomSet__ExInput__Wrap}>
                <div className={customStyle.CustomSet__ExInput__ExList}>
                    {
                        examples?.map((ex, idx) => {
                            return (
                                <div key={ex.id} className={customStyle.CustomSet__ExInput__InputFieldGuide}>
                                    <div className={customStyle.CustomSet__ExInput__ExWrap}>
                                        <div className={`${ex.error || ex.lengthError ? customStyle.CustomSet__ExInput__ExBox__error : customStyle.CustomSet__ExInput__ExBox__default}`}>
                                            <div className={customStyle.CustomSet__ExInput__ExIndex}>
                                                <p className='h9 fc-gray-500'>
                                                    {idx + 1}
                                                </p>
                                            </div>
                                            <div 
                                                className={customStyle.CustomSet__ExInput__ExTextWrap}
                                            >
                                                <div 
                                                    className="hidden-text-measure"
                                                    ref={(el) => {
                                                        if (el) {
                                                            hiddenDivRefs.current.set(ex.id, el);
                                                            el.style.cssText = `
                                                                visibility: hidden;
                                                                position: absolute;
                                                                white-space: pre-wrap;
                                                                word-wrap: break-word;
                                                                overflow-wrap: break-word;
                                                                overflow: hidden;
                                                                width: 100%;
                                                            `;
                                                        }
                                                    }}
                                                />
                                                <textarea 
                                                    value={ex.text}
                                                    className={`h7 ${ex.generating ? 'fc-gray-400' : 'fc-gray-800'} ${customStyle.CustomSet__ExInput__ExText}`}
                                                    onChange={(e) => {
                                                        const text = e.target.value;
                                                        const lengthError = text.length < 1 || text.length > 30;
                                                        setExamples(prev => 
                                                            prev.map(item => 
                                                                item.id === ex.id 
                                                                    ? { ...item, text: e.target.value, error: false, lengthError: lengthError }
                                                                    : item
                                                            )
                                                        );
                                                    }}
                                                    disabled={ex.generating}
                                                    onInput={(e) => {
                                                        const textarea = e.target;
                                                        const hiddenDiv = hiddenDivRefs.current.get(ex.id);
                                                        debouncedAdjustHeight(ex.id, textarea, hiddenDiv);
                                                    }}
                                                    ref={(el) => {
                                                        if (el) {
                                                            textareaRefs.current.set(ex.id, el);
                                                        }
                                                    }}
                                                    onFocus={() => {
                                                        setPreviewState('default');
                                                    }}
                                                />
                                            </div>
                                            <div onClick={() => {
                                                setPreviewState('default');
                                                handleGenerate(ex.id);
                                            }}>
                                                <CustomRefreshTooltip tipText="예시 문구 재생성" isGenerating={ex.generating}/>
                                            </div> 
                                        </div>
                                        <div className='spacing-8'/>
                                        { examples?.length > 3 ? 
                                            <div className={customStyle.CustomSet__ExInput__ExRemove} onClick={() => {handleDeleteExample(ex.id)}}>
                                                <img src='/img/units/close.png' width={12} height={12} alt='' className='pointer'/> 
                                            </div>
                                            : 
                                            <div className={customStyle.CustomSet__ExInput__padding}/>
                                        }
                                    </div>
                                    {
                                        (ex.error || ex.lengthError) &&
                                        <>
                                        <div className='spacing-6'/>
                                        <div className={customStyle.CustomSet__ExInput__ExGuide}>
                                            <img src='/img/units/input-error.png' width={16} height={16} alt=''/>
                                            <div className='spacing-4'/>
                                            <p className='h13 fc-warning'>{ex.error ? '생성에 실패했습니다. 다시 시도해 주세요' : '30자 이내로 입력해주세요'}</p>
                                        </div>
                                        </>
                                    }
                                </div>
                            )
                        })
                    }
                </div>
                <div className='spacing-12' />
                <div className={customStyle.CustomSet__ExInput__AddBtnWrap}>
                    {
                        examples?.length < 7 ?
                        <div className={customStyle.CustomSet__ExInput__AddBtn__default} onClick={handleAddExample}>
                            <p className='h7 fc-gray-800'>항목 추가</p>
                        </div> :
                        <div className={customStyle.CustomSet__ExInput__AddBtn__disabled}>
                            <p className='h7 fc-gray-500'>항목 추가</p>
                        </div>
                    }
                </div>
                <div className='spacing-12' />
            </div>
        </div>
    )
}

export const CarouselTypeInput = (props) => {
    const {initCarouselType, updateSetting, setPreviewState} = props;
    const [selected, setSelected] = useState(initCarouselType);

    const handleClickInput = (e) => {
        e.stopPropagation();
        const value = e.target.value;
        updateSetting('carouselType', value);
        setSelected(value);
        setPreviewState('carousel');
    }

    useEffect(() => {
        setSelected(initCarouselType);
    }, [initCarouselType])

    return (
        <div className={customStyle.CustomSet__Container}>
            <div className={customStyle.CustomSet__Title}>
                <p className='h6 fc-gray-600 w-fit-content'>상품 표시 유형</p>
                <CustomTooltip tipText={"고객이 상품 추천을 요청했을 때 사용되는 답변 형태입니다"} />
            </div>
            <div className='spacing-8' />
            <div className={customStyle.CustomSet__CrsTypeScrollWrap}>
                <div className={customStyle.CustomSet__CrsTypeScroll}>
                    <div className={customStyle.CustomSet__CrsTypeItems}>
                        <div className={customStyle.CustomSet__CrsTypeItem}>
                            <label htmlFor='single'>
                                <div className={`${customStyle.CustomSet__CrsType__single} ${selected === 'single' && customStyle.CustomSet__CrsType__activate}`}>
                                    <img src='/img/units/custom-carousel-single.png' width={114} />
                                </div>
                            </label>
                            <input 
                                type='radio' id='single' name='carousel-type' value='single'
                                className='visually-hidden'
                                onClick={(e) => {handleClickInput(e)}}
                            />
                            <div className='spacing-8' />
                            <div className={customStyle.CustomSet__CrsType__NameWrap}>
                                <p className={`h7 ${selected === 'single' ? 'fc-prim-800' : 'fc-gray-600'}`}>단독형</p>
                                <CustomTooltip tipText={"상품 N개를 추천하며, 한 화면에 1개만 표시해 집중도를 높입니다."} />
                            </div>
                        </div>
                        <div className='spacing-8'/>
                        <div className={customStyle.CustomSet__CrsTypeItem}>
                            <label htmlFor='carousel-horizontal'>
                                <div className={`${customStyle.CustomSet__CrsType__horizontal} ${selected === 'carousel-horizontal' && customStyle.CustomSet__CrsType__activate}`}>
                                    <img src='/img/units/custom-carousel-horizontal.png' width={114} />
                                </div>
                            </label>
                            <input 
                                type='radio' id='carousel-horizontal' name='carousel-type' value='carousel-horizontal'
                                className='visually-hidden'
                                onClick={(e) => {handleClickInput(e)}}
                            />
                            <div className='spacing-8' />
                            <div className={customStyle.CustomSet__CrsType__NameWrap}>
                                <p className={`h7 ${selected === 'carousel-horizontal' ? 'fc-prim-800' : 'fc-gray-600'}`}>리스트형</p>
                                <CustomTooltip tipText={"상품 N개를 추천하며, 화면에는 한 번에 3개씩 목록 형태로 표시합니다. 텍스트 위주로 상품을 보여주고자 할 때 적합합니다"} />
                            </div>
                        </div>
                        <div className='spacing-8'/>
                        <div className={customStyle.CustomSet__CrsTypeItem}>
                            <label htmlFor='carousel-vertical'>
                                <div className={`${customStyle.CustomSet__CrsType__vertical} ${selected === 'carousel-vertical' && customStyle.CustomSet__CrsType__activate}`}>
                                    <img src='/img/units/custom-carousel-vertical.png' width={114} />
                                </div>
                            </label>
                            <input 
                                type='radio' id='carousel-vertical' name='carousel-type' value='carousel-vertical'
                                className='visually-hidden'
                                onClick={(e) => {handleClickInput(e)}}
                            />
                            <div className='spacing-8' />
                            <div className={customStyle.CustomSet__CrsType__NameWrap}>
                                <p className={`h7 ${selected === 'carousel-vertical' ? 'fc-prim-800' : 'fc-gray-600'}`}>카드형</p>
                                <CustomTooltip tipText={"상품 N개를 추천하며, 화면에는 한 번에 3개씩 세로 형태로 표시합니다. 이미지 위주로 상품을 보여주고자 할 때 적합합니다"} />
                            </div>
                        </div>
                    </div>
                    <div className='spacing-8'/>
                </div>
            </div>
        </div>
    )
}

export const ExceptKeyword = (props) => {
    const {initKeywords, updateSetting} = props;
    const [isInputFocused, setisInputFocused] = useState(false);
    const [input, setInput] = useState('');
    const [inputArr, setInputArr] = useState(initKeywords);

    const handleFocusInput = () => {
        setisInputFocused(true);
    }

    const handleBlurInput = () => {
        if (input.length === 0) setisInputFocused(false);
    }

    const handleChangeInput = (e) => {
        setInput(e.target.value);
    }

    const handleClickAdd = (e) => {
        if (input.length === 0) return;
        let arr = [...inputArr];
        arr.push(input);
        setInput('');
        setInputArr(arr);
        updateSetting('exceptKeyword', arr);
        setisInputFocused(false);
    }

    const handleClickDelete = (idx) => {
        let arr = [...inputArr];
        arr.splice(idx, 1);
        setInputArr(arr);
        updateSetting('exceptKeyword', arr);
    }

    return (
        <div className={customStyle.CustomSet__Container}>
            <p style={{width: '56px'}} className='h6 fc-gray-600'>제외 키워드</p>
            <div className='spacing-32' />
            <div style={{width: '100%'}}>
                <div className={customStyle.CustomSet__ExKeywords__TextInputWrap} style={{border: isInputFocused && `1px solid #154cca`}}>
                    <input 
                        type='text' 
                        placeholder=''
                        className={customStyle.CustomSet__ExKeywords__TextInput}
                        onFocus={() => handleFocusInput()}
                        onBlur={() => handleBlurInput()}
                        onChange={(e) => handleChangeInput(e)}
                        value={input}
                    />
                    {
                        isInputFocused &&
                        <img 
                            src='/img/units/custom-add.png' width={24} height={24}
                            onClick={(e) => handleClickAdd(e)}
                        />
                    }
                </div>
                <div className='spacing-8' />
                <div className={customStyle.CustomSet__ExKeywords__KeywordsWrap}>
                    {
                        inputArr.map((keyword, idx) => {
                            return (
                                    <div key={idx} className={customStyle.CustomSet__ExKeywords__Keyword}>
                                        <p className='h7 fc-gray-700'>{keyword}</p>
                                        <img 
                                            src='/img/units/toast-close.png' width={24} height={24} 
                                            onClick={() => handleClickDelete(idx)}
                                        />
                                    </div>
                                )
                            }
                        )
                    }
                </div>
            </div>
        </div>
    )
}

export const PositionRangeInput = (props) => {
    const { label, axis, positions, deployedPositions, setPositions, disabled, max } = props;
    const value = positions[axis];
    const deployedValue = deployedPositions[axis];
    const [inputWidth, setInputWidth] = useState(0);
    const [isThumbHovered, setIsThumbHovered] = useState(false);
    const inputRef = useRef(null);

    useEffect(() => {
        const updateWidth = () => {
            if (inputRef.current) {
                setInputWidth(inputRef.current.offsetWidth);
            }
        };
        updateWidth();
        window.addEventListener('resize', updateWidth);
        return () => window.removeEventListener('resize', updateWidth);
    }, []);

    const handleMouseMove = (e) => {
        if (!inputRef.current) return;

        const rect = inputRef.current.getBoundingClientRect();
        const thumbPosition = ((value/max) * (inputWidth - 24) + 12);
        const mouseX = e.clientX - rect.left;
        
        const thumbWidth = 24;
        const isHoveringThumb = Math.abs(mouseX - thumbPosition) <= thumbWidth / 2;
        
        setIsThumbHovered(isHoveringThumb);
    };

    const handleMouseLeave = () => {
        setIsThumbHovered(false);
    };

    return (
        <div className={customStyle.CustomRange__Container}>
            <label htmlFor={`pos${axis}`} className={`h6 fc-gray-500 ${customStyle.CustomRange__Label}`}>
                {label}
            </label>
            <div className="spacing-16" />
            <div className={customStyle.CustomRange__RangeWrap}>
                <div className={customStyle.CustomRange__MarkerContainer}>
                    <div 
                        className={customStyle.CustomRange__Marker}
                        style={{ '--deployed-position': `${(deployedValue/max) * (inputWidth - 24) + 12}px`}}
                    />
                </div>
                <input 
                    ref={inputRef}
                    type="range" 
                    name={`pos${axis}`}
                    className={customStyle.CustomRange__Input}
                    min={0}
                    max={max}
                    step={1}
                    value={value}
                    style={{
                        '--range-progress': `${(value / max) * 100}%`,
                    }}
                    onChange={(e) => {
                        setPositions(res => ({
                            ...res,
                            [axis]: Number(e.target.value),
                        }))
                    }}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave} 
                    disabled={disabled}
                />
                {isThumbHovered && 
                    <div 
                        className={customStyle.CustomRange__Tooltip}
                        style={{
                            '--position-value': value,
                            '--input-width': `${inputWidth}px`,
                            '--max': max,
                        }}
                    >
                        <p className="h12 fc-white">{value}</p>
                    </div>
                }
            </div>
        </div>
    );
}
