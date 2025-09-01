import { forwardRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '../../style/react-datepicker.css';
import unitsStyle from '../../style/units.module.css';
import { differenceInDays } from 'date-fns';
import { useTranslation } from 'react-i18next';

const MAX_RANGE_DAYS = 31;
const ONE_DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

const DateRangePicker = (props) => {
  const { t } = useTranslation();
  const { startDate, endDate, setStartDate, setEndDate, hasMaxRange = false } = props;
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [dateError, setDateError] = useState('');

  const handleCalendarClose = () => {
    setIsCalendarOpen(false);
  };

  const handleCalendarOpen = () => {
    setIsCalendarOpen(true);
  };

  const onChange = (dates) => {
    const [start, end] = dates;
    if (start && end) {
      const diff = differenceInDays(end, start);
      if (hasMaxRange && diff > MAX_RANGE_DAYS - 1) {
        setDateError(t('analytics.maxRange'));
        setEndDate(null);
        return;
      }
      setDateError('');
    }

    setStartDate(start);
    setEndDate(end);
  };

  const CustomPicker = forwardRef(({ value, onClick, className }, ref) => (
    <div className={className} onClick={onClick} ref={ref}>
      <p className='h10 fc-gray-700'>{value}</p>
      <img
        src={isCalendarOpen ? '/img/units/calendar-on.png' : '/img/units/calendar-off.png'}
        width={26}
        height={26}
        alt='calendar'
      />
    </div>
  ));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', position: 'relative' }}>
      <div className={unitsStyle.DateRangePicker__Container}>
        <div className={unitsStyle.DateRangePicker__Wrap}>
          <DatePicker
            selected={startDate}
            dateFormat='yyyy/MM/dd'
            onChange={onChange}
            startDate={startDate}
            endDate={endDate}
            selectsRange
            maxDate={new Date() - ONE_DAY_IN_MILLISECONDS * 1}
            customInput={<CustomPicker className={unitsStyle.DateRangePicker__CustomPicker} />}
            onCalendarClose={handleCalendarClose}
            onCalendarOpen={handleCalendarOpen}
          />
        </div>
      </div>
      {hasMaxRange && dateError && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 2,
            color: 'red',
            margin: 8,
            fontSize: 13,
          }}
        >
          {dateError}
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
