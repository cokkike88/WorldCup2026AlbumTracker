import type { Sticker } from '../data/stickers';

interface StickerCardProps {
  sticker: Sticker;
  count: number;
  onIncrement: () => void;
  onDecrement: () => void;
  readOnly?: boolean;
}

export default function StickerCard({
  sticker,
  count,
  onIncrement,
  onDecrement,
  readOnly = false,
}: StickerCardProps) {
  const owned = count > 0;
  const duplicate = count >= 2;

  const positionClass = sticker.position
    ? `pos-${sticker.position.toLowerCase()}`
    : '';

  return (
    <div
      className={`sticker-card ${owned ? 'owned' : 'missing'} ${duplicate ? 'duplicate' : ''} ${positionClass}`}
    >
      {duplicate && <span className="dup-badge">x{count}</span>}
      <div className="sticker-number">{sticker.number}</div>
      <div className="sticker-body">
        {sticker.type === 'player' && sticker.position && (
          <span className={`position-badge ${positionClass}`}>{sticker.position}</span>
        )}
        <div className="sticker-name">
          {sticker.type === 'special' || sticker.type === 'team_logo' || sticker.type === 'team_photo'
            ? sticker.name
            : sticker.name}
        </div>
      </div>
      {!readOnly && (
        <div className="sticker-controls">
          <button
            className="ctrl-btn ctrl-minus"
            onClick={onDecrement}
            disabled={count === 0}
          >
            -
          </button>
          <span className="ctrl-count">{count}</span>
          <button className="ctrl-btn ctrl-plus" onClick={onIncrement}>
            +
          </button>
        </div>
      )}
      {readOnly && owned && (
        <div className="sticker-owned-badge">Owned{duplicate ? ` (x${count})` : ''}</div>
      )}
    </div>
  );
}
