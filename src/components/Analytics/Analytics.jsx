import styled from 'styled-components';
import Prep from '../Prep';
import { ChartBox, Container, FlexContainer, Spacer, TextDeco } from '../../style/Units';
import { useEffect, useState } from 'react';
import { getAnalytics } from '../../apis/api/kpis';
import { TopNavDLST } from '../Main/TopNav';
import { FreqLineChart } from '../Main/Charts';
import { getFreqList } from '../../apis/services/kpis';
import { colorSet } from '../../style/colorVar';

const Analytics = () => {
    let [selectedDate, setSelectedDate] = useState('2023-10-02');
    let [analyticsList, setAnalyticsList] = useState();
    let [freqList, setFreqList] = useState();

    useEffect(() => {
        const analyticsCall = () => {
            getAnalytics(selectedDate)
                .then((res) => setAnalyticsList(res));
        };
        console.log(analyticsList);
        analyticsCall();
        setFreqList();
    }, [selectedDate]);

    const handleFreq = (e) => {
        let data = e.currentTarget.dataset?.freq;
        let name = e.currentTarget.dataset?.name;
        data = JSON.parse(data);
        const res = getFreqList(data);
        console.log('res', res);
        console.log('name', name);
        setFreqList({name: name, freq: res});
    }
    
    return (
        <FlexContainer $flexDir={"column"} $flexWrap={"nowrap"} $height={"calc(100vh - 22px)"} $justifyContent={"flex-start"} style={{overflowY: 'hidden'}}>
            <TopNavDLST page={"Analytics"} background={"url(/img/menu/analytics_FILL0_wght300_GRAD0_opsz24_scnd900.svg)"} setSelectedDate={setSelectedDate} />
            <Spacer size={8} />
            <ChartBox>
                <FlexContainer $alignItems="flex-start" $justifyContent="space-around">
                    <FlexContainer 
                        $flexDir="column" 
                        $width="48%" 
                        $padding="16px 32px"
                        $justifyContent="flex-start" 
                        $alignItems="flex-start"
                    >
                        <TextDeco $fontWeight="700">이번주 상위 키워드</TextDeco>
                        <Spacer size={16} />
                        {
                            analyticsList?.keywords.map((data, idx) => {
                                return (
                                    <Container $width="100%" key={idx}>
                                        <FlexContainer 
                                            key={idx} 
                                            data-freq={JSON.stringify(data.frequency)}
                                            data-name={data.keyword}
                                            onClick={(e) => {handleFreq(e)}}
                                            $justifyContent={"space-between"}
                                            style={{cursor: "pointer"}}
                                        >
                                            <TextDeco 
                                                style={{
                                                    color: (freqList?.name === data.keyword && colorSet.prim700),
                                                    fontWeight: (freqList?.name === data.keyword && '800'),
                                                }}
                                            >
                                                {data.keyword}
                                            </TextDeco>
                                            <TextDeco>{data.count} / {data.total}</TextDeco>
                                        </FlexContainer>
                                        <hr color='#ddd' width="100%" style={{borderWidth: "1px 0 0 0", marginTop: "2px"}}/>
                                    </Container>
                                )
                            })
                        }
                    </FlexContainer>
                    <FlexContainer 
                        $flexDir="column" 
                        $width="48%" 
                        $padding="16px 32px"
                        $justifyContent="flex-start" 
                        $alignItems="flex-start"
                    >
                        <TextDeco $fontWeight="700">이번주 상위 엔티티</TextDeco>
                        <Spacer size={16} />
                        {
                            analyticsList?.subjects.map((data, idx) => {
                                return (
                                    <Container $width="100%" key={idx}>
                                        <FlexContainer 
                                            key={idx} 
                                            data-freq={JSON.stringify(data.frequency)}
                                            data-name={data.subject}
                                            onClick={(e) => {handleFreq(e)}}
                                            $justifyContent={"space-between"}
                                            style={{cursor: "pointer"}}
                                        >
                                            <TextDeco
                                                style={{
                                                    color: (freqList?.name === data.subject && colorSet.prim700),
                                                    fontWeight: (freqList?.name === data.subject && '800'),
                                                }}
                                            >
                                                {data.subject}
                                            </TextDeco>
                                            <TextDeco>{data.count} / {data.total}</TextDeco>
                                        </FlexContainer>
                                        <hr color='#ddd' width="100%" style={{borderWidth: "1px 0 0 0", marginTop: "2px"}}/>
                                    </Container>
                                )
                            })
                        }
                    </FlexContainer>
                </FlexContainer>
            </ChartBox>
            <Spacer size={16} />
            <ChartBox>
                <TextDeco $padding="16px 0 0 42px">
                    <span style={{color: colorSet.prim700, fontWeight: '800'}}>{(freqList?.name || '선택 없음')}</span>의 언급 빈도수
                </TextDeco>
                <Container $width="96.5%" $height="300px">
                    <FreqLineChart freqObj={freqList?.freq}/>
                </Container>
                <Spacer size={4} />
            </ChartBox>
        </FlexContainer>
    )
}

export default Analytics