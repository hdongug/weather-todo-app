# WeatherFlow - 날씨 & 생산성 관리 앱

날씨 정보와 생산성 관리 기능을 하나로 통합한 모바일 애플리케이션입니다. 현재 날씨를 확인하면서 동시에 할 일, 프로젝트, 시간 추적, 목표, 일정을 효율적으로 관리할 수 있습니다.

## 주요 기능

### 📱 핵심 기능

#### 🌤️ 날씨 정보
- **실시간 날씨 표시**: 현재 온도, 날씨 상태, 습도, 풍속 정보
- **시간별 예보**: 24시간 동안의 시간대별 날씨 예측
- **주간 예보**: 7일간의 최고/최저 온도 및 날씨 상태
- **위치 검색**: 한국 주요 도시 28개 지역 검색 및 선택
- **지역별 차별화 데이터**: 각 도시마다 고유한 날씨 정보 제공

#### ✅ 할 일 관리
- **할 일 추가**: 제목, 세부 내용, 마감 기간, 우선순위 설정
- **완료 체크**: 체크박스로 간편한 완료 상태 토글
- **우선순위 관리**: 낮음/중간/높음 3단계 우선순위 색상 구분
- **마감일 설정**: 오늘/내일/1주후 빠른 선택 또는 직접 날짜 선택
- **필터링**: 전체/오늘/예정/완료 필터로 할 일 분류
- **데이터베이스 연동**: 모든 할 일이 영구 저장되어 앱 재시작 후에도 유지

#### ⏱️ 시간 추적
- **타이머 기능**: 시작/일시정지/정지 기능으로 작업 시간 측정
- **기록 저장**: 작업 시간 기록을 로컬에 저장
- **시각적 피드백**: 실시간으로 경과 시간 표시

#### 🏠 홈 대시보드
- **날씨 요약 카드**: 현재 위치의 날씨 정보 한눈에 확인
- **오늘의 할 일**: 완료/전체 진행률 표시
- **시간 추적 위젯**: 빠른 타이머 시작
- **빠른 액션**: 할 일 추가, 타이머 시작 버튼

#### ⚙️ 더보기 메뉴
- 프로젝트 관리 (예정)
- 목표 관리 (예정)
- 일정/캘린더 (예정)
- 설정 (예정)

## 기술 스택

### Frontend
- **React Native 0.81**: 크로스 플랫폼 모바일 앱 개발
- **Expo SDK 54**: 빠른 개발 및 배포 환경
- **TypeScript 5.9**: 타입 안정성 및 개발 생산성
- **NativeWind 4**: Tailwind CSS 기반 스타일링
- **React 19**: 최신 React 기능 활용
- **Expo Router 6**: 파일 기반 네비게이션

### Backend
- **tRPC 11.7**: 타입 안전한 API 통신
- **Drizzle ORM 0.44**: 타입 안전한 데이터베이스 쿼리
- **MySQL**: 관계형 데이터베이스
- **Express 4**: HTTP 서버
- **JWT 인증**: 사용자 세션 관리

### 상태 관리 & 데이터
- **TanStack React Query 5**: 서버 상태 관리 및 캐싱
- **AsyncStorage**: 로컬 데이터 저장

### UI/UX
- **Expo Haptics**: 햅틱 피드백으로 사용자 경험 향상
- **React Native Reanimated 4**: 부드러운 애니메이션
- **Expo Symbols**: iOS 스타일 아이콘
- **Material Icons**: Android 및 웹 아이콘

## 설치 및 실행

### 사전 요구사항
- Node.js 22.x 이상
- pnpm 9.x 이상
- Expo Go 앱 (모바일 테스트용)

### 설치 방법

```bash
# 저장소 클론
git clone https://github.com/hdongug/Weather-and-To-Do-App.git
cd Weather-and-To-Do-App

# 의존성 설치
pnpm install

# 데이터베이스 마이그레이션
pnpm db:push
```

### 실행 방법

```bash
# 개발 서버 시작 (백엔드 + 프론트엔드)
pnpm dev

# 또는 개별 실행
pnpm dev:server  # 백엔드 서버만
pnpm dev:metro   # Expo Metro 번들러만
```

### 모바일에서 테스트

1. 스마트폰에 **Expo Go** 앱 설치
   - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Android Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. 터미널에 표시되는 QR 코드를 Expo Go 앱으로 스캔

3. 앱이 자동으로 로드되고 실행됩니다

### 웹에서 테스트

```bash
pnpm dev
```

브라우저에서 `http://localhost:8081` 접속

## 프로젝트 구조

```
weather_productivity_app/
├── app/                      # 앱 화면 및 라우팅
│   ├── (tabs)/              # 탭 네비게이션 화면
│   │   ├── index.tsx        # 홈 화면
│   │   ├── weather.tsx      # 날씨 화면
│   │   ├── tasks.tsx        # 할 일 화면
│   │   ├── timer.tsx        # 시간 추적 화면
│   │   └── more.tsx         # 더보기 화면
│   └── _layout.tsx          # 루트 레이아웃
├── components/              # 재사용 가능한 컴포넌트
│   ├── screen-container.tsx # SafeArea 래퍼
│   └── ui/                  # UI 컴포넌트
├── server/                  # 백엔드 서버
│   ├── routers/            # tRPC 라우터
│   │   └── tasks.ts        # 할 일 API
│   ├── db.ts               # 데이터베이스 연결
│   └── routers.ts          # 라우터 통합
├── drizzle/                # 데이터베이스 스키마
│   └── schema.ts           # 테이블 정의
├── lib/                    # 유틸리티 및 설정
│   ├── trpc.ts            # tRPC 클라이언트
│   └── utils.ts           # 헬퍼 함수
├── hooks/                  # 커스텀 훅
│   ├── use-colors.ts      # 테마 색상 훅
│   └── use-auth.ts        # 인증 훅
├── assets/                 # 이미지 및 정적 파일
├── theme.config.js        # 테마 색상 설정
├── tailwind.config.js     # Tailwind CSS 설정
├── app.config.ts          # Expo 앱 설정
└── package.json           # 의존성 및 스크립트
```

## 데이터베이스 스키마

### tasks (할 일)
- `id`: 고유 식별자
- `userId`: 사용자 ID (외래 키)
- `title`: 할 일 제목
- `description`: 세부 내용
- `completed`: 완료 여부
- `priority`: 우선순위 (low/medium/high)
- `dueDate`: 마감일
- `projectId`: 프로젝트 ID (외래 키, 선택)
- `createdAt`: 생성 시간
- `updatedAt`: 수정 시간

### projects (프로젝트)
- `id`: 고유 식별자
- `userId`: 사용자 ID
- `name`: 프로젝트 이름
- `description`: 프로젝트 설명
- `color`: 프로젝트 색상
- `createdAt`: 생성 시간
- `updatedAt`: 수정 시간

### timeEntries (시간 기록)
- `id`: 고유 식별자
- `userId`: 사용자 ID
- `taskId`: 할 일 ID (선택)
- `startTime`: 시작 시간
- `endTime`: 종료 시간
- `duration`: 총 시간 (초)
- `createdAt`: 생성 시간

### goals (목표)
- `id`: 고유 식별자
- `userId`: 사용자 ID
- `title`: 목표 제목
- `description`: 목표 설명
- `targetDate`: 목표 달성 날짜
- `progress`: 진행률 (0-100)
- `completed`: 완료 여부
- `createdAt`: 생성 시간
- `updatedAt`: 수정 시간

### calendarEvents (일정)
- `id`: 고유 식별자
- `userId`: 사용자 ID
- `title`: 일정 제목
- `description`: 일정 설명
- `startTime`: 시작 시간
- `endTime`: 종료 시간
- `location`: 장소
- `createdAt`: 생성 시간
- `updatedAt`: 수정 시간

## API 엔드포인트

### Tasks API (`/api/trpc/tasks`)

#### `tasks.getAll`
- **설명**: 현재 사용자의 모든 할 일 조회
- **인증**: 필요
- **반환**: Task[]

#### `tasks.create`
- **설명**: 새 할 일 생성
- **인증**: 필요
- **입력**:
  - `title`: string (필수)
  - `description`: string (선택)
  - `priority`: "low" | "medium" | "high" (기본: "medium")
  - `dueDate`: string (ISO 8601, 선택)
  - `projectId`: number (선택)
- **반환**: Task

#### `tasks.toggleComplete`
- **설명**: 할 일 완료 상태 토글
- **인증**: 필요
- **입력**: `{ id: number }`
- **반환**: Task

#### `tasks.delete`
- **설명**: 할 일 삭제
- **인증**: 필요
- **입력**: `{ id: number }`
- **반환**: `{ success: boolean }`

#### `tasks.update`
- **설명**: 할 일 정보 수정
- **인증**: 필요
- **입력**:
  - `id`: number (필수)
  - `title`: string (선택)
  - `description`: string (선택)
  - `priority`: "low" | "medium" | "high" (선택)
  - `dueDate`: string (선택)
  - `projectId`: number (선택)
- **반환**: Task

## 주요 기능 상세

### 날씨 정보
앱은 한국의 주요 28개 도시에 대한 날씨 정보를 제공합니다. 각 도시는 고유한 시드 기반 알고리즘으로 생성된 일관된 날씨 데이터를 가지며, 실제 기상청 API 연동을 위한 구조가 준비되어 있습니다.

**지원 도시**: 서울특별시, 부산광역시, 대구광역시, 인천광역시, 광주광역시, 대전광역시, 울산광역시, 세종특별자치시, 경기도, 강원특별자치도, 충청북도, 충청남도, 전북특별자치도, 전라남도, 경상북도, 경상남도, 제주특별자치도 등

### 할 일 관리
할 일 관리 시스템은 데이터베이스와 완전히 연동되어 있어 다음과 같은 장점을 제공합니다:

- **영구 저장**: 앱을 종료하거나 재시작해도 데이터 유지
- **다중 기기 동기화**: 동일한 계정으로 로그인하면 모든 기기에서 동일한 할 일 목록 접근
- **실시간 업데이트**: 변경사항이 즉시 반영
- **사용자별 격리**: 각 사용자는 자신의 할 일만 조회 및 수정 가능

### 사용자 인증
JWT 기반 세션 관리로 안전한 사용자 인증을 제공합니다. OAuth 로그인을 통해 간편하게 계정을 생성하고 로그인할 수 있습니다.

## 개발 스크립트

```bash
# 개발 서버 실행
pnpm dev

# 타입 체크
pnpm check

# 린트
pnpm lint

# 코드 포맷팅
pnpm format

# 테스트
pnpm test

# 데이터베이스 마이그레이션
pnpm db:push

# 프로덕션 빌드
pnpm build

# 프로덕션 서버 실행
pnpm start

# Android 에뮬레이터에서 실행
pnpm android

# iOS 시뮬레이터에서 실행
pnpm ios

# QR 코드 생성
pnpm qr
```

## 환경 변수

프로젝트 루트에 `.env` 파일을 생성하고 다음 변수를 설정하세요:

```env
# 데이터베이스
DATABASE_URL=mysql://user:password@localhost:3306/weatherflow

# 서버
PORT=3000
EXPO_PORT=8081

# JWT 시크릿
JWT_SECRET=your-secret-key

# OAuth (선택)
OAUTH_CLIENT_ID=your-client-id
OAUTH_CLIENT_SECRET=your-client-secret
```

## 향후 개발 계획

### 단기 목표
- [ ] 할 일 수정 기능 구현
- [ ] 마감일 기준 정렬 옵션
- [ ] 프로젝트 관리 화면 개발
- [ ] 목표 관리 기능 구현
- [ ] 일정/캘린더 기능 추가

### 중기 목표
- [ ] 실제 기상청 API 연동
- [ ] 푸시 알림 기능 (마감일 임박 알림)
- [ ] 통계 및 분석 화면 (생산성 트렌드)
- [ ] 다크 모드 개선
- [ ] 위젯 지원 (iOS/Android)

### 장기 목표
- [ ] AI 기반 할 일 추천
- [ ] 음성 입력 지원
- [ ] 팀 협업 기능
- [ ] 데이터 내보내기/가져오기
- [ ] 웹 버전 최적화

## 기여 방법

1. 이 저장소를 포크합니다
2. 새로운 기능 브랜치를 생성합니다 (`git checkout -b feature/AmazingFeature`)
3. 변경사항을 커밋합니다 (`git commit -m 'Add some AmazingFeature'`)
4. 브랜치에 푸시합니다 (`git push origin feature/AmazingFeature`)
5. Pull Request를 생성합니다

## 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 문의

프로젝트에 대한 질문이나 제안사항이 있으시면 이슈를 생성해 주세요.

---

**WeatherFlow** - 날씨와 생산성을 하나로 🌤️✅
