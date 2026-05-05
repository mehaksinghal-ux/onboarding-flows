export function Header() {
  return (
    <header className="h-[65px] shrink-0 flex items-center justify-between border-b border-surface-section bg-surface px-4">
      <div className="w-[103px] h-[57px] flex items-center px-6" />
      {/* Search */}
      <div className="w-[464px]">
        <div className="flex items-center gap-2 bg-surface-section rounded-full px-4 py-2">
          <svg className="w-5 h-5 text-text-placeholder" fill="none" viewBox="0 0 20 20" stroke="currentColor" strokeWidth={1.5}>
            <circle cx="8.5" cy="8.5" r="6" /><path d="M13 13l4 4" />
          </svg>
          <span className="text-sm text-text-placeholder">Search</span>
        </div>
      </div>
      {/* Avatar */}
      <div className="flex items-center gap-3 p-3">
        <div className="w-9 h-9 rounded-full bg-[#f0f4ff] flex items-center justify-center text-sm text-text-secondary">
          MS
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-text-primary">Mehak Singhal</span>
          <span className="text-xs text-text-placeholder">mehak.singhal@delhivery.com</span>
        </div>
      </div>
    </header>
  )
}
