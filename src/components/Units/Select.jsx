import { useState } from 'react';
import unitsStyle from '../../style/units.module.scss';
import { convertGuidelineTypeOptions } from '../../apis/api/utils';

export const Select = (props) => {
  const { options, value, onChange } = props;
  const [isOpen, setIsOpen] = useState(false);
  const buttonValue = options.find((o) => o.value === value)?.label;

  const handleClickOption = (option) => {
    onChange(option.value);
    setIsOpen(false);
  };

  const handleClickSelectButton = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <div className={unitsStyle.Select}>
      <button type='button' className={unitsStyle.Select__Button} onClick={handleClickSelectButton}>
        {/* 추후 가이드라인 DB 타입 변경 후 함께 수정 필요 */}
        {convertGuidelineTypeOptions(buttonValue)}
        <span className={unitsStyle.Select__Arrow} />
      </button>
      {isOpen && (
        <div className={unitsStyle.Select__Dropdown}>
          {options.map((option) => (
            <div
              key={option.value}
              className={unitsStyle.Select__Option}
              onClick={() => handleClickOption(option)}
            >
              <img
                src={
                  value === option.value
                    ? '/img/units/checkbox_checked.png'
                    : '/img/units/checkbox_unchecked.png'
                }
                width={20}
                height={20}
                alt={value === option.value ? 'checked' : 'unchecked'}
                style={{ marginRight: 8 }}
              />
              {/* 추후 가이드라인 DB 타입 변경 후 함께 수정 필요 */}
              {convertGuidelineTypeOptions(option.label)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
