import style from '../../style/units.module.css';

export const Toggle = (props) => {

    const { 
        itemList,
        selectedItemId,
        setSelectedItemId,
        hasTooltip = false,
    } = props;

    return (
        <div className={style.Toggle__Container}>
            {itemList.map((item) => (
                <div 
                    key={item.id}
                    className={`${style.Toggle__Item} ${selectedItemId === item.id ? style.Toggle__Item__active : style.Toggle__Item__inactive}`}
                    onClick={() => setSelectedItemId(item.id)}
                >
                    <p className={`h8 ${selectedItemId === item.id ? 'fc-gray-800' : 'fc-gray-500'}`}>{item.name}</p>
                </div>
            ))}
        </div>
    )
}