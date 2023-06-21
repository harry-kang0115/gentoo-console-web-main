import styled from 'styled-components';
import { colors } from '../../style/colorVar';

import React, { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import { ko } from 'date-fns/esm/locale';

import "react-datepicker/dist/react-datepicker.css";
import ProductTrend from './ProductTrend';
import UserTrend from './UserTrend';

const Calendar = (props) => {
    // const today = new Date();
    const today = new Date(2023, 5, 15);
    const nextWeek = new Date(today);

    nextWeek.setDate(today.getDate() + 7);

    // const [startDate, setStartDate] = useState(new Date());
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState(new Date(nextWeek));

    let expStartDate = props.expStartDate;
    let expEndDate = props.expEndDate;
    
    useEffect(() => {
        expEndDate(endDate);
    },[])
    
    return (
      <InlineBox>
        <SDatePicker 
            locale={ko}
            dateFormat={'yyyy-MM-dd'}
            selected={startDate} 
            onChange={(date) => {
                setStartDate(date)
                expStartDate(date)
                }} />
        to
        <SDatePicker 
            locale={ko}
            dateFormat={'yyyy-MM-dd'}
            selected={endDate} 
            onChange={(date) => {
                setEndDate(date) 
                expEndDate(date)
            }}
            />
      </InlineBox>
    );
};

const FilterLayout = () => {
    const tagData = ["달달", "입문", "상 받은 거", "과일향", "도수 낮은"];
    let [selectedTag, setSelectedTag] = useState(new Array());
    let [toggle, setToggle] = useState('product');

    // let [startDate, setStartDate] = useState(new Date());
    let [startDate, setStartDate] = useState(new Date(2023, 5, 15));
    let [endDate, setEndDate] = useState(new Date());

    const handleTagClick = (e) => {
        // e.preventDefault();
        const target = e.currentTarget;

        let copy = [...selectedTag];
        var findIdx = copy.indexOf(target.dataset.value);
        if (findIdx === -1) {
            copy.push(target.dataset.value);
        } else {
            copy.splice(findIdx, 1);
        }
        setSelectedTag(copy);
        console.log(selectedTag);

        if (target.style.color === '') {
            target.style.boxShadow = `0 0 0 2px ${colors.pointBlue} inset`;
            target.style.color = colors.pointBlue;
        } else {
            target.style.boxShadow = '';
            target.style.color = '';
        }
    }

    useEffect(() => {
        const selected = document.getElementById(toggle);
        console.log(selected.id);

        if (selected.id === 'product') {
            console.log('product selected');
            const user = document.getElementById('user');
            user.style.backgroundColor = colors.base;
            user.style.color = colors.fontGray;
            user.style.fontWeight = '400';
            selected.style.backgroundColor = colors.pointBlue;
            selected.style.color = colors.base;
            selected.style.fontWeight = '800';
        } else {
            console.log('user selected');
            const product = document.getElementById('product');
            product.style.backgroundColor = colors.base;
            product.style.color = colors.fontGray;
            product.style.fontWeight = '400';
            selected.style.backgroundColor = colors.pointBlue;
            selected.style.color = colors.base;
            selected.style.fontWeight = '800';
        }
    }, [toggle]);

    console.log('date@FilterLayout: ', startDate, endDate);

    return (
        <Container>
            <TagGroup>
                {
                    tagData.map((tag, idx) => {
                        return (
                            <Tag key={idx} data-value={tag} onClick={(e) => {handleTagClick(e)}}>#{tag}</Tag>
                        )
                    })
                }
            </TagGroup>
            <FlexWrap $justifyContent="space-between" $margin="16px 0 0 0" >
                <ToggleGroup>
                    <button id="product" onClick={() => {setToggle('product')}}>상품</button>
                    <button id="user" onClick={() => {setToggle('user')}}>사용자</button>
                </ToggleGroup>
                <Calendar expStartDate={setStartDate} expEndDate={setEndDate}/>
            </FlexWrap>
            {
                toggle === 'product' ?
                <ProductTrend tag={selectedTag} startDate={startDate} endDate={endDate} /> :
                <UserTrend />
            }
        </Container>
    )
};

const Container = styled.div`
    width: 100%;
    height: 100%;
    background-color: ${colors.backLight};
    border-radius: 10px;
    padding: 32px;
`

const FlexWrap = styled.div`
    display: flex;
    flex-direction: ${props => props.$flexDirection || "row"};
    align-items: ${props => props.$alignItems || "center"};
    justify-content: ${props => props.$justifyContent || "center"};
    margin: ${props => props.$margin || 0};
    padding: ${props => props.$padding || 0};
`

const ToggleGroup = styled.span`
    width: 40%;

    button {
        width: 50%;
        height: 42px;
        background-color: ${colors.base};
        border: 1px solid ${colors.backDark};
        font-size: 14px;
        border-bottom: 1px solid ${colors.backDark};
        border-radius: 10px 10px 0 0;
    }
`

const TagGroup = styled.div`
    width: 100%;
    margin: 8px 0;
`

const Tag = styled.span`
    background-color: ${colors.base};
    border-radius: 10px;
    padding: 6px 16px;
    margin-right: 4px;
    font-size: 12px;
`

const InlineBox = styled.div`
    display: inline-block;
    border: 1px solid ${colors.backDark};
    background-color: ${colors.base};
    border-radius: 10px;
    font-size: 12px;

    .react-datepicker__tab-loop {
        display: inline-block;
    }
`

const SDatePicker = styled(DatePicker)`
    height: 32px;
    text-align: center;
    border: none;
    border-radius: 10px;
    font-size: 14px;
`

export default FilterLayout