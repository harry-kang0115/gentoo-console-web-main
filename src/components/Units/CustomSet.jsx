import customStyle from '../../style/units.module.css';
import { SampleContents } from '../../data/unitsData';
import { useEffect, useState } from 'react';
import { ChromePicker, SketchPicker } from 'react-color';
import { uploadImg } from '../../apis/services/create/utils';
import CustomTooltip from './CustomTooltip';

export const LogoInput = (props) => {
    const {initLogo, updateSetting} = props;
    const checkFileSize = (e) => {
        const fileSize = e.target?.files[0]?.size;
        const sizeToMB = (fileSize / (1024 * 1024)).toFixed(1);

        if (sizeToMB > 2) {
            alert('2MB 이하 파일만 업로드 가능합니다');
        } else {
            uploadImg(e.target?.files[0], updateSetting);
        }
    }

    return (
        <div className={customStyle.CustomSet__Container}>
            <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>프로필</p>
            <div className='spacing-8' />
            <div>
                <label htmlFor='profile' style={{position: 'relative'}}>
                    <img 
                        src='/img/units/preview-logo-selection.png' width={32} height={32}
                        style={{position: 'absolute', bottom: 2, left: 48, cursor: 'pointer'}}
                    />
                    {/* <img src='/img/units/preview-logoinput.png' width={80} height={80} /> */}
                    <img src={initLogo} width={80} height={80} style={{cursor: 'pointer'}}/>
                </label>
                <input 
                    type='file' id='profile' name='profile' accept='.png, .jpg' 
                    className='visually-hidden' 
                    onChange={(e) => checkFileSize(e)}
                />
                <div className='spacing-8' />
                <p className='h12 fc-gray-500' >png, jpg 형식, 2MB 이하 파일만 업로드 가능합니다</p>
            </div>
        </div>
    )
}

export const NameInput = (props) => {
    const {initName, updateSetting} = props;

    return (
        <div className={customStyle.CustomSet__Container}>
            <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>에이전트 이름</p>
            <div className='spacing-8' />
            <input 
                type='text' 
                defaultValue={initName}
                className={customStyle.CustomSet__TextInput}
                onChange={(e) => updateSetting('name', e.target.value)}
            />
        </div>
    )
}

export const ColorInput = (props) => {
    const {initColor, updateSetting, setCarouselVisible} = props;
    const [background, setBackground] = useState(initColor);
    const [openPicker, setOpenPicker] = useState([false, false, false]);
    const [selected, setSelected] = useState();

    const colorTooltipText = ["채팅창의 대표 색상으로 활용되며, 배경과 텍스트 등 다양한 요소에 사용됩니다. 가독성을 위해 명도가 높은 색상은 피하는 것을 권장합니다", "채팅창에서 보조 색상으로 활용되며, 시작 문구 버튼의 hover 배경색으로 사용됩니다", "채팅창에서 보조 색상으로 활용되며, 예시 문구 버튼의 배경색으로 사용됩니다"];
    const colorName = ["Primary", "Secondary", "Tertiary"]

    const handleChangeComplete = (e, idx) => {
        const newColor = {
            hex: e.hex,
            rgb: e.rgb,
            red: e.rgb.r,
            green: e.rgb.g,
            blue: e.rgb.b,
            alpha: e.rgb.a,
        }
        let newColorInput = initColor;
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
        setCarouselVisible(false);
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
            <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>테마 색상</p>
            <div className='spacing-8' />
            <div className={customStyle.CustomSet__ColorInput__Wrap}>
                {
                    background?.map((data, idx) => {
                        return (
                            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '2px'}}>
                                <div className={`${selected === idx ? customStyle.CustomSet__ColorInput__active : customStyle.CustomSet__ColorInput} pointer`}  onClick={(e) => handleOpenPicker(e, idx)} >
                                    <div className={customStyle.CustomSet__ColorInput__Circle} style={{background: `rgba(${data.red}, ${data.green}, ${data.blue}, ${data.alpha})`}} />
                                    <img 
                                        src={`${selected === idx ? '/img/units/custom-expanded.png' : '/img/units/custom-expand.png'}`} width={24} height={24} 
                                        // onClick={(e) => handleOpenPicker(e, idx)} 
                                    />
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'start'}}>
                                    <p className='h12 fc-gray-500' style={{padding: '4px'}}>{colorName[idx]}</p>
                                    <CustomTooltip tipText={colorTooltipText[idx]}/>
                                </div>
                                {
                                    openPicker[idx] ?
                                    <div style={{position: 'relative'}}>
                                        <div style={{position: 'absolute', zIndex: 2}}>
                                            <div>
                                            <ChromePicker 
                                                color={ background[idx].rgb }
                                                onChange={ (e) => handleChangeComplete(e, idx) }
                                            />
                                            </div>
                                        </div>
                                        <div style={{position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 1}} onClick={(e) => {handleClosePicker(e)}} />
                                    </div> : 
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
    const {initGreeting, updateSetting} = props;

    return (
        <div className={customStyle.CustomSet__Container}>
            <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>시작 문구</p>
            <div className='spacing-8' />
            <input 
                type='text' 
                defaultValue={initGreeting}
                className={customStyle.CustomSet__TextInput}
                onChange={(e) => updateSetting('greetingMessage', e.target.value)}
            />
        </div>
    )
}

// 디자인 및 디스크립션이 아직 완성되지 않았음
export const ExamplesInput = (props) => {
    const {initExamples, updateSetting} = props;
    const [examples, setExamples] = useState(initExamples);
    const [count, setCount] = useState('min');  // min, max, mid
    const [selected, setSelected] = useState();

    useEffect(() => {
        setExamples(initExamples);
    }, [initExamples])

    useEffect(() => {
        if (examples?.length === 3) {
            setCount('min');
        } else if (examples?.length === 7) {
            setCount('max');
        } else {
            setCount('mid')
        }
    }, [examples])

    const handleAddExample = () => {
        if (count !== 'max') {
            setExamples(prevExamples => [...prevExamples, "새 예시"])
        }
    }

    const handleDeleteExample = (idx) => {
        if (count !== 'min') {
            setExamples(prevExamples => prevExamples.filter((_, index) => index !== idx));
        }
    }

    return (
        <div className={customStyle.CustomSet__Container}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px'}}>
                <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>예시 입력 버튼</p>
                <CustomTooltip tipText={"텍스트를 변경할 경우, ‘분석’ 탭의 ‘시작 예시 문구 순위’에 영향이 있을 수 있습니다\n\n예시 입력 버튼의 순서는 텍스트 길이에 따라 자동으로 변동되며 임의로 순서를 바꿀 수 없습니다."} />
            </div>
            <div className='spacing-8' />
            <div style={{ display: 'flex', flexDirection: 'column'}}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px'}}>
                    {
                        examples?.map((data, idx) => {
                            return (
                                <div key={idx} style={{ display: 'flex', width: '300px', height: '48px', borderRadius: '10px', background: '#F6F6F6', padding: '14px 16px', gap: '8px', justifyContent: 'start' }}>
                                    <div style={{ display: 'flex', width: '20px', height: '20px', borderRadius: '4px', borderWidth: '1px', background: 'white', borderColor: '#E1E1E1', justifyContent: 'center', alignItems: 'center'}}>
                                        <p className='h9 fc-gray-500'>
                                            {idx + 1}
                                        </p>
                                    </div>
                                    <input 
                                        type='text' 
                                        value={data}
                                        onChange={(e) => {
                                            const updatedExamples = [...examples];
                                            updatedExamples[idx] = e.target.value;
                                            setExamples(updatedExamples);
                                            updateSetting('examples', updatedExamples);
                                        }}
                                        style={{ width: '212px', background: 'transparent', border: 'transparent' }}
                                    />
                                    { count !== 'min' ? 
                                        <div style={{ display: 'flex', width: '20px', height: '20px', justifyContent: 'center', alignItems: 'center'}} onClick={() => {handleDeleteExample(idx)}}>
                                            <img src='/img/units/close.png' width={12} height={12} alt=''/> 
                                        </div>
                                        : null
                                    }
                                </div>
                            )
                        })
                    }
                </div>
                <div className='spacing-12' />
                <div style={{ display: 'flex', width: '300px', height: '43px', background: 'white', borderColor: '#E1E1E1', borderWidth: '1px', justifyContent: 'center', alignItems: 'center'}} onClick={handleAddExample}>
                    <p className='h7 fc-gray-800'>
                        항목 추가
                    </p>
                </div>
            </div>
        </div>
    )
}

export const CarouselTypeInput = (props) => {
    const {initCarouselType, updateSetting, setCarouselVisible} = props;
    const [selected, setSelected] = useState(initCarouselType);

    const handleClickInput = (e) => {
        e.stopPropagation();
        const value = e.target.value;
        updateSetting('carouselType', value);
        setSelected(value);
        setCarouselVisible(true);
    }

    useEffect(() => {
        setSelected(initCarouselType);
    }, [initCarouselType])

    return (
        <div className={customStyle.CustomSet__Container}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px'}}>
                <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>상품 표시 유형</p>
                <CustomTooltip tipText={"고객이 상품 추천을 요청했을 때 사용되는 답변 형태입니다"} />
            </div>
            <div className='spacing-8' />
            <div className={customStyle.CustomSet__CrsTypeWrap}>
                <div style={{textAlign: 'center'}}>
                    <label htmlFor='single'>
                        <div 
                            className={`${customStyle.CustomSet__CrsType__single} ${selected === 'single' && customStyle.CustomSet__CrsType__activate}`}
                            // style={{border: '2px solid #bbb'}}
                        >
                            <img src='/img/units/custom-carousel-single.png' width={114} />
                        </div>
                    </label>
                    <input 
                        type='radio' id='single' name='carousel-type' value='single'
                        className='visually-hidden'
                        // disabled={true}
                        onClick={(e) => {handleClickInput(e)}}
                    />
                    <div className='spacing-8' />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px'}}>
                        <p className={`h7 ${selected === 'single' ? 'fc-prim-800' : 'fc-gray-600'}`}>단독형</p>
                        <CustomTooltip tipText={"상품 N개를 추천하며, 한 화면에 1개만 표시해 집중도를 높입니다."} />
                    </div>
                </div>
                <div style={{textAlign: 'center'}}>
                    <label htmlFor='horizontal'>
                    <div className={`${customStyle.CustomSet__CrsType__horizontal} ${selected === 'horizontal' && customStyle.CustomSet__CrsType__activate}`}>
                            <img src='/img/units/custom-carousel-horizontal.png' width={117} />
                        </div>
                    </label>
                    <input 
                        type='radio' id='horizontal' name='carousel-type' value='horizontal'
                        className='visually-hidden'
                        //disabled={true}
                        onClick={(e) => {handleClickInput(e)}}
                    />
                    <div className='spacing-8' />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px'}}>
                        <p className={`h7 ${selected === 'horizontal' ? 'fc-prim-800' : 'fc-gray-600'}`}>가로형</p>
                        <CustomTooltip tipText={"상품 N개를 추천하며, 화면에는 한 번에 3개씩 목록 형태로 표시합니다. 다양한 상품을 한눈에 볼 수 있습니다"} />
                    </div>
                </div>
            </div>
        </div>
    )
}

/* export const CarouselDirInput = (props) => {
    const {initImageRatio, updateSetting} = props;
    const [selected, setSelected] = useState(initImageRatio);

    const handleClickRadio = (e) => {
        updateSetting('imageRatio', e.target.id);
        setSelected(e.target.id);
    }

    useEffect(() => {
        setSelected(initImageRatio)
    }, [initImageRatio])

    return (
        <div className={customStyle.CustomSet__Container}>
            <p style={{width: 'fit-content'}} className='h6 fc-gray-600'>이미지 비율</p>
            <div className='spacing-8' />
            <div className={customStyle.CustomSet__RadioWrapVert}>
                <div style={{display: 'flex'}}>
                    <input 
                        type='radio'
                        id='carousel-vertical' 
                        disabled={true}
                        checked={selected === 'carousel-vertical' ? true : false}
                        onChange={(e) => handleClickRadio(e)}
                    />
                    <div className='spacing-16' />
                    <label htmlFor='carousel-vertical' className={`h7 ${selected === 'carousel-vertical' ? 'fc-gray-600' : 'fc-gray-600'}`}>세로형</label>
                </div>
                <div style={{display: 'flex'}}>
                    <input 
                        type='radio'
                        id='carousel-horizontal' 
                        disabled={true}
                        checked={selected === 'carousel-horizontal' ? true : false}
                        onChange={(e) => handleClickRadio(e)}
                    />
                    <div className='spacing-16' />
                    <label htmlFor='carousel-horizontal' className={`h7 ${selected === 'carousel-horizontal' ? 'fc-prim-800' : 'fc-gray-600'}`}>가로형</label>
                </div>
            </div>
        </div>
    )
} */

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
        console.log('handleClickAdd called');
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


