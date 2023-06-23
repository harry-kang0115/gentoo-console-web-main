import styled from 'styled-components';
import { colors } from '../../style/colorVar';
import { getKeywords } from '../../apis/api/kpis';
import { useEffect, useState } from 'react';
import { getKeywordsList } from '../../apis/services/kpis';

const ProductTrend = (props) => {
    const startDate = `${props.startDate.getFullYear()}-${props.startDate.getMonth()+1}-${props.startDate.getDate()}`;
    const endDate = `${props.endDate.getFullYear()}-${props.endDate.getMonth()+1}-${props.endDate.getDate()}`;
    const [dialogues, setDialogues] = useState();
    const [topKeywords, setTopKeywords] = useState();

    // useEffect(() => {
    //     console.log('date@ProductTrend: ', startDate, endDate);
    //     const promise = getKeywords(startDate, endDate);
    //     const getData = () => {
    //         promise.then((results) => {
    //             setDialogues(results.dialogues);
    //             setTopKeywords(results.topKeywords);
    //         })
    //     };
    //     getData();
    // }, [startDate, endDate])
    // console.log('getRes: ', dialogues, topKeywords);
    // console.log('selected tag: ', tag);

    const [keywordList, setKeywordList] = useState([0]);

    useEffect(() => {
        const call = () => {
            getKeywords(startDate, endDate)
            .then(getKeywordsList)
            .then((res) => setKeywordList(res))
        }
        call();
         
    },[startDate, endDate]);

    console.log('keyword list: ', keywordList);
    
    return (
        <Container>
            <GridWrap $gridRow="0.5fr 0.5fr 3fr">
                <Summary>
                    <span>#{props.tag.join(' #')}</span> 과 함께 등장한 키워드는 <span>#입문 #제주도</span> 입니다
                </Summary>
                <Summary>
                    <span>{startDate} ~ {endDate}</span> 기간 동안에는 <span>#{keywordList?.topKeywordsArr?.join(" #")}</span> 의 키워드가 가장 많이 검색 되었어요!
                </Summary>
                <TableWrap>
                    <STable>
                        <thead>
                            <tr>
                                <td>날짜 시각</td>
                                <td>사용자 키워드</td>
                                <td>요청 키워드</td>
                                <td>추천된 상품 키워드</td>
                                <td>클릭여부</td>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                keywordList.dialogues?.map((dialogue, idx) => {
                                    return (
                                        <tr key={idx}>
                                            <td>{dialogue.datetime}</td>
                                            <td>{dialogue.user_keyword.join(", ")}</td>
                                            <td>{dialogue.dial_keyword.join(", ")}</td>
                                            <td>{dialogue.prod_keyword.join(", ")}</td>
                                            <td style={{textAlign: 'center'}}><input type='checkbox' checked={dialogue.click_check} readOnly/></td>
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </STable>
                </TableWrap>
            </GridWrap>
        </Container>
    )
};

const Container = styled.div`
    width: 100%;
    height: 90%;
    background-color: ${colors.base};
    padding: 16px;
    padding-bottom: 32px;
    border-radius: 0 10px 10px 10px;
`

const GridWrap = styled.div`
    width: 100%;
    height: 100%;
    display: grid;
    grid-template-columns: ${props => props.$gridCol || ""};
    grid-template-rows: ${props => props.$gridRow || ""};
    grid-column-start: ${props => props.$gridColStart || ""};
    grid-column-end: ${props => props.gridColEnd || ""};
`

const Summary = styled.div`
    width: 100%;
    border: 1px solid ${colors.backDark};
    border-radius: 10px;
    padding: 16px;
    margin-bottom: 16px;

    span {
        color: ${colors.pointBlue};
        font-weight: 800;
    }
`

const TableWrap = styled.div`
    width: 100%;
    height: 100%;
    overflow-y: scroll;
`

const STable = styled.table`
    width: 100%;
    font-size: 14px;
    max-width: 100%;

    thead {
        font-weight: 800;
    }

    td {
        padding: 4px 8px;
    }
`

export default ProductTrend