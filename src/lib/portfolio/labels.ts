import type { Language } from '@/lib/utils/language';

export interface Labels {
  authorName: string;
  contentLoadError: string;
  linkCopied: string;
  shareFooter: string;
  sharePage: string;
  privacyPolicy: string;
  description: string;
  errorOccurred: string;
  goBack: string;
  goHome: string;
  goToGithubPage: string;
  goToGithubProfile: string;
  goToLinkedinPage: string;
  goToProductPage: string;
  languageToggleError: string;
  navAriaLabel: string;
  pageNotFound: string;
  printPage: string;
  printButtonLabel: string;
  printHint: string;
  present: string;
  project: string;
  resumeTitle: string;
  sectionArchives: string;
  sectionSelectedProjects: string;
  sectionEducation: string;
  sectionIntro: string;
  sectionAwards: string;
  sectionProjects: string;
  sectionSkills: string;
  sectionWork: string;
  tabEducation: string;
  tabIntro: string;
  tabProjects: string;
  tabSkills: string;
  tabWork: string;
  techStack: string;
  tocProjectDetails: string;
  tocTitle: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
  toggleLanguage: string;
  viewProjectDetails: string;
  visitSite: string;
  whatDidIDo: string;
  // Screen-reader names. Templates use {name} placeholders filled by formatLabel.
  chooseImage: string;
  close: string;
  goToImage: string;
  imageCarousel: string;
  imagePosition: string;
  imageViewer: string;
  moreActions: string;
  nextImage: string;
  pageSections: string;
  photoCount: string;
  previousImage: string;
  projectLinks: string;
  projectNavigation: string;
  projectSections: string;
  quickNavigation: string;
  viewImageFullscreen: string;
}

export const labelsMap: Record<Language, Labels> = {
  ko: {
    authorName: '박준원',
    contentLoadError: '컨텐츠를 불러올 수 없습니다.',
    linkCopied: '링크가 복사되었습니다',
    shareFooter: '이 포트폴리오 공유하기',
    sharePage: '공유',
    privacyPolicy: '개인정보 처리방침',
    description: '설명',
    errorOccurred: '오류가 발생했습니다',
    goBack: '뒤로 가기',
    goHome: '홈으로 돌아가기',
    goToGithubPage: 'GitHub 페이지로 이동',
    goToGithubProfile: 'GitHub 프로필로 이동',
    goToLinkedinPage: 'Linkedin 페이지로 이동',
    goToProductPage: '제품 페이지로 이동',
    languageToggleError: '언어 전환에 실패했습니다.',
    navAriaLabel: '섹션 탐색',
    pageNotFound: '페이지를 찾을 수 없습니다',
    printPage: '인쇄 / PDF',
    printButtonLabel: 'PDF 저장 / 인쇄',
    printHint: '인쇄 → PDF로 저장 · 여백: 기본값 · 배경 그래픽: 켜기',
    present: '현재',
    project: '프로젝트',
    resumeTitle: '포트폴리오',
    sectionArchives: '프로젝트 아카이브',
    sectionSelectedProjects: '대표 프로젝트',
    sectionEducation: '학력',
    sectionIntro: '소개',
    sectionAwards: '수상 및 프로젝트',
    sectionProjects: '프로젝트',
    sectionSkills: '기술 스택',
    sectionWork: '경력',
    tabEducation: '학력',
    tabIntro: '소개',
    tabProjects: '프로젝트',
    tabSkills: '스킬',
    tabWork: '경력',
    techStack: '기술 스택',
    tocProjectDetails: '프로젝트 상세',
    tocTitle: '목차',
    themeAuto: '테마: 자동',
    themeLight: '테마: 라이트 모드',
    themeDark: '테마: 다크 모드',
    toggleLanguage: '영어로 전환하기',
    viewProjectDetails: '프로젝트 자세히 보기',
    visitSite: '서비스 바로가기',
    whatDidIDo: '주요 작업',
    chooseImage: '이미지 선택',
    close: '닫기',
    goToImage: '{index}번째 이미지로 이동',
    imageCarousel: '이미지 슬라이드',
    imagePosition: '{total}장 중 {index}번째 이미지',
    imageViewer: '이미지 뷰어',
    moreActions: '더 보기',
    nextImage: '다음 이미지',
    pageSections: '페이지 섹션',
    photoCount: '사진 {count}장',
    previousImage: '이전 이미지',
    projectLinks: '프로젝트 링크',
    projectNavigation: '프로젝트 탐색',
    projectSections: '프로젝트 섹션',
    quickNavigation: '빠른 탐색',
    viewImageFullscreen: '{alt} 크게 보기',
  },
  en: {
    authorName: 'Junwon',
    contentLoadError: 'Unable to load content.',
    linkCopied: 'Link copied!',
    shareFooter: 'Share this portfolio',
    sharePage: 'Share',
    privacyPolicy: 'Privacy Policy',
    description: 'Description',
    errorOccurred: 'An error occurred',
    goBack: 'Go back',
    goHome: 'Go home',
    goToGithubPage: 'Go to Github page',
    goToGithubProfile: 'Go to Github profile',
    goToLinkedinPage: 'Go to Linkedin page',
    goToProductPage: 'Go to product page',
    languageToggleError: 'Failed to switch language.',
    navAriaLabel: 'Section navigation',
    pageNotFound: 'Page not found',
    printPage: 'Print / PDF',
    printButtonLabel: 'Save PDF / Print',
    printHint: 'Print → Save as PDF · Margins: Default · Background graphics: on',
    present: 'Present',
    project: 'Project',
    resumeTitle: 'Portfolio',
    sectionArchives: 'Archives',
    sectionSelectedProjects: 'Selected Projects',
    sectionEducation: 'Education',
    sectionIntro: 'Introduction',
    sectionAwards: 'Awards & Projects',
    sectionProjects: 'Projects',
    sectionSkills: 'Skills Set',
    sectionWork: 'Work Experience',
    tabEducation: 'Education',
    tabIntro: 'Intro',
    tabProjects: 'Projects',
    tabSkills: 'Skills',
    tabWork: 'Work',
    techStack: 'Tech Stack',
    tocProjectDetails: 'Project Details',
    tocTitle: 'Table of Contents',
    themeAuto: 'Theme: auto',
    themeLight: 'Theme: light mode',
    themeDark: 'Theme: dark mode',
    toggleLanguage: 'Switch to Korean',
    viewProjectDetails: 'View project details',
    visitSite: 'Visit Site',
    whatDidIDo: 'What did I Do',
    chooseImage: 'Choose image',
    close: 'Close',
    goToImage: 'Go to image {index}',
    imageCarousel: 'Image carousel',
    imagePosition: 'Image {index} of {total}',
    imageViewer: 'Image viewer',
    moreActions: 'More actions',
    nextImage: 'Next image',
    pageSections: 'Page sections',
    photoCount: '{count} photos',
    previousImage: 'Previous image',
    projectLinks: 'Project links',
    projectNavigation: 'Project navigation',
    projectSections: 'Project sections',
    quickNavigation: 'Quick navigation header',
    viewImageFullscreen: 'View {alt} fullscreen',
  },
};

export const formatLabel = (
  template: string,
  values: Readonly<Record<string, string | number>>,
): string => template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

export const getLabels = (lang: Language): Labels => {
  return labelsMap[lang];
};
