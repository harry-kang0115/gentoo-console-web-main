import customStyle from '../../style/units.module.css';

const TextInput = (props) => {
  const {value, onChange, placeholder = '', ...rest} = props;

  return (
      <div className={customStyle.CustomSet__Container}>
          <div className={customStyle.CustomSet__TextFilterWrap}>
              <input 
                  type='text' 
                  value={value}
                  placeholder={placeholder}
                  className={customStyle.CustomSet__TextFilter}
                  onChange={onChange}
                  {...rest}
              />
          </div>
      </div>
  )
}

export default TextInput;
