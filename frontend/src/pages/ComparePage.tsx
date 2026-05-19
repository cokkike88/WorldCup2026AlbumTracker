import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { compareCollections } from '../services/api';
import { allStickers } from '../data/stickers';
import StickerCard from '../components/StickerCard';

export default function ComparePage() {
  const { getToken } = useAuth();
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    friendName: string;
    canGive: string[];
    canReceive: string[];
  } | null>(null);

  const handleCompare = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const shareCode = code.includes('/share/')
        ? code.split('/share/')[1]
        : code.trim();
      const token = await getToken();
      if (!token) throw new Error('Not authenticated');
      const data = await compareCollections(token, shareCode);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Comparison failed');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('code')) {
      handleCompare();
    }
  }, []);

  const getStickerById = (id: string) => allStickers.find((s) => s.id === id);

  return (
    <div className="compare-page">
      <div className="compare-header">
        <h1>Compare & Trade</h1>
        <p>Paste a friend's share link or code to see which stickers you can trade.</p>
      </div>

      <div className="compare-input-row">
        <input
          type="text"
          className="compare-input"
          placeholder="Paste share link or code (e.g., AbC12xYz)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCompare()}
        />
        <button
          onClick={handleCompare}
          className="btn btn-primary"
          disabled={loading || !code.trim()}
        >
          {loading ? 'Comparing...' : 'Compare'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {result && (
        <div className="compare-results">
          <h2>Trade Results with {result.friendName}</h2>

          <div className="compare-columns">
            <div className="compare-col compare-give">
              <div className="compare-col-header">
                <h3>You Can Give</h3>
                <span className="compare-count">{result.canGive.length} stickers</span>
              </div>
              <p className="compare-desc">
                You have duplicates of these stickers that your friend is missing.
              </p>
              {result.canGive.length === 0 ? (
                <div className="compare-empty">No stickers to give</div>
              ) : (
                <div className="sticker-grid sticker-grid-sm">
                  {result.canGive.map((id) => {
                    const sticker = getStickerById(id);
                    if (!sticker) return null;
                    return (
                      <StickerCard
                        key={id}
                        sticker={sticker}
                        count={1}
                        onIncrement={() => {}}
                        onDecrement={() => {}}
                        readOnly
                      />
                    );
                  })}
                </div>
              )}
            </div>

            <div className="compare-col compare-receive">
              <div className="compare-col-header">
                <h3>You Can Receive</h3>
                <span className="compare-count">{result.canReceive.length} stickers</span>
              </div>
              <p className="compare-desc">
                Your friend has duplicates of these stickers that you're missing.
              </p>
              {result.canReceive.length === 0 ? (
                <div className="compare-empty">No stickers to receive</div>
              ) : (
                <div className="sticker-grid sticker-grid-sm">
                  {result.canReceive.map((id) => {
                    const sticker = getStickerById(id);
                    if (!sticker) return null;
                    return (
                      <StickerCard
                        key={id}
                        sticker={sticker}
                        count={1}
                        onIncrement={() => {}}
                        onDecrement={() => {}}
                        readOnly
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
