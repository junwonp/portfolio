'use client';

import BaseSideNav from '@/components/portfolio/navigation/BaseSideNav';
import { useLocale } from '@/lib/contexts/LocaleContext';
import { useArticleSections } from '@/lib/hooks/useArticleSections';
import { getPageScrollY, scrollPageTo, useScrollSpy } from '@/lib/hooks/useScrollSpy';
import { useScrollTargetLock } from '@/lib/hooks/useScrollTargetLock';

const SECTION_SCROLL_OFFSET = 80;

export default function ProjectToc() {
  const { labels } = useLocale();
  const sections = useArticleSections();

  const sectionIds = sections.map((section) => section.id);
  const spyActiveId = useScrollSpy(() => sectionIds);
  const { lockedId, lockTo } = useScrollTargetLock();

  const scrollToSection = (id: string): void => {
    const el = document.getElementById(id);
    if (!el) return;

    lockTo(id);
    scrollPageTo(el.getBoundingClientRect().top + getPageScrollY() - SECTION_SCROLL_OFFSET);
  };

  if (sections.length === 0) return null;

  return (
    <BaseSideNav
      sections={sections}
      activeId={lockedId ?? spyActiveId}
      onselect={scrollToSection}
      ariaLabel={labels.projectSections}
    />
  );
}
