import Link from 'next/link';

import MetricCard from '@/components/ui/MetricCard';
import type { HeroProof, PillarItem } from '@/lib/portfolio/homeTypes';

import * as styles from './Title.css';

interface Props {
  name: string;
  pillars?: PillarItem[];
  proof?: HeroProof | null;
  role: string;
  tagline: string;
}

export default function Title({ name, pillars, proof, role, tagline }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.titleContainer}>
        <h1 className={styles.title}>{name}</h1>
      </div>
      {role && <h2 className={styles.role}>{role}</h2>}
      <p className={styles.tagline}>{tagline}</p>

      {proof && (
        <div className={styles.proof}>
          <Link className={styles.proofSource} href={proof.href}>
            {proof.label} →
          </Link>
          <dl className={styles.proofMetrics}>
            {proof.metrics.map((metric) => (
              <MetricCard key={metric.label} value={metric.value} label={metric.label} />
            ))}
          </dl>
        </div>
      )}

      {pillars && pillars.length > 0 && (
        <ul className={styles.pillars}>
          {pillars.map((pillar) => (
            <li className={styles.pillar} key={pillar.index}>
              <span className={styles.pillarIndex}>{pillar.index}</span>
              <div className={styles.pillarContent}>
                <span className={styles.pillarTitle}>{pillar.title}</span>
                <span className={styles.pillarDesc}>{pillar.description}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
