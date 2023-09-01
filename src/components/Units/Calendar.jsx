import { useEffect, useState } from "react";
import styled from 'styled-components';
import { colors } from '../../style/colorVar';

import DatePicker from "react-datepicker";
import { ko } from 'date-fns/esm/locale';

import "react-datepicker/dist/react-datepicker.css";

const Calendar = (props) => {
    const today = new Date();
    const lastWeek = new Date(today);

    lastWeek.setDate(today.getDate() - 7);

    const [startDate, setStartDate] = useState(new Date(lastWeek));
    const [endDate, setEndDate] = useState(today);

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

const InlineBox = styled.div`
    display: inline-block;
    height: fit-content;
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


export default Calendar
