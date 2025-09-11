import { format, isValid, parseISO } from 'date-fns';

export const debounce = (fn, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

export const toLocalDate = (dateInput, hour, min, sec) => {
  if (typeof dateInput === 'string') {
    const [y, m, d] = dateInput.split('-').map(Number);
    const date = new Date(y, m - 1, d, hour, min, sec);
    if (Number.isNaN(date.getTime())) {
      console.error('유효하지 않은 날짜 입력:', dateInput);
      return null;
    }
    return date;
  }
  if (dateInput instanceof Date) {
    if (Number.isNaN(dateInput.getTime())) {
      console.error('유효하지 않은 날짜 입력:', dateInput);
      return null;
    }
    return new Date(
      dateInput.getFullYear(),
      dateInput.getMonth(),
      dateInput.getDate(),
      hour,
      min,
      sec,
    );
  }
  if (typeof dateInput === 'number') {
    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) {
      console.error('유효하지 않은 날짜 입력:', dateInput);
      return null;
    }
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hour,
      min,
      sec,
    );
  }
  console.error('유효하지 않은 날짜 입력:', dateInput);
  return null;
};

export const getLocalDateRangeISO = (start, end) => {
  const startDate = toLocalDate(start, 0, 0, 0);
  const endDate = toLocalDate(end, 23, 59, 59);

  if (!startDate || !endDate || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    console.error('유효하지 않은 날짜 형식:', { start, end });
    throw new Error('Invalid date format provided to getLocalDateRangeISO');
  }

  return {
    startTime: startDate.toISOString(),
    endTime: endDate.toISOString(),
  };
};

export const getFormattedDate = (date = new Date(), type = 'full', delimiter = '-') => {
  // type: 'full', 'semi', 'iso'(ISO 8601)
  const refDate = new Date(date);

  const year = refDate.getFullYear();
  const month = String(refDate.getMonth() + 1).padStart(2, '0'); // 월은 0부터 시작하므로 1을 더해줌
  const day = String(refDate.getDate()).padStart(2, '0');

  switch (type) {
    case 'full':
      return `${year}${delimiter}${month}${delimiter}${day}`;
    case 'semi':
      return `${month}${delimiter}${day}`;
    case 'iso':
      return refDate.toISOString();
    default:
      return refDate.toISOString();
  }
};

export const getFormattedDateFromDateObj = (dateObj) => {
  if (!dateObj) return '';  
  const year = dateObj._year;
  const month = dateObj._month;
  const day = dateObj._day;
  
  if (!year || !month || !day || 
      typeof year !== 'number' || 
      typeof month !== 'number' || 
      typeof day !== 'number') {
    return '';
  }
  
  return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

export const getFormattedDateTime = (dateStr) => {
  if (!dateStr) {
    return '';
  }
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) {
      return '';
    }
    return format(date, 'yyyy-MM-dd HH:mm');
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
};

export const getRecentMonday = () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const diff = (dayOfWeek + 6) % 7;
  const lastMonday = new Date(today);
  if (dayOfWeek !== 7) {
    lastMonday.setDate(today.getDate() - diff - 7);
  } else {
    lastMonday.setDate(today.getDate() - diff);
  }

  return lastMonday;
};

export const toYMD = (input) => {
  if (!input) {
    return undefined;
  }

  if (input instanceof Date && isValid(input)) {
    return format(input, 'yyyy-MM-dd');
  }

  if (typeof input === 'string') {
    const parsed = parseISO(input);
    if (isValid(parsed)) {
      return format(parsed, 'yyyy-MM-dd');
    }
  }

  return undefined;
};

export const getFormattedNumberValue = (valNum) => {
  // 숫자를 000,000 형식으로
  if (typeof valNum !== 'number') return 'Invalid number';
  const formattedValue = new Intl.NumberFormat('en-US').format(valNum);
  return formattedValue;
};

export const getFormattedDecimalValue = (valNum, decPlace) => {
  if (typeof valNum !== 'number') return 'Invalid number';
  const valStr = valNum.toFixed(decPlace);
  return valStr;
};

export const getFormattedNumberWithSuffix = (valNum) => {
  if (typeof valNum !== 'number') return 'Invalid number';
  if (valNum >= 1_000_000) {
    return `${(valNum / 1_000_000).toFixed(2)}M`;
  }
  // biome-ignore lint/style/noUselessElse: <explanation>
  else if (valNum >= 1_000) {
    return `${(valNum / 1_000).toFixed(2)}k`;
  }
  // biome-ignore lint/style/noUselessElse: <explanation>
  else {
    return `${valNum}`;
  }
};

export const switchGuidelineTypeForMutation = (type) => {
  switch (type) {
    case 'company':
      return 'basicSettingData';
    case 'persona':
      return 'basicSettingData';
    case 'product':
      return 'productSettingData';
    case 'cs':
      return 'customerServiceSettingData';
  }
};

export const convertGuidelineTypeOptions = (type) => {
  switch (type) {
    case 'Company':
      return 'Company';
    case 'Persona':
      return 'Persona';
    case 'Product':
    case 'product':
      return 'Instruction';
    case 'CS':
    case 'cs':
      return 'FAQ';
    default:
      return 'instruction';
  }
};
