
export const getFormattedDate = (date = new Date(), type = 'full') => {
    // type: 'full', 'semi'
    const refDate = date;

    const year = refDate.getFullYear();
    const month = String(refDate.getMonth() + 1).padStart(2, '0'); // 월은 0부터 시작하므로 1을 더해줌
    const day = String(refDate.getDate()).padStart(2, '0');


    const formattedDate = ( type === 'full'? `${year}-${month}-${day}` :`${month}-${day}`);

    return formattedDate
}

const date = new Date(1989, 11, 12);

console.log(getFormattedDate());
console.log(getFormattedDate(date));
console.log(getFormattedDate(date, 'semi'));