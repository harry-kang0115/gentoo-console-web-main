import styled, { css, keyframes } from 'styled-components';

export const Container = styled.div`
    width: ${props => props.$width || '100%'};
    height: ${props => props.$height || 'fit-content'};
    margin: ${props => props.$margin || '0'};
    padding: ${props => props.$padding || '0'};
    visibility: ${props => props.$visibility || 'visible'};
    max-width: ${props => props.$maxWidth || ''};
`

export const FlexContainer = styled(Container)`
    display: flex;
    flex-direction: ${props => props.$flexDir || 'row'};
    flex: ${props => props.$flex || ''};
    flex-wrap: ${props => props.$flexWrap || 'wrap'};
    align-items: ${props => props.$alignItems || 'center'};
    justify-content: ${props => props.$justifyContent || 'center'};
    gap: ${props => props.$gap || ""};
`