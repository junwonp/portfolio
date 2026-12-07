'use client';

import type { WorkExperienceProps } from '@/lib/portfolio/homeTypes';
import { getLabels } from '@/lib/portfolio/labels';
import type { Language } from '@/lib/utils/language';

import CompanyCard from './CompanyCard';
import * as styles from './WorkAccordion.css';

interface Props {
  experiences: WorkExperienceProps[];
  locale: Language;
}

export default function WorkAccordion({ experiences, locale }: Props) {
  const labels = getLabels(locale);

  return (
    <ul className={styles.accordion}>
      {experiences.map((exp) => {
        return <CompanyCard key={exp.companyName} exp={exp} labels={labels} />;
      })}
    </ul>
  );
}
