import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { CollectionData } from '../services/firestore';
import { subscribeToCollection, updateStickerCount } from '../services/firestore';
import {
  teams,
  totalStickerCount,
  getSpecialStickers,
} from '../data/stickers';
import StickerCard from '../components/StickerCard';
import TeamSection from '../components/TeamSection';
import FilterTabs from '../components/FilterTabs';
import GroupTabs from '../components/GroupTabs';
import ProgressBar from '../components/ProgressBar';

export default function CollectionPage() {
  const { user } = useAuth();
  const [collection, setCollection] = useState<CollectionData>({ stickers: {} });
  const [searchParams] = useSearchParams();
  const [activeGroup, setActiveGroup] = useState(searchParams.get('group') || 'A');
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToCollection(user.uid, setCollection);
    return unsub;
  }, [user]);

  const stickers = collection.stickers;

  const counts = useMemo(() => {
    const owned = Object.values(stickers).filter((c) => c > 0).length;
    const duplicates = Object.values(stickers).filter((c) => c >= 2).length;
    return {
      all: totalStickerCount,
      owned,
      missing: totalStickerCount - owned,
      duplicates,
    };
  }, [stickers]);

  const handleUpdate = async (stickerId: string, count: number) => {
    if (!user) return;
    await updateStickerCount(
      user.uid,
      stickerId,
      count,
      user.displayName || user.email || 'Anonymous',
      stickers,
    );
  };

  const groupTeams = useMemo(() => {
    if (activeGroup === 'Special') return [];
    if (activeGroup === 'All') return teams;
    return teams.filter((t) => t.group === activeGroup);
  }, [activeGroup]);

  const specialStickers = getSpecialStickers();

  const filteredSpecial = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return specialStickers.filter((s) => {
      const count = stickers[s.id] || 0;
      if (activeFilter === 'missing' && count > 0) return false;
      if (activeFilter === 'owned' && count === 0) return false;
      if (activeFilter === 'duplicates' && count < 2) return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.number.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [stickers, activeFilter, searchQuery]);

  return (
    <div className="collection-page">
      <div className="collection-topbar">
        <ProgressBar value={counts.owned} max={counts.all} size="sm" />
      </div>

      <div className="search-row">
        <div className="search-input-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search by player name or sticker code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => setSearchQuery('')}>
              &times;
            </button>
          )}
        </div>
      </div>

      <GroupTabs active={activeGroup} onChange={setActiveGroup} />
      <FilterTabs active={activeFilter} onChange={setActiveFilter} counts={counts} />

      <div className="collection-body">
        {(activeGroup === 'Special' || activeGroup === 'All') && (
          <div className="special-section">
            <div className="team-header">
              <span className="team-flag">&#9917;</span>
              <span className="team-name">FIFA World Cup 2026 Special</span>
              <span className="team-progress">
                {specialStickers.filter((s) => (stickers[s.id] || 0) > 0).length}/
                {specialStickers.length}
              </span>
            </div>
            <div className="sticker-grid">
              {filteredSpecial.map((s) => (
                <StickerCard
                  key={s.id}
                  sticker={s}
                  count={stickers[s.id] || 0}
                  onIncrement={() => handleUpdate(s.id, (stickers[s.id] || 0) + 1)}
                  onDecrement={() =>
                    handleUpdate(s.id, Math.max(0, (stickers[s.id] || 0) - 1))
                  }
                />
              ))}
            </div>
          </div>
        )}
        {activeGroup !== 'Special' &&
          groupTeams.map((team) => (
            <TeamSection
              key={team.code}
              team={team}
              collection={stickers}
              filter={activeFilter}
              searchQuery={searchQuery}
              onUpdate={handleUpdate}
            />
          ))}
      </div>
    </div>
  );
}
