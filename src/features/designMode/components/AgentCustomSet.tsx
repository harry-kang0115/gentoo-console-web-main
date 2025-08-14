import { CustomTooltip, CustomRefreshTooltip } from "@/components/Units/CustomTooltip";
import type { ChangeEvent, MouseEvent, CSSProperties } from "react";
import { useState, useEffect, useRef } from "react";
import customStyle from "../styles/agentCustom.module.scss";
import { CustomColorPicker } from "@/components/Units/CustomColorPicker";
import type { 
  Avatar, 
  CarouselType, 
  ColorCode, 
  FloatingButtonPosition,
  UpdateSettingFn,
  PreviewStateFn
} from "../types/designMode.types";
import type { ChatbotTrainStatus } from "@/shared/types/shared.types";

type Example = {
  id: number;
  text: string;
  generating: boolean;
  error: boolean;
  lengthError: boolean;
};

interface LogoInputProps {
  updateSetting: UpdateSettingFn;
  avatarList: Array<Avatar>;
  selectedAvatarId: string;
  setSelectedAvatarId: (id: string) => void;
  setPreviewState: PreviewStateFn;
  partnerType: string;
  t: (key: string) => string;
}

export const LogoInput = (props: LogoInputProps) => {
    const {
      updateSetting,
      avatarList,
      selectedAvatarId,
      setSelectedAvatarId,
      setPreviewState,
      partnerType,
      t
    } = props;
    const [avatarPickerVisible, setAvatarPickerVisible] = useState(false);
    
    const handlePickerClose = (e: MouseEvent<HTMLDivElement>) => {
      e?.stopPropagation();
      setAvatarPickerVisible(false);
    };
  
    return (
      <div className={customStyle.CustomSet__Container}>
        <div className={customStyle.CustomSet__Title}>
          <p className='h6 fc-gray-600 w-fit-content'>{t('designMode.avatar')}</p>
          <CustomTooltip tipText={t('designMode.avatarTip')} />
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
            <img
              src={avatarList.find((avatar) => avatar.avatarId === selectedAvatarId)?.profileAsset}
              width={80}
              height={80}
              alt='avatar'
            />
            {avatarPickerVisible && (
              <>
                <div className={customStyle.CustomSet__LogoInput__AvatarPicker}>
                  <div className={customStyle.CustomSet__LogoInput__AvatarItems}>
                    {avatarList.map((avatar) => {
                      return (
                        <div
                          className={`${selectedAvatarId === avatar.avatarId ? customStyle.CustomSet__LogoInput__AvatarItem__selected : customStyle.CustomSet__LogoInput__AvatarItem__default}`}
                          key={avatar.avatarId}
                          onClick={() => {
                            setPreviewState('loading');
                            setSelectedAvatarId(avatar.avatarId);
                            updateSetting('avatar', avatar);
                          }}
                        >
                          <img src={avatar.profileAsset} width={40} height={40} alt='avatar' />
                        </div>
                      );
                    })}
                    <div
                      className={customStyle.CustomSet__LogoInput__AvatarItem__default}
                      onClick={() => {
                        if (partnerType === 'gentoo') {
                          window.open(
                            'https://gentoo.gitbook.io/gentoo/self-hosted/tutorial/design/custom',
                            '_blank',
                          );
                        } else {
                          window.open(
                            'https://gentoo.gitbook.io/gentoo/tutorial/design/custom',
                            '_blank',
                          );
                        }
                      }}
                    >
                      <img
                        src='/img/units/add-icon-gray.png'
                        width={32}
                        height={32}
                        alt='add more avatars'
                        style={{
                          filter:
                            'brightness(0) saturate(100%) invert(76%) sepia(0%) saturate(0%) hue-rotate(358deg) brightness(103%) contrast(88%)',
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
            )}
          </div>
          <div className='spacing-8' />
          <p className='h12 fc-gray-500'>{t('designMode.setAvatar')}</p>
        </div>
      </div>
    );
  };

interface NameInputProps {
  initName: string;
  updateSetting: UpdateSettingFn;
  setPreviewState: PreviewStateFn;
  t: (key: string) => string;
}

export const NameInput = (props: NameInputProps) => {
    const { 
        initName, 
        updateSetting, 
        setPreviewState, 
        t 
    } = props;
  
    return (
      <div className={customStyle.CustomSet__Container}>
        <p className='h6 fc-gray-600 w-fit-content'>{t('designMode.agentName')}</p>
        <div className='spacing-8' />
        <div className={customStyle.CustomSet__TextInputWrap}>
          <input
            type='text'
            defaultValue={initName}
            className={customStyle.CustomSet__TextInput}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              updateSetting('name', e.target.value);
            }}
            onFocus={() => {
              setPreviewState('default');
            }}
          />
        </div>
      </div>
    );
  };


interface ColorInputProps {
  initColor: Array<ColorCode>;
  updateSetting: UpdateSettingFn;
  setPreviewState: PreviewStateFn;
  t: (key: string) => string;
}

export const ColorInput = (props: ColorInputProps) => {
    const { 
        initColor, 
        updateSetting, 
        setPreviewState, 
        t 
    } = props;
    const [background, setBackground] = useState(initColor);
    const [openPicker, setOpenPicker] = useState([false, false, false]);
    const [selected, setSelected] = useState<number | null>(null);
  
    const colorTooltipText = [
      t('designMode.mainColorTip'),
      t('designMode.buttonHoverColorTip'),
      t('designMode.buttonBgColorTip'),
    ];
    const colorName = [
      t('designMode.mainColor'),
      t('designMode.buttonHoverColor'),
      t('designMode.buttonBgColor'),
    ];
  
interface ColorPickerChangeEvent {
  hex: string;
  rgb: { r: number; g: number; b: number; a: number };
}

const handleChangeComplete = (e: ColorPickerChangeEvent, idx: number) => {
      const newColor = {
        hex: e.hex,
        rgb: e.rgb,
        red: e.rgb.r,
        green: e.rgb.g,
        blue: e.rgb.b,
        alpha: e.rgb.a,
      };
      const newColorInput = [...initColor];
      newColorInput[idx] = newColor;
  
      updateSetting('colorCode', newColorInput);
    };
  
    const handleOpenPicker = (e: MouseEvent<HTMLDivElement>, idx: number) => {
      let copy = [...openPicker];
      copy = [false, false, false];
      copy[idx] = true;
      setSelected(idx);
      setOpenPicker(copy);
      setPreviewState('default');
    };
  
    const handleClosePicker = (e: MouseEvent<HTMLDivElement>) => {
      e?.stopPropagation();
      setSelected(null);
      setOpenPicker([false, false, false]);
    };
  
    useEffect(() => {
      setBackground(initColor);
      setSelected(null);
    }, [initColor]);
  
    return (
      <div className={customStyle.CustomSet__Container}>
        <p className='h6 fc-gray-600 w-fit-content'>{t('designMode.themeColor')}</p>
        <div className='spacing-8' />
        <div className={customStyle.CustomSet__ColorInput__Wrap}>
          {background?.map((data, idx) => {
            return (
              <div key={idx} className={customStyle.CustomSet__ColorInput__Block}>
                <div
                  className={`${selected === idx ? customStyle.CustomSet__ColorInput__active : customStyle.CustomSet__ColorInput} pointer`}
                  onClick={(e) => handleOpenPicker(e, idx)}
                >
                  <div
                    className={customStyle.CustomSet__ColorInput__Circle}
                    style={{
                      background: `rgba(${data.red}, ${data.green}, ${data.blue}, ${data.alpha})`,
                    }}
                  />
                  <img
                    src={`${selected === idx ? '/img/units/custom-expanded.png' : '/img/units/custom-expand.png'}`}
                    width={24}
                    height={24}
                    alt='custom-expand'
                  />
                </div>
                <div className={customStyle.CustomSet__ColorInput__NameWrap}>
                  <p className='h12 fc-gray-500' style={{ padding: '4px' }}>
                    {colorName[idx]}
                  </p>
                  <CustomTooltip tipText={colorTooltipText[idx]} />
                </div>
                {openPicker[idx] ? (
                  <>
                    <div className={customStyle.CustomSet__ColorInput__PickerWrap}>
                      <CustomColorPicker
                        hex={background[idx].hex}
                        onChange={(e: ColorPickerChangeEvent) => handleChangeComplete(e, idx)}
                      />
                    </div>
                    <div
                      className={customStyle.CustomSet__ColorInput__PickerClose}
                      onClick={(e) => {
                        handleClosePicker(e);
                      }}
                    />
                  </>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

interface GreetingInputProps {
  initGreeting: string;
  updateSetting: UpdateSettingFn;
  setPreviewState: PreviewStateFn;
  t: (key: string) => string;
}

export const GreetingInput = (props: GreetingInputProps) => {
    const { 
        initGreeting, 
        updateSetting, 
        setPreviewState, 
        t 
    } = props;
  
    return (
      <div className={customStyle.CustomSet__Container}>
        <p className='h6 fc-gray-600 w-fit-content'>{t('designMode.startPhrase')}</p>
        <div className='spacing-8' />
        <div className={customStyle.CustomSet__TextInputWrap}>
          <input
            type='text'
            defaultValue={initGreeting}
            className={customStyle.CustomSet__TextInput}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              updateSetting('greetingMessage', e.target.value);
            }}
            onFocus={() => {
              setPreviewState('default');
            }}
          />
        </div>
      </div>
    );
  };

interface ExamplesInputProps {
  initExamples: string[];
  updateSetting: UpdateSettingFn;
  partnerId: string;
  setIsNoticeBannerVisible: (visible: boolean) => void;
  setPreviewState: PreviewStateFn;
  chatbotTrainStatus: ChatbotTrainStatus;
  generateStartExample: (partnerId: string, count: number) => Promise<{ examples?: string[] }>;
  t: (key: string) => string;
}

export const ExamplesInput = (props: ExamplesInputProps) => {
    const { 
        initExamples, 
        updateSetting, 
        partnerId, 
        setIsNoticeBannerVisible, 
        setPreviewState,
        chatbotTrainStatus,
        generateStartExample,
        t
    } =
      props;
    const isFinalPreviewTrained = chatbotTrainStatus.status === 'ALL';

    const [examples, setExamples] = useState<Example[]>(
      initExamples?.map((text: string, idx: number) => {
        const lengthError = text.length < 1 || text.length > 30;
        return {
          id: idx + 1,
          text,
          generating: false,
          error: false,
          lengthError: lengthError, // 1자 이상, 30자 이하 체크
        };
      }) || [],
    );
    const generatingText = t('designMode.generating');
    // example input 사이즈 조정 용도
    const textareaRefs = useRef(new Map());
    const hiddenDivRefs = useRef(new Map());
    const observerRefs = useRef(new Map());
    const isAdjustingRefs = useRef(new Map());
  
    const adjustTextareaHeight = (id: number, textarea: HTMLTextAreaElement, hiddenDiv: HTMLDivElement) => {
      if (!textarea || !hiddenDiv) return;
      const adjusting = isAdjustingRefs.current.get(id);
      if (adjusting) return;
  
      isAdjustingRefs.current.set(id, true);
  
      const parentWidth = textarea.parentElement?.offsetWidth;
  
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
  
      if (Number.parseInt(textarea.style.height) !== newHeight) {
        textarea.style.height = `${newHeight}px`;
      }
  
      requestAnimationFrame(() => {
        isAdjustingRefs.current.set(id, false);
      });
    };
  
    // adjustTextareaHeight 디바운싱 처리: timeout을 이용하여 한번만 일어나도록 함
    const debouncedAdjustHeight = (() => {
      const timeouts = new Map();
      return (id: number, textarea: HTMLTextAreaElement, hiddenDiv: HTMLDivElement) => {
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
      const newExamples =
        initExamples?.map((text: string, idx: number) => ({
          id: idx + 1,
          text,
          generating: false,
          error: false,
          lengthError: false,
        })) || [];
  
      setExamples((prevExamples: Example[]) => {
        const isIdentical =
          prevExamples.length === newExamples.length &&
          prevExamples.every((ex: Example, index: number) => ex.text === newExamples[index].text);
  
        return isIdentical ? prevExamples : newExamples;
      });
    }, [initExamples]);
  
    useEffect(() => {
      const setupRefs = () => {
        examples.forEach((ex: Example) => {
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
        examples.forEach((ex: Example) => {
          const textarea = textareaRefs.current.get(ex.id);
          const hiddenDiv = hiddenDivRefs.current.get(ex.id);
          if (textarea && hiddenDiv) {
            adjustTextareaHeight(ex.id, textarea, hiddenDiv);
          }
        });
      });
  
      if (examples && examples.length > 0) {
        const errorExamples = examples.filter((ex) => ex.error || ex.lengthError);
        setIsNoticeBannerVisible(errorExamples.length !== 0);
        updateSetting(
          'examples',
          examples.map((ex: Example) => ex.text),
        );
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
  
        setExamples((prevExamples: Example[]) => [...prevExamples, newExample]);
        generateStartExample(partnerId, 1)
          .then((res) => {
            const newExampleText = res?.examples?.[0] || null;
            setExamples((prev: Example[]) =>
              prev.map((ex: Example) =>
                ex.id === newExample.id
                  ? newExampleText
                    ? {
                        ...ex,
                        text: newExampleText,
                        generating: false,
                        error: false,
                        lengthError: false,
                      }
                    : { ...ex, text: '', generating: false, error: true, lengthError: false }
                  : ex,
              ),
            );
          })
          .catch(() => {
            setExamples((prev: Example[]) =>
              prev.map((ex: Example) =>
                ex.id === newExample.id
                  ? { ...ex, text: '', generating: false, error: true, lengthError: false }
                  : ex,
              ),
            );
          });
      }
    };
  
    const handleGenerate = (id: number) => {
      setExamples((prev: Example[]) =>
        prev.map((ex: Example) =>
          ex.id === id
            ? { ...ex, text: generatingText, generating: true, error: false, lengthError: false }
            : ex,
        ),
      );
      generateStartExample(partnerId, 1)
        .then((res) => {
          const newExampleText = res?.examples?.[0] || null;
          setExamples((prev: Example[]) =>
            prev.map((ex: Example) =>
              ex.id === id
                ? newExampleText
                  ? {
                      ...ex,
                      text: newExampleText,
                      generating: false,
                      error: false,
                      lengthError: false,
                    }
                  : { ...ex, text: '', generating: false, error: true, lengthError: false }
                : ex,
            ),
          );
        })
        .catch(() => {
          setExamples((prev: Example[]) =>
            prev.map((ex: Example) =>
              ex.id === id
                ? { ...ex, text: '', generating: false, error: true, lengthError: false }
                : ex,
            ),
          );
        });
    };
  
    const handleDeleteExample = (id: number) => {
      if (examples?.length > 3) {
        setExamples((prevExamples) => prevExamples.filter((ex) => ex.id !== id));
      }
    };
    const handleRegenerateExample = (ex: Example) => {
      if (isFinalPreviewTrained) {
        setPreviewState('default');
        handleGenerate(ex.id);
      }
    };
  
    return (
      <div className={customStyle.CustomSet__Container}>
        <div className={customStyle.CustomSet__Title}>
          <p className='h6 fc-gray-600 w-fit-content'>{t('designMode.startExampleButton')}</p>
          <CustomTooltip tipText={t('designMode.startExampleButtonTip')} />
        </div>
        <div className='spacing-8' />
        <div className={customStyle.CustomSet__ExInput__Wrap}>
          <div className={customStyle.CustomSet__ExInput__ExList}>
            {examples?.map((ex, idx) => {
              return (
                <div key={ex.id} className={customStyle.CustomSet__ExInput__InputFieldGuide}>
                  <div className={customStyle.CustomSet__ExInput__ExWrap}>
                    <div
                      className={`${ex.error || ex.lengthError ? customStyle.CustomSet__ExInput__ExBox__error : customStyle.CustomSet__ExInput__ExBox__default}`}
                    >
                      <div className={customStyle.CustomSet__ExInput__ExIndex}>
                        <p className='h9 fc-gray-500'>{idx + 1}</p>
                      </div>
                      <div className={customStyle.CustomSet__ExInput__ExTextWrap}>
                        <div
                          className='hidden-text-measure'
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
                            setExamples((prev: Example[]) =>
                              prev.map((item: Example) =>
                                item.id === ex.id
                                  ? {
                                      ...item,
                                      text: e.target.value,
                                      error: false,
                                      lengthError: lengthError,
                                    }
                                  : item,
                              ),
                            );
                          }}
                          disabled={ex.generating}
                          onInput={(e) => {
                            const textarea = e.target as HTMLTextAreaElement;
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
                      {isFinalPreviewTrained && (
                        <div
                          onClick={() => {
                            handleRegenerateExample(ex);
                          }}
                        >
                          <CustomRefreshTooltip
                            tipText={t('designMode.regenerateExample')}
                            isGenerating={ex.generating}
                          />
                        </div>
                      )}
                    </div>
                    <div className='spacing-8' />
                    {examples?.length > 3 ? (
                      <div
                        className={customStyle.CustomSet__ExInput__ExRemove}
                        onClick={() => {
                          handleDeleteExample(ex.id);
                        }}
                      >
                        <img
                          src='/img/units/close.png'
                          width={12}
                          height={12}
                          alt=''
                          className='pointer'
                        />
                      </div>
                    ) : (
                      <div className={customStyle.CustomSet__ExInput__padding} />
                    )}
                  </div>
                  {(ex.error || ex.lengthError) && (
                    <>
                      <div className='spacing-6' />
                      <div className={customStyle.CustomSet__ExInput__ExGuide}>
                        <img src='/img/units/input-error.png' width={16} height={16} alt='' />
                        <div className='spacing-4' />
                        <p className='h13 fc-warning'>
                          {ex.error
                            ? t('designMode.generateError')
                            : t('designMode.inputLengthError')}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <div className='spacing-12' />
          {isFinalPreviewTrained && (
            <div className={customStyle.CustomSet__ExInput__AddBtnWrap}>
              {examples?.length < 7 ? (
                <div
                  className={customStyle.CustomSet__ExInput__AddBtn__default}
                  onClick={handleAddExample}
                >
                  <p className='h7 fc-gray-800'>{t('designMode.addItem')}</p>
                </div>
              ) : (
                <div className={customStyle.CustomSet__ExInput__AddBtn__disabled}>
                  <p className='h7 fc-gray-500'>{t('designMode.addItem')}</p>
                </div>
              )}
            </div>
          )}
          <div className='spacing-12' />
        </div>
      </div>
    );
  };

interface CarouselTypeInputProps {
  initCarouselType: CarouselType;
  updateSetting: UpdateSettingFn;
  setPreviewState: PreviewStateFn;
  t: (key: string) => string;
}

export const CarouselTypeInput = (props: CarouselTypeInputProps) => {
    const { 
        initCarouselType, 
        updateSetting, 
        setPreviewState, 
        t 
    } = props;
    const [selected, setSelected] = useState(initCarouselType);
  
    const handleClickInput = (e: MouseEvent<HTMLInputElement>) => {
      e.stopPropagation();
      const value = (e.target as HTMLInputElement).value;
      updateSetting('carouselType', value);
      setSelected(value as CarouselType);
      setPreviewState('carousel');
    };
  
    useEffect(() => {
      setSelected(initCarouselType);
    }, [initCarouselType]);
  
    return (
      <div className={customStyle.CustomSet__Container}>
        <div className={customStyle.CustomSet__Title}>
          <p className='h6 fc-gray-600 w-fit-content'>{t('designMode.productDisplayType')}</p>
          <CustomTooltip tipText={t('designMode.productDisplayTypeTip')} />
        </div>
        <div className='spacing-8' />
        <div className={customStyle.CustomSet__CrsTypeScrollWrap}>
          <div className={customStyle.CustomSet__CrsTypeScroll}>
            <div className={customStyle.CustomSet__CrsTypeItems}>
              <div className={customStyle.CustomSet__CrsTypeItem}>
                <label htmlFor='single'>
                  <div
                    className={`${customStyle.CustomSet__CrsType__single} ${selected === 'single' && customStyle.CustomSet__CrsType__activate}`}
                  >
                    <img
                      src='/img/units/custom-carousel-single.png'
                      width={114}
                      alt='custom-carousel-single'
                    />
                  </div>
                </label>
                <input
                  type='radio'
                  id='single'
                  name='carousel-type'
                  value='single'
                  className='visually-hidden'
                  onClick={(e) => {
                    handleClickInput(e);
                  }}
                />
                <div className='spacing-8' />
                <div className={customStyle.CustomSet__CrsType__NameWrap}>
                  <p className={`h7 ${selected === 'single' ? 'fc-prim-800' : 'fc-gray-600'}`}>
                    {t('designMode.single')}
                  </p>
                  <CustomTooltip tipText={t('designMode.singleTip')} />
                </div>
              </div>
              <div className='spacing-8' />
              <div className={customStyle.CustomSet__CrsTypeItem}>
                <label htmlFor='carousel-horizontal'>
                  <div
                    className={`${customStyle.CustomSet__CrsType__horizontal} ${selected === 'carousel-horizontal' && customStyle.CustomSet__CrsType__activate}`}
                  >
                    <img
                      src='/img/units/custom-carousel-horizontal.png'
                      width={114}
                      alt='custom-carousel-horizontal'
                    />
                  </div>
                </label>
                <input
                  type='radio'
                  id='carousel-horizontal'
                  name='carousel-type'
                  value='carousel-horizontal'
                  className='visually-hidden'
                  onClick={(e) => {
                    handleClickInput(e);
                  }}
                />
                <div className='spacing-8' />
                <div className={customStyle.CustomSet__CrsType__NameWrap}>
                  <p
                    className={`h7 ${selected === 'carousel-horizontal' ? 'fc-prim-800' : 'fc-gray-600'}`}
                  >
                    {t('designMode.list')}
                  </p>
                  <CustomTooltip tipText={t('designMode.listTip')} />
                </div>
              </div>
              <div className='spacing-8' />
              <div className={customStyle.CustomSet__CrsTypeItem}>
                <label htmlFor='carousel-vertical'>
                  <div
                    className={`${customStyle.CustomSet__CrsType__vertical} ${selected === 'carousel-vertical' && customStyle.CustomSet__CrsType__activate}`}
                  >
                    <img
                      src='/img/units/custom-carousel-vertical.png'
                      width={114}
                      alt='custom-carousel-vertical'
                    />
                  </div>
                </label>
                <input
                  type='radio'
                  id='carousel-vertical'
                  name='carousel-type'
                  value='carousel-vertical'
                  className='visually-hidden'
                  onClick={(e) => {
                    handleClickInput(e);
                  }}
                />
                <div className='spacing-8' />
                <div className={customStyle.CustomSet__CrsType__NameWrap}>
                  <p
                    className={`h7 ${selected === 'carousel-vertical' ? 'fc-prim-800' : 'fc-gray-600'}`}
                  >
                    {t('designMode.card')}
                  </p>
                  <CustomTooltip tipText={t('designMode.cardTip')} />
                </div>
              </div>
            </div>
            <div className='spacing-8' />
          </div>
        </div>
      </div>
    );
  };

interface PositionRangeInputProps {
  label: string;
  axis: keyof FloatingButtonPosition;
  positions: FloatingButtonPosition;
  deployedPositions: FloatingButtonPosition;
  setPositions: (fn: (prev: FloatingButtonPosition) => FloatingButtonPosition) => void;
  disabled?: boolean;
  max: number;
}

export const PositionRangeInput = (props: PositionRangeInputProps) => {
    const { 
        label, 
        axis, 
        positions, 
        deployedPositions, 
        setPositions, 
        disabled, 
        max 
    } = props;
    const value = positions[axis];
    const deployedValue = deployedPositions[axis];
    const [inputWidth, setInputWidth] = useState(0);
    const [isThumbHovered, setIsThumbHovered] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
  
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
  
    const handleMouseMove = (e: MouseEvent<HTMLInputElement>) => {
      if (!inputRef.current) return;
  
      const rect = inputRef.current.getBoundingClientRect();
      const thumbPosition = ((value || 0) / max) * (inputWidth - 24) + 12;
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
        <div className='spacing-16' />
        <div className={customStyle.CustomRange__RangeWrap}>
          <div className={customStyle.CustomRange__MarkerContainer}>
            <div
              className={customStyle.CustomRange__Marker}
              style={{ 
                '--deployed-position': `${((deployedValue || 0) / max) * (inputWidth - 24) + 12}px` 
              } as CSSProperties}
            />
          </div>
          <input
            ref={inputRef}
            type='range'
            name={`pos${axis}`}
            className={customStyle.CustomRange__Input}
            min={0}
            max={max}
            step={1}
            value={value || 0}
            style={{
              '--range-progress': `${((value || 0) / max) * 100}%`,
            } as CSSProperties}
            onChange={(e) => {
              setPositions((res) => ({
                ...res,
                [axis]: Number(e.target.value),
              }));
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            disabled={disabled}
          />
          {isThumbHovered && (
            <div
              className={customStyle.CustomRange__Tooltip}
              style={{
                '--position-value': value || 0,
                '--input-width': `${inputWidth}px`,
                '--max': max,
              } as CSSProperties}
            >
              <p className='h12 fc-white'>{value}</p>
            </div>
          )}
        </div>
      </div>
    );
  };