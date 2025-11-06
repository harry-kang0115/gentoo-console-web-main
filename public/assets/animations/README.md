# Animation Assets

이 디렉토리는 로딩 애니메이션 썸네일 이미지를 저장합니다.

## 파일 경로 규칙

- 파일명: `bubble{n}.png` 형식 (예: `bubble1.png`, `bubble2.png`)
- 경로: `/assets/animations/bubble{n}.png`
- 크기: 24x24px 권장
- 형식: PNG (투명 배경 가능)

## 예시 파일

- `bubble1.png` - 첫 번째 버블 애니메이션 썸네일
- `bubble2.png` - 두 번째 버블 애니메이션 썸네일
- `bubble3.png` - 세 번째 버블 애니메이션 썸네일
- `bubble4.png` - 네 번째 버블 애니메이션 썸네일

## 사용법

```typescript
import { LoadingAnimationSelect, type AnimationOption } from '@/components/console/avatar';

const options: AnimationOption[] = [
  {
    id: 'bubble1',
    label: 'bubble1',
    dotColor: '#3B82F6',
    thumbnail: '/assets/animations/bubble1.png',
  },
  // ...
];
```


