import { useState } from 'react';
import unitsStyle from '../../style/units.module.scss';

export const Select = (props) => {
  const { options, value, onChange } = props;
  const [isOpen, setIsOpen] = useState(false);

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
        {options.find((o) => o.value === value)?.label}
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
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
