// @vitest-environment jsdom
// @module-tag dom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import CompanyCard from '@/components/portfolio/home/CompanyCard';
import type { WorkExperienceProps } from '@/lib/portfolio/homeTypes';
import { labelsMap } from '@/lib/portfolio/labels';

import * as styles from './CompanyCard.css';

const experience: WorkExperienceProps = {
  id: 'career-a',
  companyName: '회사 에이',
  role: 'Frontend Engineer',
  dateFrom: '2019-01',
  dateTo: '2022-02',
  titleBadge: '정규직',
  highlights: ['**Led** the migration'],
  additional: { label: '회사 소개', link: 'https://example.com/about' },
  project: [
    {
      id: 'project-a',
      title: '프로젝트 에이',
      dateFrom: '2019-03',
      dateTo: '2020-01',
      description: '프로젝트 에이 설명',
      detail: [],
      detailLink: '/projects/project-a',
      skills: ['React'],
    },
    {
      id: 'project-b',
      title: '프로젝트 비',
      dateFrom: '2021-05',
      description: '프로젝트 비 설명',
      detail: ['프로젝트 비 상세'],
    },
  ],
};

afterEach(() => {
  cleanup();
});

describe('CompanyCard', () => {
  it('renders the company header with role, period, badge, highlights, and additional link', () => {
    render(<CompanyCard exp={experience} labels={labelsMap.ko} />);

    expect(screen.getByRole('heading', { level: 3, name: /회사 에이/ })).toBeInTheDocument();
    expect(screen.getByText('정규직')).toBeInTheDocument();
    expect(screen.getAllByText('2022. 02').length).toBe(2);
    expect(screen.getByText('Frontend Engineer')).toBeInTheDocument();
    expect(screen.getByText('Led').tagName).toBe('STRONG');
    expect(screen.getByRole('link', { name: /회사 소개/ })).toHaveAttribute(
      'href',
      'https://example.com/about',
    );
  });

  it('has no expand control because the whole card is always visible', () => {
    render(<CompanyCard exp={experience} labels={labelsMap.ko} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByText('상세보기')).not.toBeInTheDocument();
  });

  it('lists each project as a title and period row, linking to its detail page when it has one', () => {
    render(<CompanyCard exp={experience} labels={labelsMap.ko} />);

    const rows = within(
      screen.getByRole('list', { name: labelsMap.ko.sectionProjects }),
    ).getAllByRole('listitem');
    expect(rows).toHaveLength(2);

    const linked = within(rows[0]).getByRole('link', { name: /프로젝트 에이/ });
    expect(linked).toHaveAttribute('href', '/projects/project-a');
    expect(within(rows[0]).getByText('2019. 03')).toBeInTheDocument();

    expect(within(rows[1]).queryByRole('link')).not.toBeInTheDocument();
    expect(within(rows[1]).getByText('프로젝트 비')).toBeInTheDocument();
  });

  it('leaves project descriptions, details, and skills to the featured cards and detail pages', () => {
    render(<CompanyCard exp={experience} labels={labelsMap.ko} />);

    expect(screen.queryByText('프로젝트 에이 설명')).not.toBeInTheDocument();
    expect(screen.queryByText('프로젝트 비 상세')).not.toBeInTheDocument();
    expect(screen.queryByText('React')).not.toBeInTheDocument();
  });

  it('renders the present badge instead of a title badge for an ongoing role', () => {
    const { container } = render(
      <CompanyCard
        exp={{
          ...experience,
          additional: undefined,
          dateTo: undefined,
          highlights: undefined,
          titleBadge: undefined,
        }}
        labels={labelsMap.ko}
      />,
    );

    expect(screen.getByText(labelsMap.ko.present)).toBeInTheDocument();
    expect(screen.queryByText('정규직')).not.toBeInTheDocument();
    expect(container.querySelector(`.${styles.highlights}`)).toBeNull();
    expect(screen.queryByRole('link', { name: /회사 소개/ })).not.toBeInTheDocument();
  });

  it('omits the highlight and project lists when they are empty', () => {
    const { container } = render(
      <CompanyCard exp={{ ...experience, highlights: [], project: [] }} labels={labelsMap.ko} />,
    );

    expect(container.querySelector(`.${styles.highlights}`)).toBeNull();
    expect(container.querySelector(`.${styles.projectLinks}`)).toBeNull();
  });
});
