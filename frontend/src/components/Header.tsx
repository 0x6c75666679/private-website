interface HeaderProps {
  activeSection: string;
}

const NAV_ITEMS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export function Header({ activeSection }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="wrap site-header__inner">
        <a className="brand" href="#top" aria-label="Gaurav Paudel — back to top">
          <span className="brand__dot" aria-hidden="true" />
          <span>Gaurav Paudel</span>
        </a>

        <nav className="site-nav" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={activeSection === item.id ? 'location' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
