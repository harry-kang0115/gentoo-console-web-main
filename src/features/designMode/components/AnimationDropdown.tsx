import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import ReactDOM from 'react-dom';
import addCustomAvatarModalStyle from '../styles/addCustomAvatarModal.module.scss';

interface AnimationOption {
  name: string;
  preview?: string;
  type?: 'upload';
}

interface AnimationDropdownProps {
  options: AnimationOption[];
  selectedOption: number | null;
  setSelectedOption: (index: number | null) => void;
  placeholderText: string;
  onCreateNew?: () => void;
}

export const AnimationDropdown = ({
  options,
  selectedOption,
  setSelectedOption,
  placeholderText,
  onCreateNew,
}: AnimationDropdownProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const updateMenuPosition = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setMenuPosition({
        top: rect.bottom,
        left: rect.left,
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

  const handleSelect = (index: number) => {
    if (options[index].type === 'upload') {
      if (onCreateNew) {
        onCreateNew();
      }
      setSelectedOption(index);
      setIsOpen(false);
      return;
    }
    setSelectedOption(index);
    setIsOpen(false);
    setFocusedIndex(null);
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
        const nextIndex = focusedIndex === null ? 0 : Math.min(focusedIndex + 1, options.length - 1);
        setFocusedIndex(nextIndex);
        break;
      case 'ArrowUp':
        e.preventDefault();
        const prevIndex = focusedIndex === null ? options.length - 1 : Math.max(focusedIndex - 1, 0);
        setFocusedIndex(prevIndex);
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedIndex !== null) {
          handleSelect(focusedIndex);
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
      }
    }
  }, [focusedIndex, isOpen]);

  const displayValue =
    selectedOption !== null
      ? options[selectedOption].name
      : placeholderText;

  const MenuContent = () => {
    if (!isOpen) return null;

    return ReactDOM.createPortal(
      <div
        ref={menuRef}
        className={addCustomAvatarModalStyle.AnimationDropdown__Options}
        style={{
          position: 'fixed',
          top: `${menuPosition.top}px`,
          left: `${menuPosition.left}px`,
        }}
        role='listbox'
      >
        <div className={addCustomAvatarModalStyle.AnimationDropdown__OptionsList}>
          {options.map((option, index) => {
            const isUploadOption = option.type === 'upload';
            const isSelected = selectedOption === index && !isUploadOption;
            const isFocused = focusedIndex === index;

            if (isUploadOption) {
              return (
                <div
                  key={index}
                  className={`${addCustomAvatarModalStyle.AnimationDropdown__Option} ${addCustomAvatarModalStyle.AnimationDropdown__Option__upload}`}
                  onClick={() => handleSelect(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSelect(index);
                    }
                  }}
                  role='option'
                  tabIndex={isFocused ? 0 : -1}
                  data-option-index={index}
                >
                  <p className='h6 fc-prim-800'>{option.name}</p>
                </div>
              );
            }

            return (
              <div
                key={index}
                className={`${addCustomAvatarModalStyle.AnimationDropdown__Option} ${
                  isSelected ? addCustomAvatarModalStyle.AnimationDropdown__Option__selected : ''
                }`}
                onClick={() => handleSelect(index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSelect(index);
                  }
                }}
                role='option'
                aria-selected={isSelected}
                tabIndex={isFocused ? 0 : -1}
                data-option-index={index}
              >
                <p className='h10' style={{ color: '#444444' }}>{option.name}</p>
                {option.preview && (
                  <div className={addCustomAvatarModalStyle.AnimationDropdown__PreviewWrapper}>
                    <img
                      src={option.preview}
                      width={152}
                      height={20}
                      alt={option.name}
                      className={addCustomAvatarModalStyle.AnimationDropdown__Preview}
                      onError={(e) => {
                        // 이미지 로드 실패 시 placeholder 표시
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const wrapper = target.parentElement;
                        if (wrapper) {
                          wrapper.style.backgroundColor = '#e1e1e1';
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>,
      document.body,
    );
  };

  return (
    <>
      <div
        ref={triggerRef}
        className={`${addCustomAvatarModalStyle.AnimationDropdown__Container} ${
          isOpen ? addCustomAvatarModalStyle.AnimationDropdown__Container__open : ''
        }`}
        role='combobox'
        aria-expanded={isOpen}
        aria-haspopup='listbox'
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <div className={addCustomAvatarModalStyle.AnimationDropdown__Input} onClick={handleToggle}>
          <p
            className='h10'
            style={{
              color: displayValue === placeholderText ? '#999999' : '#444444',
            }}
          >
            {displayValue}
          </p>
          <img
            src={isOpen ? '/img/units/custom-expanded.png' : '/img/units/custom-expand.png'}
            width={20}
            height={20}
            alt='arrow'
            className={addCustomAvatarModalStyle.AnimationDropdown__Arrow}
          />
        </div>
      </div>
      <MenuContent />
    </>
  );
};

