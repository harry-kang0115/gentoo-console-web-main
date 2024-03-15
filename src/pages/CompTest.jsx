import { forwardRef, useState } from "react";
import { FileDownload, FileUpload } from "../components/Units/FileTransfer"
import Toast from "../components/Units/Toast"
import DatePicker, { registerLocale } from "react-datepicker";
import { ko } from 'date-fns/locale/ko';
import "react-datepicker/dist/react-datepicker.css";
import '../style/datePicker.css';

registerLocale('ko', ko)

const CompTest = () => {
    const [state, setState] = useState(false);

    return (
        <div style={{width: '600px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
            <button onClick={() => setState(!state)}>클릭</button>
            <div style={{width: '100%', background: '#fff', padding: '16px'}}>
                {
                    state ?
                    <Example /> :
                    <Example2 />
                }
            </div>
        </div>
    )
}


// CSS Modules, react-datepicker-cssmodules.css
// import 'react-datepicker/dist/react-datepicker-cssmodules.css';

const Example = () => {
    const [dateRange, setDateRange] = useState([new Date(), new Date()]);
    const [startDate, endDate] = dateRange;
    return (
        <DatePicker
            width="100%"
            selectsRange={true}
            startDate={startDate}
            endDate={endDate}
            onChange={(update) => {
                setDateRange(update);
            }}
            showIcon
            isClearable={true}
            isShow={true}
        />
    );
};

const Example2 = () => {
    const [startDate, setStartDate] = useState(new Date());
    return (
        <DatePicker
            selected={startDate}
            onChange={(date) => setStartDate(date)}
            showIcon
            isClearable={true}
            isShow={true}
        />
    );
};

export default CompTest