import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, Trash2, Activity } from 'lucide-react';
import { clearEvents, selectInspector } from '../store/slices/inspectorSlice';

export default function InspectorDrawer({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { events, analytics } = useSelector(selectInspector);

  if (!isOpen) return null;

  return (
    <aside className="inspector-drawer" aria-label="Redux Middleware Action Inspector">
      <div className="inspector-header">
        <div className="inspector-title">
          <Activity size={18} />
          <div>
            <h3>Redux Middleware Log</h3>
            <p>Custom analytics &amp; action timing</p>
          </div>
        </div>
        <div className="inspector-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => dispatch(clearEvents())}
            title="Clear logs"
          >
            <Trash2 size={15} />
          </button>
          <button type="button" className="icon-btn" onClick={onClose} title="Close">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="mini-stat">
          <span>Dispatches</span>
          <strong>{analytics.totalDispatches}</strong>
        </div>
        <div className="mini-stat">
          <span>Add to Cart</span>
          <strong>{analytics.cartAdditions}</strong>
        </div>
        <div className="mini-stat">
          <span>Searches</span>
          <strong>{analytics.searches}</strong>
        </div>
        <div className="mini-stat">
          <span>Checkouts</span>
          <strong>{analytics.checkouts}</strong>
        </div>
      </div>

      <div className="events-list">
        {events.length === 0 ? (
          <p className="muted-center">No actions recorded yet.</p>
        ) : (
          events.map((ev) => (
            <div key={ev.id} className="event-row">
              <div className="event-type">{ev.type}</div>
              <div className="event-meta">
                <span>{ev.timestamp}</span>
                <span>{ev.durationMs} ms</span>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
