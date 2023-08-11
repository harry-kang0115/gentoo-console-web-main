import { createGlobalStyle } from "styled-components";
import { colorSet } from "./colorVar";

const GlobalStyle = createGlobalStyle`
    *, *::before, *::after {
        box-sizing: border-box;
    }

    body {
        font-family: "NanumSquareNeo", "Noto Sans", sans-serif;
        font-weight: 400;
        font-size: 16px;
        color: ${colorSet.scnd900};
        transform: rotate(0.04deg);
        line-height: 1.5;
    }

    div::-webkit-scrollbar {
        display: none;
      }
      
    div {
    -ms-overflow-style: none; /* 인터넷 익스플로러 */
    scrollbar-width: none; /* 파이어폭스 */
    }
`

export default GlobalStyle