export function SiteFooter() {
  return (
    <footer className="mt-auto px-5 pb-5 pt-4 text-center text-[11px] text-ink-muted sm:px-8">
      Validates MCA format locally in your browser · Verify live status on{' '}
      <a
        href="https://www.mca.gov.in"
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-edge-strong underline-offset-2 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        mca.gov.in
      </a>
    </footer>
  );
}
