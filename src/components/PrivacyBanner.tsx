/** Persistent UI feature, not just a README line — see CLAUDE.md intro. */
export function PrivacyBanner() {
  return (
    <div className="privacy-banner">
      <span aria-hidden="true">🔒</span>
      Nothing leaves this device — audio, model, and transcript stay in your browser.
    </div>
  );
}
