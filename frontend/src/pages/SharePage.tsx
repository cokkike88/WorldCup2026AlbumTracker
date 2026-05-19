import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSharedCollection } from '../services/api';
import {
  allStickers,
  teams,
  totalStickerCount,
  getSpecialStickers,
} from '../data/stickers';
import StickerCard from '../components/StickerCard';
import ProgressBar from '../components/ProgressBar';
import GroupTabs from '../components/GroupTabs';
import { useAuth } from '../context/AuthContext';

export default function SharePage() {
  const { code } = useParams<{ code: string }>();
  const { user } = useAuth();
  const [stickers, setStickers] = useState<Record<string, number>>({});
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeGroup, setActiveGroup] = useState('A');

  useEffect(() => {
    if (!code) return;
    setLoading(true);
    getSharedCollection(code)
      .then((data) => {
        setStickers(data.stickers);
        setDisplayName(data.displayName);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [code]);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading shared collection...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-page">
        <h2>Oops!</h2>
        <p>{error}</p>
        <Link to="/" className="btn btn-primary">Go Home</Link>
      </div>
    );
  }

  const ownedCount = Object.values(stickers).filter((c) => c > 0).length;
  const duplicateCount = Object.values(stickers).reduce(
    (sum, c) => sum + Math.max(0, c - 1),
    0,
  );

  const groupTeams = activeGroup === 'Special'
    ? []
    : teams.filter((t) => t.group === activeGroup);
  const specialStickers = getSpecialStickers();

  return (
    <div className="share-page">
      <div className="share-header">
        <h1>{displayName}'s Collection</h1>
        <div className="stats-row">
          <div className="stat-card stat-total">
            <div className="stat-value">{ownedCount}</div>
            <div className="stat-label">Owned</div>
          </div>
          <div className="stat-card stat-missing">
            <div className="stat-value">{totalStickerCount - ownedCount}</div>
            <div className="stat-label">Missing</div>
          </div>
          <div className="stat-card stat-duplicates">
            <div className="stat-value">{duplicateCount}</div>
            <div className="stat-label">Duplicates</div>
          </div>
          <div className="stat-card stat-pct">
            <div className="stat-value">
              {Math.round((ownedCount / totalStickerCount) * 100)}%
            </div>
            <div className="stat-label">Complete</div>
          </div>
        </div>
        <ProgressBar value={ownedCount} max={totalStickerCount} size="lg" />
        {user && code && (
          <Link to={`/compare?code=${code}`} className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Compare with My Collection
          </Link>
        )}
        {!user && (
          <Link to="/login" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Sign in to Compare
          </Link>
        )}
      </div>

      <GroupTabs active={activeGroup} onChange={setActiveGroup} />

      <div className="collection-body">
        {activeGroup === 'Special' ? (
          <div className="special-section">
            <div className="team-header">
              <span className="team-flag">&#9917;</span>
              <span className="team-name">FIFA World Cup 2026 Special</span>
            </div>
            <div className="sticker-grid">
              {specialStickers.map((s) => (
                <StickerCard
                  key={s.id}
                  sticker={s}
                  count={stickers[s.id] || 0}
                  onIncrement={() => {}}
                  onDecrement={() => {}}
                  readOnly
                />
              ))}
            </div>
          </div>
        ) : (
          groupTeams.map((team) => {
            const teamStickers = allStickers.filter(
              (s) => s.teamCode === team.code,
            );
            return (
              <div key={team.code} className="team-section">
                <div className="team-header">
                  <span className="team-flag">{team.flag}</span>
                  <span className="team-name">{team.name}</span>
                  <span className="team-group">Group {team.group}</span>
                </div>
                <div className="sticker-grid">
                  {teamStickers.map((s) => (
                    <StickerCard
                      key={s.id}
                      sticker={s}
                      count={stickers[s.id] || 0}
                      onIncrement={() => {}}
                      onDecrement={() => {}}
                      readOnly
                    />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
