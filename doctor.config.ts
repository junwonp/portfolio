import { defineConfig } from 'react-doctor/api';

export default defineConfig({
  ignore: {
    // Generated, gitignored copies that are not source: the Cloudflare Build
    // Output (rebuilt on every `pnpm build`) and Stryker's sandboxes.
    files: ['.cloudflare/**', '.stryker-tmp/**'],
    overrides: [
      {
        // These render <picture> with pre-generated responsive variants, so
        // next/image cannot replace their <img>.
        files: [
          'src/components/portfolio/project-detail/ProjectLightbox.tsx',
          'src/components/portfolio/project-detail/ImageDescription.tsx',
        ],
        rules: ['react-doctor/nextjs-no-img-element'],
      },
      {
        // False positive: the effect's cleanup aborts the image waits, cancels
        // the pending frame and removes the resize listener. The rule cannot
        // follow the listener because it is attached inside an async helper
        // after fonts and images settle.
        files: ['src/components/portfolio-document/PageSeams.tsx'],
        rules: ['react-doctor/effect-needs-cleanup'],
      },
      {
        // This effect mirrors measured ref geometry into state on resize and
        // active-item changes; it is not state derived from props.
        files: ['src/components/portfolio/navigation/BaseSideNav.tsx'],
        rules: ['react-doctor/no-adjust-state-on-prop-change'],
      },
      {
        // Both effects are intentionally mount-only / stable-ref driven (see
        // the matching biome-ignore notes); listing the ref-held helpers as
        // dependencies would re-run them on every render.
        files: ['src/components/analytics/AnalyticsTracker.tsx'],
        rules: ['react-doctor/exhaustive-deps'],
      },
      {
        // This legacy route is a migration shim: it only ever returns a
        // permanent redirect to the /r/ short-link namespace or a 404, so it
        // never renders a document that a search preview could describe.
        // The pattern is glob-escaped: `[[]x[]]` matches a literal `[x]`
        // directory, and `*` stands in for the `(portfolio)` route group
        // because backslash escaping is normalised away.
        files: ['src/app/*/[[]locale[]]/[[]slug[]]/page.tsx'],
        rules: ['react-doctor/nextjs-missing-metadata'],
      },
      {
        // Pre-existing and intentional: this theme initializer must run
        // synchronously before first paint to apply the stored theme without a
        // flash, so it stays a blocking native script. Converting it to
        // next/script is behaviour-sensitive and belongs in its own change.
        files: ['src/app/_components/RootDocument.tsx'],
        rules: ['react-doctor/nextjs-no-native-script'],
      },
      {
        // The value reaching this sink is sanitized upstream: the only call
        // site maps every achievement through
        // sanitizeProjectHtml(markdownInlineToHtml(detail)) before rendering,
        // and that sanitizer allowlists tags and restricts img src to /images/.
        files: ['src/components/portfolio/project-detail/ProjectAchievements.tsx'],
        rules: ['react-doctor/dangerous-html-sink'],
      },
      {
        // The redirect target comes from safeAdminSessionReturnTo(), which
        // rejects values outside a single leading "/" (including "//") and
        // restricts the pathname to /, /a, or /a/* (covered by
        // session.test.ts), so the redirect cannot leave the origin. `*` stands
        // in for the `(site)` route group (see the escaping note above).
        files: ['src/app/*/a/session/route.ts'],
        rules: ['react-doctor/clickjacking-redirect-risk'],
      },
      {
        // resolveTailoredView() only reads public display filters (role,
        // summary, project ids) to choose which projects are featured and
        // which summary preset renders; it performs no privileged action,
        // authentication, or state mutation.
        files: ['src/lib/portfolio/resume.ts'],
        rules: ['react-doctor/url-prefilled-privileged-action'],
      },
      {
        // Deliberate immutability tradeoff, matching the suppression note on
        // techStack.ts: project rules forbid push/splice mutation and the
        // lists are small, so the spread accumulator is the intended pattern.
        files: ['src/lib/portfolio/techStack.ts'],
        rules: ['react-doctor/no-spread-accumulator-in-reduce'],
      },
    ],
  },
});
