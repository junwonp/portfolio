import * as styles from './MobileStickyHeader.css';
import MobileStickyHeaderActions from './MobileStickyHeaderActions';

interface Props {
  ariaLabel: string;
  githubLink?: string;
  linkedinLink?: string;
  name: string;
}

export default function MobileStickyHeader({ ariaLabel, githubLink, linkedinLink, name }: Props) {
  return (
    <header className={styles.stickyHeader} aria-label={ariaLabel}>
      <MobileStickyHeaderActions githubLink={githubLink} linkedinLink={linkedinLink} name={name} />
    </header>
  );
}
