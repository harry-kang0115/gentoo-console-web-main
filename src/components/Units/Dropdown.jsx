import React, { useState, useEffect, useRef } from "react";
import dropdownStyle from '../../style/units.module.css';

const Dropdown = (props) => {
    const { options, optionValues, setOptionValues, visibleText, setVisibleText } = props;
    const [isExpanded, setIsExpanded] = useState(false);
    const dropdownRef = useRef(null);
    const [selected, setSelected] = useState();

    const toggleDropdown = () => {
        setIsExpanded((prev) => !prev);
    }

    const handleOptionClick = (idx) => {
        const count = optionValues.filter(val => val).length;
        if ((count > 1) || !optionValues[idx]) {
            setSelected(idx);
            setOptionValues((prevOptionValues) => {
                const newOptionValues = prevOptionValues.map((value, key) =>
                    key === idx ? !value : value
                );
        
                // "전체" 선택 시
                if (((idx === 0) && !prevOptionValues[0])) {
                    setVisibleText(options[0]); 
                    return [true, true, true]; 
                } else if ((idx !== 0) && prevOptionValues[0]) {
                    newOptionValues[0] = false;
                    const selectedOptions = options.filter((_, idx) => newOptionValues[idx]);
                    setVisibleText(selectedOptions.join(', '));
                    return newOptionValues;
                } else {
                    const selectedOptions = options.filter((_, idx) => newOptionValues[idx]);
                    setVisibleText(selectedOptions.join(', '));
                    return newOptionValues;
                }
            });
        }
    };

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsExpanded(false);
            }
        };
        
        document.addEventListener('mousedown', handleOutsideClick);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        }
    }, []);

    return (
        <div ref={dropdownRef} className={dropdownStyle.Dropdown__Container}>
            <div 
                className={dropdownStyle.Dropdown__Input}
                onClick={toggleDropdown}
            >
                <p className='h10 fc-gray-700'>{visibleText}</p>
                <img src={`${isExpanded ? '/img/units/custom-expanded.png' : '/img/units/custom-expand.png'}`} width={20} height={20} alt=''/>
            </div>
            { isExpanded ? (
                <div className={dropdownStyle.Dropdown__ItemList}>
                    {
                        options.map((option, key) => (
                            <div 
                                className={`${selected === key ? dropdownStyle.Dropdown__Item__selected : dropdownStyle.Dropdown__Item__default}`}
                                onClick={() => handleOptionClick(key)}
                            >
                                <img src={`${optionValues[key] ? '/img/units/checkbox_checked.png' : '/img/units/checkbox_unchecked.png'}`} width={20} height={20} alt=''/>
                                <div className='spacing-4'/>
                                <p className='h10 fc-gray-700'>{option}</p>
                            </div>
                        ))
                    }
                </div> 
            ) :
            null}
        </div>
    );
}

export default Dropdown;