import type { IntroductionProps } from '@/lib/portfolio/homeTypes';
import type { Language } from '@/lib/utils/language';

export type ProfileData = Pick<
  IntroductionProps,
  | 'focusKeywords'
  | 'githubLink'
  | 'linkedinLink'
  | 'metrics'
  | 'name'
  | 'pillars'
  | 'role'
  | 'tagline'
>;

export const defaultProfile: Record<Language, ProfileData> = {
  en: {
    githubLink: '/github',
    linkedinLink: '/linkedin',
    role: 'Frontend Engineer',
    name: 'Junwon Park',
    tagline:
      'Frontend Engineer experienced in the entire product lifecycle from inception to growth',
    focusKeywords: [
      'React',
      'TypeScript',
      'Next.js',
      'React Native',
      'TanStack Query',
      'Cloudflare',
    ],
    metrics: [
      { value: '23,000', label: 'MAU (Peak)' },
      { value: '46 min', label: 'Avg. Session' },
      { value: '#57', label: 'Google Play Entertainment' },
    ],
    pillars: [
      {
        index: '01',
        title: 'Ownership from Plan to Production',
        description:
          'As co-founder, ran product planning, architecture, releases, incident response, and monetization UI.',
      },
      {
        index: '02',
        title: 'One Codebase for Android, iOS, Web',
        description:
          'Shared logic through Expo Router, split platform-specific code, and shipped all three together.',
      },
      {
        index: '03',
        title: 'Verified AI-Assisted Delivery',
        description:
          'Type checks, tests, and browser checks gate every commit so agent-written code gets reviewed.',
      },
    ],
  },
  ko: {
    githubLink: '/github',
    linkedinLink: '/linkedin',
    role: 'Frontend Engineer',
    name: '박준원',
    tagline: '제품의 시작부터 성장까지 직접 경험한 프론트엔드 엔지니어',
    focusKeywords: [
      'React',
      'TypeScript',
      'Next.js',
      'React Native',
      'TanStack Query',
      'Cloudflare',
    ],
    metrics: [
      { value: '23,000', label: 'MAU (최대)' },
      { value: '46분', label: '평균 세션 길이' },
      { value: '#57', label: '구글 플레이 엔터테인먼트' },
    ],
    pillars: [
      {
        index: '01',
        title: '기획부터 운영까지 맡는 오너십',
        description:
          '공동 창업자로 제품 기획, 아키텍처, 배포, 장애 대응, 수익화 UI까지 직접 운영했습니다.',
      },
      {
        index: '02',
        title: '하나의 코드로 Android·iOS·Web',
        description:
          'Expo Router로 로직을 공유하고 플랫폼별 코드는 분리해, 세 플랫폼을 함께 출시했습니다.',
      },
      {
        index: '03',
        title: 'AI 개발을 검증으로 통제',
        description:
          '타입 검사, 테스트, 브라우저 확인을 커밋 전 관문으로 두고 AI 에이전트 작업을 검수합니다.',
      },
    ],
  },
};
