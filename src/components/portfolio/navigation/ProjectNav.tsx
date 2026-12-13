'use client';

import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';

import Github from '@/components/ui/icon/Github';
import Globe from '@/components/ui/icon/Globe';
import OutboundLink from '@/components/ui/OutboundLink';
import { circleButton, pillButton } from '@/components/ui/surface.css';
import { useLocale } from '@/lib/contexts/LocaleContext';
import { getGithubHref } from '@/lib/utils/github';

import * as styles from './BottomNav.css';
import { getTabScrollOffset } from './tabScrollOffset';
import { type NavTab, useNavPill } from './useNavPill';

interface Props {
  githubLink?: string | null;
  productLink?: string | null;
  tabs: NavTab[];
}

export default function ProjectNav({ githubLink, productLink, tabs }: Props) {
  const {
    tabBarRef,
    activeId,
    scrollToTarget,
    pillLeft,
    pillWidth,
    isDragging,
    dragOffset,
    dragHoveredId,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useNavPill({ isProject: true, tabs });

  // The tab bar scrolls sideways on narrow screens; follow the active section so its tab never sits off-screen.
  useEffect(() => {
    const bar = tabBarRef.current;
    if (!bar || isDragging || !activeId) return;
    const index = tabs.findIndex((tab) => tab.id === activeId);
    const tab = bar.querySelectorAll<HTMLElement>('button')[index];
    if (!tab) return;
    const left = getTabScrollOffset(bar, tab);
    if (left === null) return;
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bar.scrollTo({ left, behavior: isReducedMotion ? 'auto' : 'smooth' });
  }, [activeId, isDragging, tabs, tabBarRef]);

  const { labels } = useLocale();
  const resolvedGithubHref = getGithubHref(githubLink);

  return (
    <div className={styles.projectNav}>
      <div className={`${styles.islandSlot} ${styles.left}`}>
        <button
          className={`${styles.island} ${styles.circle} ${circleButton} ${styles.backBtn} glass-effect`}
          type="button"
          aria-label={labels.goBack}
          onClick={() => {
            if (typeof window !== 'undefined') history.back();
          }}
        >
          <ArrowLeft size={20} strokeWidth={2.5} />
        </button>
      </div>

      <div className={`${styles.islandSlot} ${styles.center}`}>
        {tabs.length > 0 && (
          <nav
            ref={tabBarRef}
            className={`${styles.tabBar} ${styles.island} glass-effect`}
            aria-label={labels.projectNavigation}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <div
              className={`${styles.activeBg} ${isDragging ? styles.dragging : ''}`}
              aria-hidden="true"
              style={{
                transform: `translateX(${pillLeft + (isDragging ? dragOffset : 0)}px)`,
                width: `${pillWidth}px`,
              }}
            />

            {tabs.map((section) => (
              <button
                key={section.id}
                className={`${styles.tab} ${pillButton} ${
                  (isDragging ? dragHoveredId === section.id : activeId === section.id)
                    ? styles.active
                    : ''
                }`}
                type="button"
                onClick={() => {
                  if (!isDragging) scrollToTarget(section.id);
                }}
                aria-current={activeId === section.id ? 'location' : undefined}
              >
                {section.label}
              </button>
            ))}
          </nav>
        )}
      </div>

      <div className={`${styles.islandSlot} ${styles.right}`}>
        {(resolvedGithubHref || productLink) && (
          <div className={`${styles.island} ${styles.linksPill} glass-effect`}>
            {resolvedGithubHref && (
              <OutboundLink
                href={resolvedGithubHref}
                ariaLabel="GitHub"
                className={styles.linkItem}
              >
                <Github width={20} height={20} />
              </OutboundLink>
            )}
            {productLink && (
              <OutboundLink
                href={productLink}
                ariaLabel={labels.visitSite}
                className={styles.linkItem}
              >
                <Globe width={20} height={20} />
              </OutboundLink>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
