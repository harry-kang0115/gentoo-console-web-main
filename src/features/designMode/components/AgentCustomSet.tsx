import { CustomTooltip, CustomRefreshTooltip } from "@/components/Units/CustomTooltip";
import type { ChangeEvent, MouseEvent, CSSProperties, FormEvent, Dispatch, SetStateAction } from "react";
import { useState, useEffect, useRef } from "react";
import customStyle from "../styles/agentCustom.module.scss";
import { CustomColorPicker } from "@/components/Units/CustomColorPicker";
import { AddCustomAvatarModal } from "./AddCustomAvatarModal";
import { uploadCustomAvatar } from '@/apis/api/avatar/api';
import { useQueryClient } from '@tanstack/react-query';
import type { 
  Avatar, 
  CarouselType, 
  ColorCode, 
  FloatingButtonPosition,
  UpdateSettingFn,
  PreviewStateFn,
  Example,
  ColorPickerChangeEvent
} from "../types/designMode.types";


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
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const queryClient = useQueryClient();
    
    const handlePickerClose = (e: MouseEvent<HTMLDivElement>) => {
      e?.stopPropagation();
      setAvatarPickerVisible(false);
    };

    const handleAddAvatar = async (avatarData: {
      profileImage: File | null;
      floatingButtonImage: File | null;
      loadingAnimation: string;
      expandedImage?: File | null;
      collapsedImage?: File | null;
    }) => {
      console.log('[AgentCustomSet] handleAddAvatar called with:', {
        profileImage: avatarData.profileImage?.name,
        floatingButtonImage: avatarData.floatingButtonImage?.name,
        loadingAnimation: avatarData.loadingAnimation,
        expandedImage: avatarData.expandedImage?.name,
        collapsedImage: avatarData.collapsedImage?.name,
      });

      // 필수 파일 검증
      if (!avatarData.profileImage || !avatarData.floatingButtonImage) {
        console.error('[AgentCustomSet] 필수 파일 누락');
        throw new Error('필수 파일이 누락되었습니다.');
      }

      // shopId 가져오기
      const shopId = sessionStorage.getItem('sid');
      console.log('[AgentCustomSet] shopId:', shopId);
      
      if (!shopId) {
        console.error('[AgentCustomSet] shopId 없음');
        throw new Error('Shop ID를 찾을 수 없습니다.');
      }

      try {
        console.log('[AgentCustomSet] Calling uploadCustomAvatar...');
        
        // Avatar 업로드 API 호출
        const response = await uploadCustomAvatar(shopId, avatarData);
        
        console.log('✅ [AgentCustomSet] Avatar uploaded successfully:', response);
        
        // 응답에서 avatar 객체를 받아서 캐시에 직접 추가
        if (response.avatar) {
          console.log('[AgentCustomSet] Adding avatar to cache:', response.avatar);
          
          // 현재 designModeSetting 캐시 데이터 가져오기
          const currentData = queryClient.getQueryData(['designModeSetting']);
          
          if (currentData && currentData.avatarList) {
            // 새 아바타를 avatarList에 추가 (선택은 하지 않음)
            const updatedData = {
              ...currentData,
              avatarList: [...currentData.avatarList, response.avatar],
            };
            
            // 캐시 직접 업데이트
            queryClient.setQueryData(['designModeSetting'], updatedData);
            console.log('[AgentCustomSet] Cache updated with new avatar');
            console.log('[AgentCustomSet] 새 아바타가 목록에 추가되었습니다. 사용자가 수동으로 선택해야 합니다.');
          } else {
            // 캐시가 없으면 invalidate로 refetch
            await queryClient.invalidateQueries(['designModeSetting']);
          }
        } else {
          // avatar 객체가 없으면 기존 방식대로 invalidate
          console.log('[AgentCustomSet] No avatar in response, invalidating queries...');
          await queryClient.invalidateQueries(['designModeSetting']);
        }
        
        console.log('[AgentCustomSet] Upload complete!');
        // 성공 후 모달이 자동으로 닫히고 토스트 표시됨 (AddCustomAvatarModal에서 처리)
      } catch (error) {
        console.error('❌ [AgentCustomSet] Failed to upload avatar:', error);
        if (error instanceof Error) {
          console.error('Error message:', error.message);
          console.error('Error stack:', error.stack);
        }
        // 에러는 AddCustomAvatarModal에서 토스트로 표시됨
        throw error;
      }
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
              src={avatarList?.find((avatar) => avatar.avatarId === selectedAvatarId)?.profileAsset || ''}
              width={80}
              height={80}
              alt='avatar'
              style={{
                objectFit: 'cover',
                objectPosition: 'center',
              }}
            />
            {avatarPickerVisible && (
              <>
                <div className={customStyle.CustomSet__LogoInput__AvatarPicker}>
                  <div className={customStyle.CustomSet__LogoInput__AvatarItems}>
                    {avatarList?.map((avatar) => {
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
                          <img 
                            src={avatar.profileAsset} 
                            width={40} 
                            height={40} 
                            alt='avatar'
                            style={{
                              objectFit: 'cover',
                              objectPosition: 'center',
                            }}
                          />
                        </div>
                      );
                    })}
                    <div
                      className={customStyle.CustomSet__LogoInput__AvatarItem__default}
                      onClick={(e) => {
                        e.stopPropagation();
                        setAvatarPickerVisible(false);
                        setIsAddModalOpen(true);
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
        <AddCustomAvatarModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddAvatar}
          partnerType={partnerType}
        />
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
  background: Array<ColorCode>;
  openPicker: boolean[];
  selected: number | null;
  onChangeComplete: (e: ColorPickerChangeEvent, idx: number) => void;
  onOpenPicker: (idx: number) => void;
  onClosePicker: () => void;
  setPreviewState: PreviewStateFn;
  t: (key: string) => string;
}

export const ColorInput = (props: ColorInputProps) => {
    const { 
        background,
        openPicker,
        selected,
        onChangeComplete,
        onOpenPicker,
        onClosePicker,
        setPreviewState,
        t 
    } = props;

    // UI constants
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

    // UI event handlers (pure callbacks)
    const handleOpenPickerClick = (e: MouseEvent<HTMLDivElement>, idx: number) => {
        e.stopPropagation();
        onOpenPicker(idx);
    };

    const handleClosePickerClick = (e: MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();
        onClosePicker();
    };
  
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
                  onClick={(e) => handleOpenPickerClick(e, idx)}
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
                        onChange={(e: ColorPickerChangeEvent) => onChangeComplete(e, idx)}
                      />
                    </div>
                    <div
                      className={customStyle.CustomSet__ColorInput__PickerClose}
                      onClick={handleClosePickerClick}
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
  examples: Example[];
  isFinalPreviewTrained: boolean;
  onExampleTextChange: (id: number, text: string) => void;
  onAddExample: () => void;
  onDeleteExample: (id: number) => void;
  onRegenerateExample: (ex: Example) => void;
  setPreviewState: PreviewStateFn;
  t: (key: string) => string;
}

export const ExamplesInput = (props: ExamplesInputProps) => {
    const { 
        examples,
        isFinalPreviewTrained,
        onExampleTextChange,
        onAddExample,
        onDeleteExample,
        onRegenerateExample,
        setPreviewState,
        t
    } = props;

    // UI-only refs for textarea height adjustment
    const textareaRefs = useRef(new Map<number, HTMLTextAreaElement>());
    const hiddenDivRefs = useRef(new Map<number, HTMLDivElement>());
    const observerRefs = useRef(new Map<number, ResizeObserver>());
    const isAdjustingRefs = useRef(new Map<number, boolean>());
  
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
  
    // Debounced height adjustment (UI logic)
    const debouncedAdjustHeight = (() => {
      const timeouts = new Map<number, NodeJS.Timeout>();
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
  
    // Setup textarea height adjustment (UI logic only)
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
  
      return () => {
        observerRefs.current.forEach((observer) => observer.disconnect());
        observerRefs.current.clear();
        isAdjustingRefs.current.clear();
      };
    }, [examples]);

    // UI event handlers (pure callbacks)
    const handleTextChange = (ex: Example, text: string) => {
        onExampleTextChange(ex.id, text);
    };

    const handleDeleteClick = (ex: Example) => {
        onDeleteExample(ex.id);
    };

    const handleRegenerateClick = (ex: Example) => {
        onRegenerateExample(ex);
    };

    const handleTextareaInput = (ex: Example, e: FormEvent<HTMLTextAreaElement>) => {
        const textarea = e.target as HTMLTextAreaElement;
        const hiddenDiv = hiddenDivRefs.current.get(ex.id);
        if (hiddenDiv) {
            debouncedAdjustHeight(ex.id, textarea, hiddenDiv);
        }
    };

    const canAddExample = examples.length < 7;
    const canDeleteExample = examples.length > 3;
  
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
                          onChange={(e) => handleTextChange(ex, e.target.value)}
                          disabled={ex.generating}
                          onInput={(e) => handleTextareaInput(ex, e)}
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
                        <div onClick={() => handleRegenerateClick(ex)}>
                          <CustomRefreshTooltip
                            tipText={t('designMode.regenerateExample')}
                            isGenerating={ex.generating}
                          />
                        </div>
                      )}
                    </div>
                    <div className='spacing-8' />
                    {canDeleteExample ? (
                      <div
                        className={customStyle.CustomSet__ExInput__ExRemove}
                        onClick={() => handleDeleteClick(ex)}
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
              {canAddExample ? (
                <div
                  className={customStyle.CustomSet__ExInput__AddBtn__default}
                  onClick={onAddExample}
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
  selected: CarouselType;
  onCarouselTypeClick: (value: string) => void;
  t: (key: string) => string;
}

export const CarouselTypeInput = (props: CarouselTypeInputProps) => {
    const { 
        selected,
        onCarouselTypeClick,
        t 
    } = props;

    // UI event handler (pure callback)
    const handleClickInput = (e: MouseEvent<HTMLInputElement>) => {
        e.stopPropagation();
        const value = (e.target as HTMLInputElement).value;
        onCarouselTypeClick(value);
    };
  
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
  setPositions: Dispatch<SetStateAction<FloatingButtonPosition>>;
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
              setPositions((prev: FloatingButtonPosition) => ({
                ...prev,
                [axis]: Number(e.target.value)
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