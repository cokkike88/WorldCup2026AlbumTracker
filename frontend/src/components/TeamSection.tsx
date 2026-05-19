import type { Team } from '../data/stickers';
import { getStickersByTeam } from '../data/stickers';
import StickerCard from './StickerCard';

interface TeamSectionProps {
  team: Team;
  collection: Record<string, number>;
  filter: string;
  searchQuery: string;
  onUpdate: (stickerId: string, count: number) => void;
  readOnly?: boolean;
}

export default function TeamSection({
  team,
  collection,
  filter,
  searchQuery,
  onUpdate,
  readOnly = false,
}: TeamSectionProps) {
  const stickers = getStickersByTeam(team.code);
  const q = searchQuery.toLowerCase();

  const filtered = stickers.filter((s) => {
    const count = collection[s.id] || 0;
    if (filter === 'missing' && count > 0) return false;
    if (filter === 'owned' && count === 0) return false;
    if (filter === 'duplicates' && count < 2) return false;
    if (q && !s.name.toLowerCase().includes(q) && !s.number.toLowerCase().includes(q) && !s.id.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) return null;

  const owned = stickers.filter((s) => (collection[s.id] || 0) > 0).length;

  return (
    <div className="team-section">
      <div className="team-header">
        <span className="team-flag">{team.flag}</span>
        <span className="team-name">{team.name}</span>
        <span className="team-group">Group {team.group}</span>
        <span className="team-progress">{owned}/{stickers.length}</span>
      </div>
      <div className="sticker-grid">
        {filtered.map((s) => (
          <StickerCard
            key={s.id}
            sticker={s}
            count={collection[s.id] || 0}
            onIncrement={() => onUpdate(s.id, (collection[s.id] || 0) + 1)}
            onDecrement={() => onUpdate(s.id, Math.max(0, (collection[s.id] || 0) - 1))}
            readOnly={readOnly}
          />
        ))}
      </div>
    </div>
  );
}
