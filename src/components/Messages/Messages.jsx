import styled from 'styled-components';
import Prep from '../Prep';
import { ChartBox } from '../../style/Units';

const Messages = () => {
    let msgHistory = sessionStorage.getItem('genHistory');
    msgHistory = JSON.parse(msgHistory);
    console.log('msg history', msgHistory);
    return (
        <div style={{width: "100%", height: "100%", padding: "8px 24px 24px 24px"}}>
            <ChartBox>
                <ul>
                    {
                        msgHistory?.map((data, idx) => {
                            return (
                                <li dangerouslySetInnerHTML={{__html: data.text}}></li>
                            )
                        })
                    }
                </ul>
            </ChartBox>
        </div>
    )
}

export default Messages