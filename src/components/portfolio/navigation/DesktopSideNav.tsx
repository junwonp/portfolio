'use client';

import { useLocale } from '@/lib/contexts/LocaleContext';
import { getPageScrollY, scrollPageTo, useScrollSpy } from '@/lib/hooks/useScrollSpy';
import { useScrollTargetLock } from '@/lib/hooks/useScrollTargetLock';

import BaseSideNav from './BaseSideNav';

interface NavSection {
  id: string;
  label: string;
}

interface Props {
  sections: NavSection[];
}

export default function DesktopSideNav({ sections }: Props) {
  const { labels } = useLocale();
  const sectionIds = sections.map((s) => s.id);

  const spyActiveId = useScrollSpy(() => sectionIds);
  const { lockedId, lockTo } = useScrollTargetLock();

  const scrollTo = (id: string): void => {
    const el = document.getElementById(id);
    if (!el) return;

    lockTo(id);
    scrollPageTo(el.getBoundingClientRect().top + getPageScrollY());
  };

  return (
    <BaseSideNav
      sections={sections}
      activeId={lockedId ?? spyActiveId}
      onselect={scrollTo}
      ariaLabel={labels.pageSections}
    />
  );
}
