export type EmailLinkProps = {
  email: string;
  className: string;
  /** Link text; defaults to the address. */
  label?: string;
};

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * A `mailto:` link that survives Cloudflare's "Email Address Obfuscation",
 * which otherwise rewrites it to `/cdn-cgi/l/email-protection` — a URL that
 * returns 404 to search engines — and injects a render-blocking script.
 * The `email_off` comments are Cloudflare's documented opt-out; JSX cannot emit
 * HTML comments, hence the inner HTML. Server components only.
 */
export function EmailLink({ email, className, label }: EmailLinkProps) {
  const address = escapeHtml(email);
  const text = escapeHtml(label ?? email);
  // An address stays left-to-right inside Arabic pages; a translated label does not.
  const dir = label ? '' : ' dir="ltr"';

  return (
    <span
      className="contents"
      dangerouslySetInnerHTML={{
        __html: `<!--email_off--><a href="mailto:${address}"${dir} class="${escapeHtml(className)}">${text}</a><!--/email_off-->`,
      }}
    />
  );
}

/** An address shown as plain text (not a link), with the same opt-out. */
export function EmailText({ email }: { email: string }) {
  return <span dangerouslySetInnerHTML={{ __html: `<!--email_off-->${escapeHtml(email)}<!--/email_off-->` }} />;
}
