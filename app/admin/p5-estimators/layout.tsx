import "./app-screens.css";

/**
 * The estimator setup screens are shared with p5homeco.com and are built from
 * its admin app blocks. This site has no admin shell, so the blocks come from
 * app-screens.css (written by p5-home-co scripts/p5-admin-app-css.mjs) and
 * apply only inside this wrapper.
 */
export default function EstimatorAdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-body p5-admin-app">{children}</div>;
}
