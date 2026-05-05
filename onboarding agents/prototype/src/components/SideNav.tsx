export function SideNav() {
  return (
    <nav className="w-[60px] shrink-0 border-r border-border-default bg-surface flex flex-col items-center py-2 gap-2" aria-label="Side navigation">
      {/* Logo */}
      <div className="w-11 h-[50px] flex items-center justify-center bg-blue-weak rounded">
        <svg width="18" height="24" viewBox="0 0 18 24" fill="none" aria-label="Delhivery logo">
          <path d="M9 0C4.03 0 0 4.03 0 9c0 6.75 9 15 9 15s9-8.25 9-15c0-4.97-4.03-9-9-9z" fill="#ed1b36"/>
        </svg>
      </div>
      {/* Nav items */}
      {['home', 'inbox', 'archive', 'clock'].map((icon, i) => (
        <button
          key={icon}
          className={`w-11 h-11 flex items-center justify-center rounded-lg transition-colors ${
            i === 1 ? 'bg-blue-weak' : 'hover:bg-surface-stronger'
          }`}
          aria-label={icon}
        >
          <div className="w-5 h-5 rounded bg-text-disabled/20" />
        </button>
      ))}
    </nav>
  )
}
