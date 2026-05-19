import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { CollectionData } from '../services/firestore';
import { subscribeToCollection } from '../services/firestore';
import { generateShareLink } from '../services/api';
import { allStickers, teams, totalStickerCount, getSpecialStickers } from '../data/stickers';
import ProgressBar from '../components/ProgressBar';

export default function DashboardPage() {
  const { user, getToken } = useAuth();
  const [collection, setCollection] = useState<CollectionData>({ stickers: {} });
  const [shareCode, setShareCode] = useState<string | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToCollection(user.uid, setCollection);
    return unsub;
  }, [user]);

  const stickers = collection.stickers;
  const ownedCount = Object.values(stickers).filter((c) => c > 0).length;
  const missingCount = totalStickerCount - ownedCount;
  const duplicateCount = Object.values(stickers).reduce(
    (sum, c) => sum + Math.max(0, c - 1),
    0,
  );

  const groups = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

  const getGroupStats = (group: string) => {
    const groupStickers = allStickers.filter((s) => s.group === group);
    const owned = groupStickers.filter((s) => (stickers[s.id] || 0) > 0).length;
    return { owned, total: groupStickers.length };
  };

  const specialStickers = getSpecialStickers();
  const specialOwned = specialStickers.filter((s) => (stickers[s.id] || 0) > 0).length;

  const handleShare = async () => {
    setShareLoading(true);
    try {
      const token = await getToken();
      if (!token) return;
      const { code } = await generateShareLink(token);
      setShareCode(code);
    } catch (err) {
      console.error('Share failed:', err);
    } finally {
      setShareLoading(false);
    }
  };

  const handleCopy = () => {
    const url = `${window.location.origin}/share/${shareCode}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>My Collection</h1>
        <p className="welcome-msg">
          Welcome back, <strong>{user?.displayName || user?.email}</strong>
        </p>
      </div>

      <div className="stats-row">
        <div className="stat-card stat-total">
          <div className="stat-value">{ownedCount}</div>
          <div className="stat-label">Owned</div>
        </div>
        <div className="stat-card stat-missing">
          <div className="stat-value">{missingCount}</div>
          <div className="stat-label">Missing</div>
        </div>
        <div className="stat-card stat-duplicates">
          <div className="stat-value">{duplicateCount}</div>
          <div className="stat-label">Duplicates</div>
        </div>
        <div className="stat-card stat-pct">
          <div className="stat-value">
            {totalStickerCount > 0
              ? Math.round((ownedCount / totalStickerCount) * 100)
              : 0}%
          </div>
          <div className="stat-label">Complete</div>
        </div>
      </div>

      <div className="dashboard-progress-section">
        <h2>Overall Progress</h2>
        <ProgressBar value={ownedCount} max={totalStickerCount} size="lg" />
      </div>

      <div className="dashboard-groups">
        <h2>Progress by Group</h2>
        <div className="group-progress-grid">
          <div className="group-progress-item">
            <ProgressBar
              value={specialOwned}
              max={specialStickers.length}
              label="FWC Special"
              size="sm"
            />
          </div>
          {groups.map((g) => {
            const stats = getGroupStats(g);
            return (
              <div key={g} className="group-progress-item">
                <ProgressBar
                  value={stats.owned}
                  max={stats.total}
                  label={`Group ${g}`}
                  size="sm"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/collection" className="btn btn-primary btn-lg">
          View Collection
        </Link>
        <button
          onClick={handleShare}
          className="btn btn-secondary btn-lg"
          disabled={shareLoading}
        >
          {shareLoading ? 'Generating...' : 'Share My Collection'}
        </button>
        <Link to="/compare" className="btn btn-outline btn-lg">
          Compare & Trade
        </Link>
      </div>

      {shareCode && (
        <div className="share-result">
          <p>Your share link:</p>
          <div className="share-link-box">
            <code>{window.location.origin}/share/{shareCode}</code>
            <button onClick={handleCopy} className="btn btn-sm btn-gold">
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
      )}

      <div className="dashboard-teams-overview">
        <h2>Teams Overview</h2>
        <div className="teams-grid-overview">
          {teams.map((team) => {
            const teamStickers = allStickers.filter(
              (s) => s.teamCode === team.code,
            );
            const teamOwned = teamStickers.filter(
              (s) => (stickers[s.id] || 0) > 0,
            ).length;
            const pct =
              teamStickers.length > 0
                ? Math.round((teamOwned / teamStickers.length) * 100)
                : 0;
            return (
              <Link
                to={`/collection?group=${team.group}`}
                key={team.code}
                className={`team-overview-card ${pct === 100 ? 'complete' : ''}`}
              >
                <span className="team-flag-sm">{team.flag}</span>
                <span className="team-code">{team.code}</span>
                <div className="team-mini-bar">
                  <div
                    className="team-mini-fill"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="team-pct-sm">{pct}%</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
