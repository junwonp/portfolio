'use client';

import ArrowLink from '@/components/ui/ArrowLink';
import Period from '@/components/ui/Period';
import RichText from '@/components/ui/RichText';
import type { ProjectItem } from '@/lib/portfolio/homeTypes';
import type { Labels } from '@/lib/portfolio/labels';
import type { ResolvedProjectSkills } from '@/lib/portfolio/projectSkills';
import { parseMarkdown } from '@/lib/utils/markdown';
import * as styles from './ProjectContent.css';
import ProjectSkillChips from './ProjectSkillChips';

interface Props {
  isLinkWrapped: boolean;
  labels: Labels;
  project: ProjectItem;
  reloadDetailLink: boolean;
  resolvedSkills: ResolvedProjectSkills;
  showDetails: boolean;
  titleBadge?: string;
  titleLevel: 3 | 4;
}

interface DetailLine {
  content: string;
  label: string;
}

function parseDetailLine(line: string): DetailLine {
  const match = line.match(/^\*\*\[(.*?)\]\*\*(.*)$/);
  if (match) {
    return { label: match[1], content: match[2].trim() };
  }
  return { label: '', content: line };
}

export default function ResumeProjectContent({
  isLinkWrapped,
  labels,
  project,
  reloadDetailLink,
  resolvedSkills,
  showDetails,
  titleBadge,
  titleLevel,
}: Props) {
  const TitleTag = titleLevel === 4 ? 'h4' : 'h3';

  return (
    <div className={styles.resumeContent}>
      <div className={styles.resumeHeader}>
        <div className={styles.titleGroupInline}>
          <div className={styles.titleRow}>
            <TitleTag className={styles.resumeTitle}>{project.title}</TitleTag>
          </div>
          <div className={styles.metaRow}>
            {titleBadge && <span className={styles.badge}>{titleBadge}</span>}
            <span className={styles.resumePeriod}>
              <Period dateFrom={project.dateFrom} dateTo={project.dateTo} />
            </span>
          </div>
        </div>

        {project.detailLink && (
          <div className={styles.resumeLinkArea}>
            {isLinkWrapped ? (
              <span className={styles.linkMock}>{labels.viewProjectDetails} →</span>
            ) : (
              <ArrowLink
                href={project.detailLink}
                label={labels.viewProjectDetails}
                reload={reloadDetailLink}
              />
            )}
          </div>
        )}
      </div>

      <div className={styles.resumeBody}>
        <p className={styles.resumeDescription}>
          <span>{project.description}</span>
        </p>

        {showDetails && project.detail.length > 0 && (
          <dl className={styles.detailGrid}>
            {project.detail.map((line: string) => {
              const parsed = parseDetailLine(line);
              return (
                <div className={styles.detailRow} key={line}>
                  {parsed.label && (
                    <dt className={styles.detailLabel}>
                      <span className={styles.labelPill}>{parsed.label}</span>
                    </dt>
                  )}
                  <dd className={styles.detailText}>
                    <RichText parts={parseMarkdown(parsed.content)} />
                  </dd>
                </div>
              );
            })}
          </dl>
        )}

        <ProjectSkillChips
          visibleSkills={resolvedSkills.visibleSkills}
          hiddenSkillCount={resolvedSkills.hiddenSkillCount}
          hiddenSkillsSummary={resolvedSkills.hiddenSkillsSummary}
        />
      </div>
    </div>
  );
}
