
export const rankChanges = (num) => {
    const type = num === 0 ? 'hold' : (num > 0 ? 'up' : 'down');
    switch (type) {
        case 'up':
            return (
                <span className="fc-warning">{`▲ ${num}`}</span>
            )
        case 'down':
            return (
                <span className="fc-prim-800">{`▼ ${Math.abs(num)}`}</span>
            )
        default:
            return (
                <span className="fc-gray-800">{`-`}</span>
            )
    }
}