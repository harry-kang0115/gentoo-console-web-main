/**
 * LoadingAnimationSelect 컴포넌트
 *
 * 로딩 애니메이션을 선택하는 드롭다운 컴포넌트입니다.
 * Portal을 사용하여 메뉴를 body에 렌더링하여 overflow/transform 영향을 받지 않습니다.
 *
 * @example
 * ```tsx
 * import { LoadingAnimationSelect, type AnimationOption } from '@/components/console/avatar';
 *
 * const options: AnimationOption[] = [
 *   { id: 'bubble1', label: 'bubble1', dotColor: '#3B82F6', thumbnail: '/assets/animations/bubble1.png' },
 *   { id: 'bubble2', label: 'bubble2', dotColor: '#6B7280', thumbnail: '/assets/animations/bubble2.png' },
 * ];
 *
 * function MyComponent() {
 *   const [value, setValue] = useState<string>();
 *
 *   return (
 *     <LoadingAnimationSelect
 *       value={value}
 *       onChange={setValue}
 *       onCreateNew={() => console.log('Create new clicked')}
 *       options={options}
 *       required={true}
 *     />
 *   );
 * }
 * ```
 *
 * @example 기존 모달(AddCustomAvatarModal)에 연동하는 경우
 * ```tsx
 * import { LoadingAnimationSelect, type AnimationOption } from '@/components/console/avatar';
 *
 * // 기존 AnimationDropdown 대신 사용:
 * const loadingAnimationOptions: AnimationOption[] = [
 *   { id: 'bubble1', label: 'bubble1', dotColor: '#3B82F6', thumbnail: '/img/units/liquid_sm_04_3.png' },
 *   { id: 'bubble2', label: 'bubble2', dotColor: '#6B7280', thumbnail: '/img/units/liquid_sm_04_3.png' },
 *   { id: 'bubble3', label: 'bubble3', dotColor: '#6B7280', thumbnail: '/img/units/liquid_sm_04_3.png' },
 *   { id: 'bubble4', label: 'bubble4', dotColor: '#6B7280', thumbnail: '/img/units/liquid_sm_04_3.png' },
 * ];
 *
 * // state 변경:
 * const [selectedLoadingAnimation, setSelectedLoadingAnimation] = useState<string | undefined>();
 *
 * // 컴포넌트 사용:
 * <LoadingAnimationSelect
 *   value={selectedLoadingAnimation}
 *   onChange={(id) => {
 *     setSelectedLoadingAnimation(id);
 *     // 직접 업로드가 아닌 경우 확장형/축소형 이미지 초기화
 *     if (id !== 'direct-upload') {
 *       setExpandedImage(null);
 *       setCollapsedImage(null);
 *     }
 *   }}
 *   onCreateNew={() => {
 *     // 직접 업로드 옵션 선택 처리
 *     setSelectedLoadingAnimation('direct-upload');
 *   }}
 *   options={loadingAnimationOptions}
 *   required={true}
 * />
 * ```
 */
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

export type AnimationOption = {
  id: string; // 'bubble1'
  label: string; // 'bubble1'
  dotColor: string; // '#3B82F6' 등
  thumbnail?: string; // '/assets/animations/bubble1.png'
};

interface LoadingAnimationSelectProps {
  value?: string;
  onChange?: (id: string) => void;
  onCreateNew?: () => void; // footer 클릭 콜백
  options?: AnimationOption[];
  required?: boolean; // 필수 표시/유효성 메시지 위해
  placeholder?: string;
  directUploadLabel?: string; // 직접 업로드 선택 시 표시할 텍스트
}

const defaultOptions: AnimationOption[] = [
  { id: 'bubble1', label: 'bubble1', dotColor: '#3B82F6', thumbnail: '/assets/animations/bubble1.png' },
  { id: 'bubble2', label: 'bubble2', dotColor: '#6B7280', thumbnail: '/assets/animations/bubble2.png' },
  { id: 'bubble3', label: 'bubble3', dotColor: '#6B7280', thumbnail: '/assets/animations/bubble3.png' },
  { id: 'bubble4', label: 'bubble4', dotColor: '#6B7280', thumbnail: '/assets/animations/bubble4.png' },
];

export const LoadingAnimationSelect = ({
  value,
  onChange,
  onCreateNew,
  options = defaultOptions,
  required = false,
  placeholder = '선택',
  directUploadLabel,
}: LoadingAnimationSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });

  const selectedOption = options.find((opt) => opt.id === value);
  // 직접 업로드가 선택된 경우 특별 처리
  const displayText = value === 'direct-upload' 
    ? (directUploadLabel || '직접 업로드')
    : selectedOption 
      ? selectedOption.label 
      : placeholder;

  const updateMenuPosition = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      // fixed positioning이므로 getBoundingClientRect()의 값 그대로 사용 (이미 viewport 기준)
      
      // 모달 컨테이너 찾기
      let modalContainer: HTMLElement | null = triggerRef.current.closest('.Modal__Container');
      if (!modalContainer) {
        let parent = triggerRef.current.parentElement;
        while (parent && parent !== document.body) {
          if (parent.classList.contains('Modal__Container')) {
            modalContainer = parent;
            break;
          }
          parent = parent.parentElement;
        }
      }
      
      const menuWidth = rect.width;
      let leftPosition = rect.left;
      
      if (modalContainer) {
        const modalRect = modalContainer.getBoundingClientRect();
        const modalRight = modalRect.right;
        const padding = 24; // 모달 내부 패딩 (AddCustomAvatarModal__Content의 padding)
        const minLeft = modalRect.left + padding; // 모달 왼쪽 경계 + 패딩
        
        // 메뉴가 모달 오른쪽 경계를 넘지 않도록 조정
        // 트리거의 오른쪽 경계를 기준으로 메뉴가 모달 밖으로 나가는지 확인
        if (leftPosition + menuWidth > modalRight - padding) {
          // 메뉴를 모달 오른쪽 경계 안쪽으로 이동
          leftPosition = modalRight - menuWidth - padding;
        }
        
        // 메뉴가 모달 왼쪽 경계를 넘지 않도록 조정
        if (leftPosition < minLeft) {
          leftPosition = minLeft;
        }
      } else {
        // 모달을 찾지 못한 경우 viewport 경계 확인
        const viewportWidth = window.innerWidth;
        if (leftPosition + menuWidth > viewportWidth - 16) {
          leftPosition = viewportWidth - menuWidth - 16;
        }
      }
      
      setMenuPosition({
        top: rect.bottom,
        left: leftPosition,
        width: menuWidth,
      });
    }
  };

  const handleToggle = () => {
    if (!isOpen) {
      updateMenuPosition();
    }
    setIsOpen(!isOpen);
    setFocusedIndex(null);
  };

  const handleSelect = (optionId: string) => {
    onChange?.(optionId);
    setIsOpen(false);
    setFocusedIndex(null);
  };

  const handleCreateNew = () => {
    onCreateNew?.();
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleToggle();
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
        break;
      case 'ArrowDown':
        e.preventDefault();
        // footer까지 포함하여 options.length까지 이동 가능
        const nextIndex = focusedIndex === null ? 0 : Math.min(focusedIndex + 1, options.length);
        setFocusedIndex(nextIndex);
        break;
      case 'ArrowUp':
        e.preventDefault();
        const prevIndex = focusedIndex === null ? options.length : Math.max(focusedIndex - 1, 0);
        setFocusedIndex(prevIndex);
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedIndex !== null) {
          if (focusedIndex < options.length) {
            handleSelect(options[focusedIndex].id);
          } else {
            // footer 클릭 (focusedIndex === options.length)
            handleCreateNew();
          }
        }
        break;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleScroll = () => {
      if (isOpen) {
        updateMenuPosition();
      }
    };

    const handleResize = () => {
      if (isOpen) {
        updateMenuPosition();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', handleScroll, true);
      window.addEventListener('resize', handleResize);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && focusedIndex !== null && menuRef.current) {
      const items = menuRef.current.querySelectorAll('[data-option-index]');
      const item = items[focusedIndex] as HTMLElement;
      if (item) {
        item.focus();
        item.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [focusedIndex, isOpen]);

  const MenuContent = () => {
    if (!isOpen) return null;

      return createPortal(
        <div
          ref={menuRef}
          role='listbox'
          aria-label='Loading animation options'
          style={{
            position: 'fixed',
            top: `${menuPosition.top}px`,
            left: `${menuPosition.left}px`,
            width: `${menuPosition.width || 250}px`, // 트리거와 정확히 같은 너비 (동적으로 계산됨)
            border: '1px solid #E1E1E1',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            boxShadow: '0px 4px 20px 0px rgba(0, 0, 0, 0.15)',
            zIndex: 1100,
            overflow: 'hidden',
            boxSizing: 'border-box', // border 포함하여 너비 계산
          }}
        >
        <div
          style={{
            maxHeight: '240px',
            overflowY: 'auto',
            paddingTop: '8px',
            paddingBottom: '8px',
          }}
        >
          {options.map((option, index) => {
            const isSelected = value === option.id;
            const isFocused = focusedIndex === index;

            return (
              <div
                key={option.id}
                data-option-index={index}
                role='option'
                aria-selected={isSelected}
                tabIndex={isFocused ? 0 : -1}
                onClick={() => handleSelect(option.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSelect(option.id);
                  }
                }}
                style={{
                  height: '57px', // 피그마: 57px 높이
                  paddingLeft: '16px', // 피그마: padding 8px 16px
                  paddingRight: '16px',
                  paddingTop: '8px',
                  paddingBottom: '8px',
                  display: 'flex',
                  flexDirection: 'column', // 피그마: 세로 배치
                  alignItems: 'flex-start',
                  gap: '4px', // 피그마: gap-[4px]
                  fontSize: '14px',
                  cursor: 'pointer',
                  backgroundColor: index === 0 ? '#C0C0C0' : isSelected ? '#EFEFEF' : isFocused ? '#E1E1E1' : '#FFFFFF', // 첫 번째는 회색, 선택된 것은 연한 회색, 나머지는 흰색
                  borderRadius: '8px',
                  outline: 'none',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={() => {
                  setFocusedIndex(index);
                }}
                onFocus={() => setFocusedIndex(index)}
                onMouseLeave={() => {
                  // 마우스가 떠날 때 focusedIndex를 초기화하지 않음 (키보드 포커스 유지)
                }}
              >
                {/* Label - 피그마: 텍스트가 위에 */}
                <span
                  style={{
                    color: '#444444',
                    fontFamily: "'Pretendard', sans-serif",
                    fontSize: '14px',
                    fontWeight: 400,
                    lineHeight: '17px',
                    letterSpacing: '-0.35px',
                    flexShrink: 0,
                  }}
                >
                  {option.label}
                </span>
                {/* Thumbnail - 피그마: 이미지가 아래, 152px x 20px */}
                {option.thumbnail ? (
                  <div
                    style={{
                      height: '20px',
                      width: '152px',
                      position: 'relative',
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={option.thumbnail}
                      alt={option.label}
                      style={{
                        height: '100%', // 높이 20px에 맞춰 최대한 확대
                        width: 'auto', // 가로는 비율에 맞춰 자동 조정
                        objectFit: 'contain', // 원이 잘리지 않도록 비율 유지
                        pointerEvents: 'none',
                      }}
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      height: '20px',
                      width: '152px',
                      backgroundColor: '#E5E5E5',
                      flexShrink: 0,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        {/* Sticky Footer */}
        <div
          role='option'
          tabIndex={focusedIndex === options.length ? 0 : -1}
          onClick={handleCreateNew}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleCreateNew();
            }
          }}
          style={{
            position: 'sticky',
            bottom: 0,
            height: '40px',
            width: '100%',
            borderTop: '1px solid #E1E1E1',
            backgroundColor: focusedIndex === options.length ? '#FAFAFA' : '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            paddingLeft: '12px',
            paddingRight: '12px',
            fontSize: '14px',
            cursor: 'pointer',
            outline: 'none',
            color: '#2563EB',
            fontFamily: "'Pretendard', sans-serif",
            fontWeight: 400,
            lineHeight: '17px',
            letterSpacing: '-0.35px',
            transition: 'background-color 0.15s ease',
          }}
          onMouseEnter={() => {
            setFocusedIndex(options.length);
          }}
          onFocus={() => setFocusedIndex(options.length)}
          onMouseLeave={() => {
            // 마우스가 떠날 때 focusedIndex를 초기화하지 않음
          }}
        >
          + 새 애니메이션 업로드하기
        </div>
      </div>,
      document.body,
    );
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        ref={triggerRef}
        role='combobox'
        aria-expanded={isOpen}
        aria-haspopup='listbox'
        aria-required={required}
        tabIndex={0}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        style={{
          display: 'flex',
          padding: selectedOption ? '8px 16px' : '0px 16px', // Figma 디자인: py-0 (선택 안 된 상태)
          justifyContent: 'space-between',
          alignItems: selectedOption ? 'flex-start' : 'center',
          flex: '1 0 0',
          alignSelf: 'stretch',
          borderRadius: '8px',
          border: '1px solid #E1E1E1',
          background: '#FFFFFF',
          minHeight: selectedOption ? 'auto' : '57px', // Figma 디자인: 선택 안 된 상태 57px
          height: selectedOption ? 'auto' : '57px',
          width: '100%',
          cursor: 'pointer',
          boxSizing: 'border-box',
          outline: 'none',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = '#3B82F6';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = '#E1E1E1';
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            alignItems: 'flex-start',
            flex: '1 0 0',
            minWidth: 0,
          }}
        >
          <span
            style={{
              color: '#444444',
              fontFamily: "'Pretendard', sans-serif",
              fontSize: '14px',
              fontWeight: 400,
              lineHeight: '17px',
              letterSpacing: '-0.35px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              width: '100%',
            }}
          >
            {displayText || placeholder}
          </span>
          {selectedOption && selectedOption.thumbnail && (
            <img
              src={selectedOption.thumbnail}
              alt={selectedOption.label}
              style={{
                width: '152px',
                height: '20px',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
          )}
        </div>
        <img
          src={isOpen ? '/img/units/custom-expanded.png' : '/img/units/custom-expand.png'}
          width={20}
          height={20}
          alt='arrow'
          style={{
            width: '20px',
            height: '20px',
            flexShrink: 0,
            marginLeft: '8px',
            alignSelf: selectedOption ? 'flex-start' : 'center',
          }}
        />
      </div>
      <MenuContent />
    </div>
  );
};

