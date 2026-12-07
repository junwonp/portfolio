import { globalStyle, style } from '@vanilla-extract/css';

export const companyWrapper = style({
  display: 'flex',
  flexDirection: 'column',
  lineHeight: 'inherit',
  padding: 0,
  position: 'static',

  selectors: {
    '&::before': {
      display: 'none',
    },
  },
});

export const companyCard = style({
  background: 'var(--color-basic-bg)',
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  overflow: 'hidden',
  padding: '1.5rem',
  position: 'relative',
  border: '0.5px solid color-mix(in srgb, var(--color-bg-divider) 40%, transparent)',

  selectors: {
    'html.dark &': {
      boxShadow: 'var(--shadow-card)',
      border: '0.5px solid rgba(255, 255, 255, 0.05)',
    },
  },

  '@media': {
    '(max-width: 576px)': {
      padding: '1.25rem',
    },
  },
});

export const companyHeader = style({
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-xs)',
  width: '100%',
});

export const companyTop = style({
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'space-between',
  gap: 'var(--space-sm)',
  width: '100%',
});

export const companyLeft = style({
  alignItems: 'center',
  display: 'flex',
  gap: '0.75rem',
  flexWrap: 'wrap',
  minWidth: 0,
});

export const companyName = style({
  color: 'var(--color-bold)',
  fontSize: 'var(--font-h3)',
  fontWeight: 700,
  margin: 0,
  overflowWrap: 'anywhere',
});

export const badges = style({
  display: 'flex',
  gap: 'var(--space-xs)',
});

export const companyRight = style({
  color: 'var(--color-sub)',
  fontSize: '0.9375rem',
});

export const roleLine = style({
  alignItems: 'center',
  color: 'var(--color-sub)',
  display: 'flex',
  fontSize: '1rem',
  gap: 'var(--space-xs)',
  minWidth: 0,
  overflowWrap: 'anywhere',

  '@media': {
    '(max-width: 576px)': {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '0.15rem',
    },
  },
});

export const roleSeparator = style({
  opacity: 0.5,

  '@media': {
    '(max-width: 576px)': {
      display: 'none',
    },
  },
});

export const highlights = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  listStyle: 'none',
  margin: 0,
  marginTop: 'var(--space-xs)',
  padding: 0,
});

globalStyle(`${highlights} li`, {
  alignItems: 'flex-start',
  display: 'flex',
  gap: '0.75rem',
  padding: 0,
});

globalStyle(`${highlights} li:before`, {
  display: 'none !important',
});

export const bullet = style({
  width: '5px',
  height: '5px',
  borderRadius: 'var(--radius-circle)',
  backgroundColor: 'var(--color-primary)',
  marginTop: '0.65rem',
  flexShrink: 0,
});

export const highlightText = style({
  color: 'var(--color-main)',
  fontSize: '0.9375rem',
  lineHeight: 1.5,
  minWidth: 0,
  overflowWrap: 'anywhere',
});

export const projectLinks = style({
  borderTop: '0.5px solid var(--color-bg-divider)',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem',
  listStyle: 'none',
  margin: '1rem 0 0',
  padding: '0.75rem 0 0',
});

export const projectRow = style({
  alignItems: 'baseline',
  display: 'flex',
  gap: 'var(--space-sm)',
  justifyContent: 'space-between',
  padding: 0,

  selectors: {
    '&::before': {
      display: 'none',
    },
  },

  '@media': {
    '(max-width: 576px)': {
      flexDirection: 'column',
      gap: 0,
    },
  },
});

export const projectTitle = style({
  color: 'var(--color-bold)',
  fontSize: '0.9375rem',
  fontWeight: 600,
  minWidth: 0,
  overflowWrap: 'anywhere',
});

export const projectLink = style({
  // 24px keeps the row a comfortable touch target without padding the list.
  alignItems: 'center',
  display: 'inline-flex',
  minHeight: '24px',
  textDecoration: 'none',

  selectors: {
    '&:hover, &:focus-visible': {
      color: 'var(--color-primary)',
    },
  },
});

export const projectPeriod = style({
  color: 'var(--color-sub)',
  flexShrink: 0,
  fontSize: '0.8125rem',
});

export const additionalLink = style({
  alignSelf: 'flex-start',
  color: 'var(--color-primary)',
  fontSize: '0.875rem',
  fontWeight: 600,
  marginTop: '0.75rem',
  textDecoration: 'none',
  position: 'relative',
  zIndex: 1,

  ':hover': {
    textDecoration: 'underline',
  },
});

export const pcOnly = style({
  display: 'block',

  '@media': {
    '(max-width: 576px)': {
      display: 'none',
    },
  },
});

export const role = style({
  '@media': {
    '(max-width: 576px)': {
      fontSize: '0.9375rem',
    },
  },
});

export const periodCompact = style({
  '@media': {
    '(max-width: 576px)': {
      fontSize: '0.8125rem',
    },
  },
});
