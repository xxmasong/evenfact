export const NotConfiguredNotice = ({ configured, children }: { configured: boolean; children: React.ReactNode }) =>
  configured ? <>{children}</> : null;
