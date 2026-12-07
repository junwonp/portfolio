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
        title: 'Production Frontend Systems',
        description:
          'Building production UI, server-state, and release workflows for React and React Native products.',
      },
      {
        index: '02',
        title: 'Cross-Platform Delivery',
        description:
          'Shipping Android, iOS, Web, and native platform integrations from one coherent product architecture.',
      },
      {
        index: '03',
        title: 'Performance & Verification',
        description:
          'Improving web performance and reliability through tests, CI, browser validation, and secure AI-assisted workflows.',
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
        title: '프로덕션 프론트엔드 시스템',
        description:
          'React, React Native 제품에서 UI, 서버 상태, 배포 흐름까지 운영 가능한 구조로 만듭니다.',
      },
      {
        index: '02',
        title: '크로스플랫폼 제품 출시',
        description:
          'Android, iOS, Web, 네이티브 연동을 하나의 일관된 제품 아키텍처로 연결해 출시합니다.',
      },
      {
        index: '03',
        title: '성능과 검증',
        description:
          '테스트, CI, 브라우저 검증과 함께 AI 에이전트를 안정적으로 제어하는 워크플로우로 개발 속도와 품질을 보장합니다.',
      },
    ],
  },
};
