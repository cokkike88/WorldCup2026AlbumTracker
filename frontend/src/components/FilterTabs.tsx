interface FilterTabsProps {
  active: string;
  onChange: (filter: string) => void;
  counts: { all: number; missing: number; owned: number; duplicates: number };
}

export default function FilterTabs({ active, onChange, counts }: FilterTabsProps) {
  const tabs = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'missing', label: 'Missing', count: counts.missing },
    { key: 'owned', label: 'Owned', count: counts.owned },
    { key: 'duplicates', label: 'Duplicates', count: counts.duplicates },
  ];

  return (
    <div className="filter-tabs">
      {tabs.map((t) => (
        <button
          key={t.key}
          className={`filter-tab ${active === t.key ? 'active' : ''}`}
          onClick={() => onChange(t.key)}
        >
          {t.label}
          <span className="filter-count">{t.count}</span>
        </button>
      ))}
    </div>
  );
}
