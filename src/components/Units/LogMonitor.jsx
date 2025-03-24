export const LogMonitor = (props) => {
    const { logRef, networkLog } = props;
    return (
        <div style={{ width: '390px', height: '100%', minHeight: '560px', maxHeight: '754px', background: 'lightgray', borderRadius: '25px', marginLeft: '16px', padding: '16px', overflow: 'hidden' }}>
            <p className='h4 fc-gray-800'>Configuration</p>
            <ul style={{ listStyle: 'inside', paddingLeft: '4px' }}>
                <li className='h9 fc-gray-800'>partnerId:
                    <span style={{ color: '#154cca', marginLeft: '4px' }}>{sessionStorage.getItem('ptid')}</span>
                </li>
                <li className='h9 fc-gray-800'>chatbotId:
                    <span style={{ color: '#154cca', marginLeft: '4px' }}>{sessionStorage.getItem('cbid')}</span>
                </li>
                <li className='h9 fc-gray-800'>partnerType:
                    <span style={{ color: '#154cca', marginLeft: '4px' }}>{sessionStorage.getItem('ptt')}</span>
                </li>
                <li className='h9 fc-gray-800'>chatAgent:
                    <span style={{ color: '#154cca', marginLeft: '4px' }}>{sessionStorage.getItem('ca')}</span>
                </li>
                <li className='h9 fc-gray-800'>initializeState:
                    <span style={{ color: '#154cca', marginLeft: '4px' }}>{sessionStorage.getItem('initializeState')}</span>
                </li>
                <li className='h9 fc-gray-800'>isDeployed:
                    <span style={{ color: '#154cca', marginLeft: '4px' }}>{sessionStorage.getItem('isDeployed')}</span>
                </li>
            </ul>
            <hr />
            <p className='h4 fc-gray-800'>Network Log</p>
            <div ref={logRef} style={{ width: '100%', height: '100%', paddingBottom: '200px', overflow: 'scroll' }}>
                {networkLog.map((log, index) => (
                    <ul key={index} style={{ width: '100%' }}>
                        <li className='h9 fc-prim-800'>{new Date().toLocaleString()}</li>
                        <li className='h9 fc-gray-800'>[text response] </li>
                        <li
                            className='h9 fc-gray-600'
                            style={{
                                wordWrap: 'break-word',
                                marginBottom: '8px',
                                marginLeft: '4px',
                            }}
                        >
                            {JSON.stringify(log.textResp) || 'null'}
                        </li>
                        <li className='h9 fc-gray-800'>[product response] </li>
                        <li
                            className='h9 fc-gray-600'
                            style={{
                                wordWrap: 'break-word',
                                marginBottom: '8px',
                                marginLeft: '4px',
                            }}
                        >
                            {JSON.stringify(log.productResp) || 'null'}
                        </li>
                        <li className='h9 fc-gray-800'>[itemIds request] </li>
                        <li
                            className='h9 fc-gray-600'
                            style={{
                                wordWrap: 'break-word',
                                marginBottom: '8px',
                                marginLeft: '4px',
                            }}
                        >
                            {JSON.stringify(log.itemIdsReq) || 'null'}
                        </li>
                        <li className='h9 fc-gray-800'>[example response] </li>
                        <li
                            className='h9 fc-gray-600'
                            style={{
                                wordWrap: 'break-word',
                                marginBottom: '8px',
                                marginLeft: '4px',
                            }}
                        >
                            {JSON.stringify(log.exampleResp) || 'null'}
                        </li>
                    </ul>
                ))}
            </div>
        </div>
    )
}