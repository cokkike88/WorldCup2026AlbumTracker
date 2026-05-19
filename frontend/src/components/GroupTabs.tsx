const GROUPS = ['All', 'Special', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

interface GroupTabsProps {
  active: string;
  onChange: (group: string) => void;
}

export default function GroupTabs({ active, onChange }: GroupTabsProps) {
  return (
    <div className="group-tabs">
      {GROUPS.map((g) => (
        <button
          key={g}
          className={`group-tab ${active === g ? 'active' : ''}`}
          onClick={() => onChange(g)}
        >
          {g === 'All' ? 'All' : g === 'Special' ? 'FWC' : `Grp ${g}`}
        </button>
      ))}
    </div>
  );
}
