'use client';

import type { ProjectItem } from '@/lib/portfolio/homeTypes';
import type { Labels } from '@/lib/portfolio/labels';
import { resolveProjectSkills } from '@/lib/portfolio/projectSkills';

import ResumeProjectContent from './ResumeProjectContent';
import SpotlightProjectContent from './SpotlightProjectContent';

export interface ProjectContentProps {
  isLinkWrapped?: boolean;
  labels: Labels;
  project: ProjectItem;
  reloadDetailLink?: boolean;
  showDetails?: boolean;
  skillLimit?: number;
  titleBadge?: string;
  titleLevel?: 3 | 4;
  variant: 'spotlight' | 'resume';
}

export default function ProjectContent({
  project,
  titleBadge,
  variant,
  skillLimit,
  showDetails = false,
  isLinkWrapped = false,
  reloadDetailLink = false,
  titleLevel = 3,
  labels,
}: ProjectContentProps) {
  const resolvedSkills = resolveProjectSkills(project, skillLimit);

  if (variant === 'spotlight') {
    return (
      <SpotlightProjectContent
        project={project}
        titleBadge={titleBadge}
        labels={labels}
        resolvedSkills={resolvedSkills}
      />
    );
  }

  return (
    <ResumeProjectContent
      project={project}
      titleBadge={titleBadge}
      labels={labels}
      resolvedSkills={resolvedSkills}
      showDetails={showDetails}
      isLinkWrapped={isLinkWrapped}
      reloadDetailLink={reloadDetailLink}
      titleLevel={titleLevel}
    />
  );
}
