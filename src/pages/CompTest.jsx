import { ko } from 'date-fns/locale/ko';
import { useState } from 'react';
import { registerLocale } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
//import '../style/datePicker.css';

registerLocale('ko', ko);

const CompTest = () => {
  const [state, setState] = useState(false);

  // const testFunc1 = postScriptTest;
  // const testFunc2 = getScriptTest;

  return (
    <div
      style={{
        width: '600px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div />
    </div>
  );
};

export default CompTest;
