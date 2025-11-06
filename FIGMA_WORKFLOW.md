# Figma 디자인 → 코드 구현 가이드

## 빠른 시작

### 1. 개발 서버 실행
```bash
npm run dev
```
서버가 `http://localhost:5173`에서 실행됩니다.

### 2. Figma 디자인 확인
- 브라우저나 Figma Desktop 앱에서 디자인 열기
- 개발자 도구(F12)로 요소 검사

### 3. 수정할 파일 찾기
- 라우팅: `src/main.tsx`에서 경로 확인
- 컴포넌트: `src/components/` 또는 `src/pages/`
- 스타일: `src/style/[컴포넌트명].module.scss`

## 색상 시스템

프로젝트 색상 변수:
- 위치: `src/style/colorVar.js`
- 사용법: 
  ```javascript
  import { colors, colorSet } from '@/style/colorVar';
  ```

## 스타일링 방식

1. **SCSS Modules** (권장)
   - 파일: `*.module.scss`
   - 사용: `import styles from './Component.module.scss'`
   - 클래스: `className={styles.container}`

2. **Styled Components**
   - 일부 컴포넌트에서 사용
   - 인라인 스타일링 가능

3. **Global Styles**
   - 위치: `src/style/global.scss`
   - 전역 스타일 및 변수

## Figma 디자인 정보 추출 팁

### 색상
- Figma에서 색상 선택 → 우클릭 → "Copy as CSS"
- 또는 Inspector에서 HEX/RGB 값 확인

### 간격
- Figma의 Auto Layout 확인
- Gap, Padding 값 확인
- 개발자 도구로 실제 px 값 확인

### 타이포그래피
- Font Family, Size, Weight, Line Height 확인
- `src/style/global.scss`의 폰트 설정 참고

### 컴포넌트 구조
- Figma의 레이어 구조 = React 컴포넌트 구조
- Group/Frame = div/section
- Auto Layout = Flexbox/Grid

## 실전 예시

### 예시 1: 버튼 스타일 변경
1. Figma에서 버튼 선택 → 색상, 폰트, 패딩 확인
2. `src/components/Units/Button.jsx` 열기
3. `src/style/units.module.scss`에서 버튼 스타일 수정
4. 브라우저에서 실시간 확인

### 예시 2: 레이아웃 변경
1. Figma에서 레이아웃 구조 확인
2. 해당 컴포넌트 파일 열기 (예: `Dashboard.jsx`)
3. HTML 구조와 SCSS 모듈 수정
4. Flexbox/Grid로 레이아웃 구현

## 유용한 도구

- **브라우저 DevTools**: 요소 검사, 스타일 실시간 수정
- **Figma Dev Mode**: 코드 정보 확인 (유료)
- **Figma Export**: 이미지/아이콘 내보내기

## 체크리스트

- [ ] Figma 디자인에서 모든 스펙 확인
- [ ] 수정할 컴포넌트 파일 찾기
- [ ] 색상 변수 확인/추가 (`colorVar.js`)
- [ ] 스타일 파일 수정 (`*.module.scss`)
- [ ] 개발 서버에서 확인
- [ ] 반응형 디자인 확인 (모바일/태블릿)
- [ ] 브라우저 호환성 확인

