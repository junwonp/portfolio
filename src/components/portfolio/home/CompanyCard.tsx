'use client';

import Link from 'next/link';

import Badge from '@/components/ui/Badge';
import OutboundLink from '@/components/ui/OutboundLink';
import Period from '@/components/ui/Period';
import RichText from '@/components/ui/RichText';
import { cardSurface } from '@/components/ui/surface.css';
import type { ProjectItem, WorkExperienceProps } from '@/lib/portfolio/homeTypes';
import type { Labels } from '@/lib/portfolio/labels';
import { parseMarkdown } from '@/lib/utils/markdown';

import * as styles from './CompanyCard.css';

interface Props {
  exp: WorkExperienceProps;
  labels: Labels;
}

// Careers carry role and outcomes only; project descriptions live on the
// featured cards and detail pages, so each project here is a single row.
function ProjectLinkRow({ project }: { project: ProjectItem }) {
  const period = (
    <span className={styles.projectPeriod}>
      <Period dateFrom={project.dateFrom} dateTo={project.dateTo} />
    </span>
  );

  if (!project.detailLink) {
    return (
      <li className={styles.projectRow}>
        <span className={styles.projectTitle}>{project.title}</span>
        {period}
      </li>
    );
  }

  return (
    <li className={styles.projectRow}>
      <Link className={`${styles.projectTitle} ${styles.projectLink}`} href={project.detailLink}>
        {project.title} →
      </Link>
      {period}
    </li>
  );
}

export default function CompanyCard({ exp, labels }: Props) {
  return (
    <li className={styles.companyWrapper}>
      <div className={`${styles.companyCard} ${cardSurface}`}>
        <div className={styles.companyHeader}>
          <div className={styles.companyTop}>
            <div className={styles.companyLeft}>
              <h3 className={styles.companyName}>{exp.companyName}</h3>
              <span className={styles.badges}>
                {exp.titleBadge && <Badge text={exp.titleBadge} color="primary" />}
                {!exp.dateTo && <Badge text={labels.present} color="green" />}
              </span>
            </div>
            <span className={`${styles.companyRight} ${styles.pcOnly}`}>
              <Period dateFrom={exp.dateFrom} dateTo={exp.dateTo} />
            </span>
          </div>

          <div className={styles.roleLine}>
            <span className={styles.role}>{exp.role}</span>
            <span className={styles.roleSeparator}>·</span>
            <span className={styles.periodCompact}>
              <Period dateFrom={exp.dateFrom} dateTo={exp.dateTo} />
            </span>
          </div>
        </div>

        {exp.highlights && exp.highlights.length > 0 && (
          <ul className={styles.highlights}>
            {exp.highlights.map((item) => (
              <li key={item}>
                <span className={styles.bullet} />
                <span className={styles.highlightText}>
                  <RichText parts={parseMarkdown(item)} />
                </span>
              </li>
            ))}
          </ul>
        )}

        {exp.additional && (
          <OutboundLink href={exp.additional.link} className={styles.additionalLink}>
            {exp.additional.label} →
          </OutboundLink>
        )}

        {exp.project.length > 0 && (
          <ul className={styles.projectLinks} aria-label={labels.sectionProjects}>
            {exp.project.map((project) => (
              <ProjectLinkRow key={`${project.id}:${project.title}`} project={project} />
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
