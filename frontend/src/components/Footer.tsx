export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <span className="site-footer__brand">
          <span className="brand__dot" aria-hidden="true" />
          Gaurav Paudel
        </span>

        <div className="site-footer__right">
          <span>© {year} Gaurav Paudel. Built with React, Cloudflare Workers &amp; D1.</span>
          <a href="https://github.com/0x6c75666679" target="_blank" rel="noreferrer">
            GitHub <span aria-hidden="true">↗</span>
          </a>
          <a href="mailto:thesogeking098@gmail.com">Email</a>
          <a href="#top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
