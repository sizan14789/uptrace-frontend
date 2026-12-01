import Link from "next/link";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="shell">
      <header className="site-header">
        <Link href="/" className="site-brand">
          <span className="brand-mark" aria-hidden="true" />
          Uptrace
        </Link>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        &copy; {new Date().getFullYear()} Sizan Molla. All Rights Reserved.
      </footer>
    </div>
  );
}
