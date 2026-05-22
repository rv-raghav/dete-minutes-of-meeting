import React, { useState, useEffect, useRef, useCallback } from "react";

// ─── STABLE UNIQUE ID GENERATOR ─────────────────────────────────────────────
const generateId = () => {
  if (typeof window !== "undefined" && window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 11);
};

// ─── REUSABLE HOOK: usePDF (mimicking react-to-pdf) ───
function usePDF({ filename, options } = {}) {
  const targetRef = useRef(null);

  const toPDF = useCallback(() => {
    if (!targetRef.current) return Promise.reject("Target element not found");

    const defaultOptions = {
      margin: [12, 12, 14, 12],
      filename: filename || 'document.pdf',
      image: { type: 'jpeg', quality: 0.97 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      ...options
    };

    const clonedElement = targetRef.current.cloneNode(true);
    clonedElement.removeAttribute('id');

    if (typeof window.html2pdf === 'undefined') {
      return Promise.reject("html2pdf library is not loaded. Please wait or check your network connection.");
    }

    return window.html2pdf()
      .set(defaultOptions)
      .from(clonedElement)
      .save();
  }, [filename, options]);

  return { targetRef, toPDF };
}

// ─── REUSABLE COMPONENT: MODAL ───────────────────
function Modal({ active, onClose, iconBg, iconColor, iconSvg, title, desc, actionBtnText, actionBtnClass, onAction, hideCancel }) {
  useEffect(() => {
    if (!active) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [active, onClose]);

  return (
    <div className={`modal-overlay ${active ? 'active' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box">
        <div className="modal-icon" style={{ backgroundColor: iconBg }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: iconColor }}>
            {iconSvg}
          </svg>
        </div>
        <div className="modal-title">{title}</div>
        <div className="modal-desc">{desc}</div>
        <div className="modal-actions">
          {!hideCancel && (
            <button type="button" className="modal-btn modal-btn-cancel" onClick={onClose}>
              Cancel
            </button>
          )}
          <button type="button" className={`modal-btn ${actionBtnClass}`} onClick={onAction}>
            {actionBtnText}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── COMPONENT: TOOLBAR ─────────────────────────
function Toolbar({ isFinalized, onClearClick, onFinalizeClick, onEditAgain, onDownloadPdf }) {
  return (
    <div className="toolbar">
      <div className="toolbar-brand">
        <span className="brand-long">DETE Operations &mdash; </span>MoM Tool
      </div>
      <div className="toolbar-actions">
        {!isFinalized && (
          <>
            <button type="button" className="btn btn-ghost edit-controls" onClick={onClearClick}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
              </svg>
              Clear
            </button>
            <button type="button" className="btn btn-ghost edit-controls" id="btn-finalize" onClick={onFinalizeClick}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              Finalize
            </button>
          </>
        )}
        {isFinalized && (
          <button type="button" className="btn btn-ghost" id="btn-edit-again" onClick={onEditAgain}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            Edit Again
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={onDownloadPdf}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 16l-4-4h3V4h2v8h3l-4 4z" />
            <path d="M20 18H4v2h16v-2z" />
          </svg>
          Download PDF
        </button>
      </div>
    </div>
  );
}

// ─── COMPONENT: HEADER ──────────────────────────
function Header({ details, className = "page-header" }) {
  return (
    <div className={className}>
      <div className="header-inner">
        <div className="header-eyebrow">Confidential &bull; Internal Use Only</div>
        <div className="header-title">Minutes of the Meeting</div>
        <div className="header-meta">
          <div className="meta-chip">
            <svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2" width="14" height="14">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>{details.date || '—'}</span>
          </div>
          <div className="meta-chip">
            <svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2" width="14" height="14">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>{details.time || '—'}</span>
          </div>
          <div className="meta-chip">
            <svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2" width="14" height="14">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Facilitator: <strong>{details.facilitator || '—'}</strong></span>
          </div>
          <div className="meta-chip">
            <svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2" width="14" height="14">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            <span>Scribe: <strong>{details.scribe || '—'}</strong></span>
          </div>
        </div>
        <div className="header-gold-bar"></div>
      </div>
    </div>
  );
}

// ─── COMPONENT: MEETING DETAILS ─────────────────
function MeetingDetails({ details, setDetails, isFinalized, adjustTextareaHeight }) {
  const handleInputChange = (field, val) => {
    setDetails(prev => ({ ...prev, [field]: val }));
  };

  return (
    <div className="card">
      <div className="card-head">
        <div className="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="#2a6e87" strokeWidth="2" width="18" height="18">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <h2>Meeting Details</h2>
      </div>
      <div className="card-body">
        <div className="info-grid">
          <div className="info-cell">
            <label htmlFor="f-date">Date</label>
            {isFinalized ? (
              <div className="info-value-span">{details.date}</div>
            ) : (
              <input type="text" id="f-date" value={details.date} onChange={(e) => handleInputChange('date', e.target.value)} />
            )}
          </div>
          <div className="info-cell">
            <label htmlFor="f-time">Time</label>
            {isFinalized ? (
              <div className="info-value-span">{details.time}</div>
            ) : (
              <input type="text" id="f-time" value={details.time} onChange={(e) => handleInputChange('time', e.target.value)} />
            )}
          </div>
          <div className="info-cell">
            <label htmlFor="f-type">Meeting Type</label>
            {isFinalized ? (
              <div className="info-value-span">{details.type}</div>
            ) : (
              <textarea
                id="f-type"
                className="auto-expand"
                rows={1}
                value={details.type}
                onChange={(e) => {
                  handleInputChange('type', e.target.value);
                  adjustTextareaHeight(e.target);
                }}
              ></textarea>
            )}
          </div>
          <div className="info-cell">
            <label htmlFor="f-facilitator">Facilitator</label>
            {isFinalized ? (
              <div className="info-value-span">{details.facilitator}</div>
            ) : (
              <textarea
                id="f-facilitator"
                className="auto-expand"
                rows={1}
                value={details.facilitator}
                onChange={(e) => {
                  handleInputChange('facilitator', e.target.value);
                  adjustTextareaHeight(e.target);
                }}
              ></textarea>
            )}
          </div>
          <div className="info-cell">
            <label htmlFor="f-scribe">Scribe</label>
            {isFinalized ? (
              <div className="info-value-span">{details.scribe}</div>
            ) : (
              <textarea
                id="f-scribe"
                className="auto-expand"
                rows={1}
                value={details.scribe}
                onChange={(e) => {
                  handleInputChange('scribe', e.target.value);
                  adjustTextareaHeight(e.target);
                }}
              ></textarea>
            )}
          </div>
          <div className="info-cell">
            <label htmlFor="f-topic">Topic / Title</label>
            {isFinalized ? (
              <div className="info-value-span">{details.topic}</div>
            ) : (
              <textarea
                id="f-topic"
                className="auto-expand"
                rows={1}
                value={details.topic}
                onChange={(e) => {
                  handleInputChange('topic', e.target.value);
                  adjustTextareaHeight(e.target);
                }}
              ></textarea>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── COMPONENT: ATTENDEES LIST ──────────────────
function AttendeesList({ attendees, setAttendees, isFinalized }) {
  const [newName, setNewName] = useState('');

  const getInitials = (name) => {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  const handleAdd = () => {
    const val = newName.trim();
    if (!val) return;
    const exists = attendees.some(a => a.name.toLowerCase() === val.toLowerCase());
    if (exists) return;
    setAttendees(prev => [...prev, { id: generateId(), name: val }]);
    setNewName('');
  };

  const handleRemove = (id) => {
    setAttendees(prev => prev.filter(a => a.id !== id));
  };

  return (
    <div className="card">
      <div className="card-head">
        <div className="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="#2a6e87" strokeWidth="2" width="18" height="18">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <h2>Meeting Attendees</h2>
      </div>
      <div className="card-body">
        <div className="attendee-list">
          {attendees.map(({ id, name }) => (
            <div className="attendee-tag" key={id}>
              <div className="avatar">{getInitials(name)}</div>
              {name}
              {!isFinalized && (
                <button
                  type="button"
                  onClick={() => handleRemove(id)}
                  title="Remove"
                  aria-label={`Remove attendee ${name}`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="10" height="10">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
        {!isFinalized && (
          <div className="add-row">
            <input
              type="text"
              value={newName}
              placeholder="Add attendee name…"
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
            />
            <button type="button" className="btn-add" onClick={handleAdd}>+ Add</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── COMPONENT: KPI CARDS ───────────────────────
function KPICards({ kpis, setKpis, isFinalized, adjustTextareaHeight, adjustAllTextareas }) {
  const getKPILabel = (color) => {
    const labelMap = { green: '✓ Met', amber: '⚠ At Risk', red: '✗ Not Met' };
    return labelMap[color] || color;
  };

  const getKPIStatusStyle = (color) => {
    const bgMap = { green: '#dcfce7', amber: '#fef3c7', red: '#fee2e2' };
    const fgMap = { green: 'var(--success)', amber: 'var(--warn)', red: 'var(--danger)' };
    return {
      backgroundColor: bgMap[color],
      color: fgMap[color]
    };
  };

  const handleKPIChange = (id, field, val) => {
    setKpis(prev => prev.map((kpi) => kpi.id === id ? { ...kpi, [field]: val } : kpi));
  };

  const handleAddKPI = () => {
    const newId = generateId();
    setKpis(prev => [...prev, { id: newId, name: '', target: '', result: '', color: 'green' }]);
    setTimeout(() => {
      const kpiTextareas = document.querySelectorAll('.kpi-name textarea');
      if (kpiTextareas.length > 0) {
        const last = kpiTextareas[kpiTextareas.length - 1];
        last.focus();
        adjustTextareaHeight(last);
      }
    }, 50);
  };

  const handleRemoveKPI = (id) => {
    setKpis(prev => prev.filter((kpi) => kpi.id !== id));
    adjustAllTextareas();
  };

  return (
    <div className="card">
      <div className="card-head">
        <div className="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="#2a6e87" strokeWidth="2" width="18" height="18">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
        <h2>Monthly Business Review — KPIs</h2>
      </div>
      <div className="card-body">
        <div className="kpi-row">
          {kpis.map((card) => (
            <div className={`kpi-card ${card.color}`} key={card.id}>
              <div className="kpi-card-header">
                <div className="kpi-name">
                  {isFinalized ? (
                    <div className="kpi-name-span">{card.name}</div>
                  ) : (
                    <textarea
                      value={card.name}
                      placeholder="Metric name…"
                      rows={1}
                      className="auto-expand"
                      onChange={(e) => {
                        handleKPIChange(card.id, 'name', e.target.value);
                        adjustTextareaHeight(e.target);
                      }}
                    ></textarea>
                  )}
                </div>
                {!isFinalized && (
                  <button
                    type="button"
                    className="kpi-del-btn"
                    onClick={() => handleRemoveKPI(card.id)}
                    title="Remove KPI"
                    aria-label="Remove KPI"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>
              <div className="kpi-nums">
                <div className="kpi-num">
                  <label>Target</label>
                  {isFinalized ? (
                    <div className="kpi-num-span">{card.target}</div>
                  ) : (
                    <input
                      value={card.target}
                      placeholder="99%"
                      onChange={(e) => handleKPIChange(card.id, 'target', e.target.value)}
                    />
                  )}
                </div>
                <div className="kpi-num">
                  <label>Result</label>
                  {isFinalized ? (
                    <div className="kpi-num-span">{card.result}</div>
                  ) : (
                    <input
                      value={card.result}
                      placeholder="0%"
                      onChange={(e) => handleKPIChange(card.id, 'result', e.target.value)}
                    />
                  )}
                </div>
              </div>
              {isFinalized ? (
                <span className="kpi-status-final" style={getKPIStatusStyle(card.color)}>
                  {getKPILabel(card.color)}
                </span>
              ) : (
                <select
                  className="kpi-color-select"
                  value={card.color}
                  onChange={(e) => handleKPIChange(card.id, 'color', e.target.value)}
                >
                  <option value="green">✓ Met</option>
                  <option value="amber">⚠ At Risk</option>
                  <option value="red">✗ Not Met</option>
                </select>
              )}
            </div>
          ))}
        </div>
        {!isFinalized && (
          <button type="button" className="add-item-btn" onClick={handleAddKPI} style={{ marginTop: '16px' }}>
            + Add KPI
          </button>
        )}
      </div>
    </div>
  );
}

// ─── REUSABLE COMPONENT: SECTION LIST ────────────
function SectionList({ title, iconSvg, items, setItems, isFinalized, adjustTextareaHeight, adjustAllTextareas, placeholder = "Enter item…" }) {
  const handleItemChange = (id, val) => {
    setItems(prev => prev.map((item) => item.id === id ? { ...item, text: val } : item));
  };

  const handleAddItem = () => {
    const newId = generateId();
    setItems(prev => [...prev, { id: newId, text: '' }]);
    setTimeout(() => {
      const textareas = document.querySelectorAll(`[data-section="${title}"] textarea`);
      if (textareas.length > 0) {
        const last = textareas[textareas.length - 1];
        last.focus();
        adjustTextareaHeight(last);
      }
    }, 50);
  };

  const handleRemoveItem = (id) => {
    setItems(prev => prev.filter((item) => item.id !== id));
    adjustAllTextareas();
  };

  return (
    <div className="card" data-section={title}>
      <div className="card-head">
        <div className="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="#2a6e87" strokeWidth="2" width="18" height="18">
            {iconSvg}
          </svg>
        </div>
        <h2>{title}</h2>
      </div>
      <div className="card-body">
        <ul className="section-list">
          {items.map((item) => (
            <li key={item.id}>
              <div className="bullet-dot"></div>
              {isFinalized ? (
                <div className="item-value-span">{item.text}</div>
              ) : (
                <textarea
                  value={item.text}
                  placeholder={placeholder}
                  className="auto-expand"
                  rows={1}
                  onChange={(e) => {
                    handleItemChange(item.id, e.target.value);
                    adjustTextareaHeight(e.target);
                  }}
                ></textarea>
              )}
              {!isFinalized && (
                <button
                  type="button"
                  className="del-btn"
                  onClick={() => handleRemoveItem(item.id)}
                  title="Remove"
                  aria-label="Remove item"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </li>
          ))}
        </ul>
        {!isFinalized && (
          <button type="button" className="add-item-btn" onClick={handleAddItem}>
            + Add Item
          </button>
        )}
      </div>
    </div>
  );
}

// ─── COMPONENT: ACTION ITEMS TABLE ───────────────
function ActionItemsTable({ actionItems, setActionItems, isFinalized, adjustTextareaHeight, adjustAllTextareas }) {
  const getStatusLabel = (status) => {
    const statusMap = { pending: 'Pending', inprogress: 'In Progress', done: 'Done', blocked: 'Blocked' };
    return statusMap[status] || status;
  };

  const getStatusClass = (status) => {
    const clsMap = { pending: 'status-pending', inprogress: 'status-inprogress', done: 'status-done', blocked: 'status-blocked' };
    return clsMap[status] || '';
  };

  const getStatusStyle = (status) => {
    const colorMap = {
      pending: { backgroundColor: '#fef3c7', color: '#b45309', fontWeight: '600', borderRadius: '50px' },
      inprogress: { backgroundColor: '#dbeafe', color: '#1d4ed8', fontWeight: '600', borderRadius: '50px' },
      done: { backgroundColor: '#dcfce7', color: '#15803d', fontWeight: '600', borderRadius: '50px' },
      blocked: { backgroundColor: '#fee2e2', color: '#b91c1c', fontWeight: '600', borderRadius: '50px' }
    };
    return colorMap[status] || {};
  };

  const handleRowChange = (id, field, val) => {
    setActionItems(prev => prev.map((row) => row.id === id ? { ...row, [field]: val } : row));
  };

  const handleAddRow = () => {
    const newId = generateId();
    setActionItems(prev => [...prev, { id: newId, task: '', owner: '', status: 'pending', targetDate: '' }]);
    setTimeout(() => {
      const textareas = document.querySelectorAll('#action-tbody textarea');
      if (textareas.length > 0) {
        const last = textareas[textareas.length - 1];
        last.focus();
        adjustTextareaHeight(last);
      }
    }, 50);
  };

  const handleRemoveRow = (id) => {
    setActionItems(prev => prev.filter((row) => row.id !== id));
    adjustAllTextareas();
  };

  return (
    <div className="card">
      <div className="card-head">
        <div className="card-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="#2a6e87" strokeWidth="2" width="18" height="18">
            <polyline points="9 11 12 14 22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
        </div>
        <h2>Action Items</h2>
      </div>
      <div className="card-body" style={{ padding: 0 }}>
        <div className="table-responsive">
          <table className="action-table">
            <thead>
              <tr>
                <th style={{ width: '36px' }}>#</th>
                <th style={{ width: '36%' }}>Task</th>
                <th>Task Owner</th>
                <th>Status</th>
                <th>Target Date</th>
                {!isFinalized && <th style={{ width: '40px' }}></th>}
              </tr>
            </thead>
            <tbody id="action-tbody">
              {actionItems.map((row, idx) => (
                <tr key={row.id}>
                  <td><span className="row-num">{idx + 1}</span></td>
                  <td>
                    {isFinalized ? (
                      <div className="action-value-span">{row.task}</div>
                    ) : (
                      <textarea
                        value={row.task}
                        placeholder="Describe the task…"
                        className="auto-expand"
                        rows={1}
                        onChange={(e) => {
                          handleRowChange(row.id, 'task', e.target.value);
                          adjustTextareaHeight(e.target);
                        }}
                      ></textarea>
                    )}
                  </td>
                  <td>
                    {isFinalized ? (
                      <div className="action-owner-span">{row.owner}</div>
                    ) : (
                      <input
                        type="text"
                        value={row.owner}
                        placeholder="Owner name"
                        onChange={(e) => handleRowChange(row.id, 'owner', e.target.value)}
                      />
                    )}
                  </td>
                  <td>
                    {isFinalized ? (
                      <span className={`status-badge-final ${getStatusClass(row.status)}`}>
                        {getStatusLabel(row.status)}
                      </span>
                    ) : (
                      <select
                        value={row.status}
                        style={getStatusStyle(row.status)}
                        onChange={(e) => handleRowChange(row.id, 'status', e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="inprogress">In Progress</option>
                        <option value="done">Done</option>
                        <option value="blocked">Blocked</option>
                      </select>
                    )}
                  </td>
                  <td>
                    {isFinalized ? (
                      <div className="action-date-span">{row.targetDate}</div>
                    ) : (
                      <input
                        type="text"
                        value={row.targetDate}
                        placeholder="DD/MM/YYYY"
                        onChange={(e) => handleRowChange(row.id, 'targetDate', e.target.value)}
                      />
                    )}
                  </td>
                  {!isFinalized && (
                    <td>
                      <button
                        type="button"
                        className="del-row-btn"
                        onClick={() => handleRemoveRow(row.id)}
                        title="Remove"
                        aria-label="Remove action item"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isFinalized && (
          <div className="add-action-row" style={{ padding: '14px 18px' }}>
            <button type="button" className="add-item-btn" onClick={handleAddRow}>
              + Add Action Item
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── COMPONENT: LOADING OVERLAY ─────────────────
function LoadingOverlay({ active }) {
  return (
    <div className={`pdf-loading-overlay ${active ? 'active' : ''}`} style={{ display: active ? 'flex' : 'none' }}>
      <div className="pdf-spinner"></div>
      <div className="pdf-loading-text">Generating PDF...</div>
    </div>
  );
}

// ─── MAIN APP COMPONENT ──────────────────────────
export default function App() {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showFinalizeModal, setShowFinalizeModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);

  // Default State Templates
  const defaultAttendees = [
    'Abhishek Pandey',
    'Allen Paulo Velasco',
    'Anmol Bharadwaj',
    'Raghav Verma',
    'Rowell Balmores',
    'Saurabh Singh',
    'Sidharth Verma',
    'Upendra Chaudhary',
    'Urvesh Khosla',
    'Varun Kumar Sharma',
    'Vipin Kumar'
  ].map(name => ({ id: generateId(), name }));

  const defaultKPIs = [
    { name: 'DETE Incident Creation & Response SLA', target: '99%', result: '100%', color: 'green' },
    { name: 'DETE Incident Report', target: '99%', result: '100%', color: 'green' },
    { name: 'Servicing Order Delivery SLA', target: '99.90%', result: '99.99%', color: 'green' }
  ].map(kpi => ({ id: generateId(), ...kpi }));

  const defaultTeamUpdates = [
    'Work from Office Guidelines',
    'Vacation Leave Guidelines and Policies',
    'Process for Raising Work-Related Concerns',
    'Enhancing Shift Handover Process and Fostering Collaboration',
    'Importance of Communication and Continuous Learning',
    'Update on DETE Hotline and Temporary Support Process'
  ].map(text => ({ id: generateId(), text }));

  const defaultProcess = [
    'DETE Performance Report',
    'Restarting DETE for "Raise Error Event" Failures',
    'Workaround Steps for Asset Sync Failures Related to Two Create Transactions',
    'Internal File Transfer and Aspera Push Guidelines',
    'ICR Profile Not Visible On w4kicr25',
    'Updating Ingested Filename for MGM',
    '4K HDR Bug',
    'Updated Process for Internal Requests and Ticket Assignments',
    'Daily Query Implementation for Order Processing Improvement'
  ].map(text => ({ id: generateId(), text }));

  const defaultReminders = [
    'Access to DEV Box 10.134.127.152',
    'Content Failures Requiring OB Team Support',
    'Proper Recovery of Order Failures',
    'Shoutouts & Celebrations'
  ].map(text => ({ id: generateId(), text }));

  // Load state from localStorage on initialization if it exists
  const savedData = (() => {
    try {
      const saved = localStorage.getItem("mom-data");
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error("Error reading mom-data from localStorage", e);
      return null;
    }
  })();

  const [isFinalized, setIsFinalized] = useState(savedData ? !!savedData.isFinalized : false);
  const [details, setDetails] = useState(savedData?.details || {
    date: '04/22/2025',
    time: '03:29 PM – 04:21 PM IST',
    type: 'Online Meeting',
    facilitator: 'Lucille Rioflorido',
    scribe: 'Allen Velasco',
    topic: 'Monthly Business Review'
  });

  const [attendees, setAttendees] = useState(savedData?.attendees || defaultAttendees);
  const [kpis, setKpis] = useState(savedData?.kpis || defaultKPIs);
  const [teamUpdates, setTeamUpdates] = useState(savedData?.teamUpdates || defaultTeamUpdates);
  const [processUpdates, setProcessUpdates] = useState(savedData?.processUpdates || defaultProcess);
  const [reminders, setReminders] = useState(savedData?.reminders || defaultReminders);
  const [actionItems, setActionItems] = useState(savedData?.actionItems || [
    { id: generateId(), task: '', owner: '', status: 'pending', targetDate: '' }
  ]);

  const pdfFilename = `MoM_${details.date.replace(/[\\/:*?"<>|]/g, '-') || 'MoM'}.pdf`;
  const { targetRef, toPDF } = usePDF({ filename: pdfFilename });

  // Keep body class states synchronized with state values
  useEffect(() => {
    document.body.classList.toggle('finalized', isFinalized);
  }, [isFinalized]);

  useEffect(() => {
    document.body.classList.toggle('pdf-generating', isGeneratingPdf);
  }, [isGeneratingPdf]);

  // Synchronize state data with localStorage
  useEffect(() => {
    try {
      localStorage.setItem("mom-data", JSON.stringify({
        details,
        attendees,
        kpis,
        teamUpdates,
        processUpdates,
        reminders,
        actionItems,
        isFinalized
      }));
    } catch (e) {
      console.error("Error writing mom-data to localStorage", e);
    }
  }, [details, attendees, kpis, teamUpdates, processUpdates, reminders, actionItems, isFinalized]);

  // ─── TEXTAREA DYNAMIC HEIGHTS ───────────────────
  const adjustTextareaHeight = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  };

  const adjustAllTextareas = () => {
    document.querySelectorAll('textarea.auto-expand').forEach(adjustTextareaHeight);
  };

  // Watch states and auto-resize textareas on any modifications
  useEffect(() => {
    adjustAllTextareas();
  }, [details, kpis, teamUpdates, processUpdates, reminders, actionItems, isFinalized]);

  // Setup window listeners
  useEffect(() => {
    adjustAllTextareas();
    window.addEventListener('resize', adjustAllTextareas);
    return () => window.removeEventListener('resize', adjustAllTextareas);
  }, []);

  // ─── GENERAL ACTIONS ─────────────────────────────
  const confirmClear = () => {
    setAttendees([]);
    setKpis([]);
    setTeamUpdates([]);
    setProcessUpdates([]);
    setReminders([]);
    setActionItems([]);
    setDetails({
      date: '',
      time: '',
      type: '',
      facilitator: '',
      scribe: '',
      topic: ''
    });
    setIsFinalized(false);
    setShowClearModal(false);
    try {
      localStorage.removeItem("mom-data");
    } catch (e) {
      console.error("Failed to clear localStorage:", e);
    }
  };

  const confirmFinalize = () => {
    setIsFinalized(true);
    setShowFinalizeModal(false);
  };

  const unfinalize = () => {
    setIsFinalized(false);
  };

  const triggerPDFDownload = () => {
    setIsGeneratingPdf(true);
    toPDF()
      .then(() => {
        setIsGeneratingPdf(false);
      })
      .catch((err) => {
        console.error('PDF generation failed:', err);
        setIsGeneratingPdf(false);
        alert('Failed to generate PDF. Please try again.');
      });
  };

  const handleDownloadPdfRequest = () => {
    if (!isFinalized) {
      setShowWarningModal(true);
      return;
    }
    triggerPDFDownload();
  };

  return (
    <>
      {/* TOOLBAR */}
      <Toolbar
        isFinalized={isFinalized}
        onClearClick={() => setShowClearModal(true)}
        onFinalizeClick={() => setShowFinalizeModal(true)}
        onEditAgain={unfinalize}
        onDownloadPdf={handleDownloadPdfRequest}
      />

      {/* PAGE HEADER */}
      <Header details={details} />

      {/* CANVAS CONTENT AREA */}
      <div className="canvas" id="doc-canvas" ref={targetRef}>
        {/* PDF-ONLY HEADER */}
        <Header details={details} className="page-header pdf-only-header" />

        {/* MEETING DETAILS CARD */}
        <MeetingDetails
          details={details}
          setDetails={setDetails}
          isFinalized={isFinalized}
          adjustTextareaHeight={adjustTextareaHeight}
        />

        {/* MEETING ATTENDEES CARD */}
        <AttendeesList
          attendees={attendees}
          setAttendees={setAttendees}
          isFinalized={isFinalized}
        />

        {/* KPI METRICS CARD */}
        <KPICards
          kpis={kpis}
          setKpis={setKpis}
          isFinalized={isFinalized}
          adjustTextareaHeight={adjustTextareaHeight}
          adjustAllTextareas={adjustAllTextareas}
        />

        {/* TEAM UPDATES */}
        <SectionList
          title="Team Updates"
          iconSvg={
            <>
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
              <line x1="4" y1="22" x2="4" y2="15" />
            </>
          }
          items={teamUpdates}
          setItems={setTeamUpdates}
          isFinalized={isFinalized}
          adjustTextareaHeight={adjustTextareaHeight}
          adjustAllTextareas={adjustAllTextareas}
        />

        {/* PROCESS ROLLOUTS / KNOWLEDGE */}
        <SectionList
          title="Process Knowledge / Rollouts / Updates"
          iconSvg={
            <>
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </>
          }
          items={processUpdates}
          setItems={setProcessUpdates}
          isFinalized={isFinalized}
          adjustTextareaHeight={adjustTextareaHeight}
          adjustAllTextareas={adjustAllTextareas}
        />

        {/* REMINDERS */}
        <SectionList
          title="Reminders"
          iconSvg={
            <>
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </>
          }
          items={reminders}
          setItems={setReminders}
          isFinalized={isFinalized}
          adjustTextareaHeight={adjustTextareaHeight}
          adjustAllTextareas={adjustAllTextareas}
        />

        {/* ACTION ITEMS TABLE */}
        <ActionItemsTable
          actionItems={actionItems}
          setActionItems={setActionItems}
          isFinalized={isFinalized}
          adjustTextareaHeight={adjustTextareaHeight}
          adjustAllTextareas={adjustAllTextareas}
        />

        {/* DOCUMENT FOOTER */}
        <div className="doc-footer">
          Generated by <span>DETE Operations MoM Tool</span> &bull; Confidential
        </div>
      </div>

      {/* CLEAR CONFIRMATION MODAL */}
      <Modal
        active={showClearModal}
        onClose={() => setShowClearModal(false)}
        iconBg="#fee2e2"
        iconColor="var(--danger)"
        iconSvg={
          <>
            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </>
        }
        title="Clear All Content?"
        desc="This will remove all meeting details, attendees, notes, and action items. This action cannot be undone."
        actionBtnText="Clear Everything"
        actionBtnClass="modal-btn-danger"
        onAction={confirmClear}
      />

      {/* FINALIZE MODAL */}
      <Modal
        active={showFinalizeModal}
        onClose={() => setShowFinalizeModal(false)}
        iconBg="#dcfce7"
        iconColor="var(--success)"
        iconSvg={
          <>
            <polyline points="9 11 12 14 22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </>
        }
        title="Finalize Document?"
        desc={
          <>
            This will lock the document into a clean preview mode, hiding all editing controls. You can click <strong>Edit Again</strong> in the toolbar to return to editing.
          </>
        }
        actionBtnText="Finalize"
        actionBtnClass="modal-btn-success"
        onAction={confirmFinalize}
      />

      {/* WARNING MODAL: FINALIZATION REQUIRED */}
      <Modal
        active={showWarningModal}
        onClose={() => setShowWarningModal(false)}
        iconBg="#fef3c7"
        iconColor="var(--warn)"
        iconSvg={
          <>
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </>
        }
        title="Finalization Required"
        desc={
          <>
            Please finalize the meeting details first using the <strong>Finalize</strong> button in the toolbar before downloading the PDF.
          </>
        }
        actionBtnText="OK"
        actionBtnClass="modal-btn-success"
        onAction={() => setShowWarningModal(false)}
        hideCancel={true}
      />

      {/* PDF LOADING OVERLAY */}
      <LoadingOverlay active={isGeneratingPdf} />
    </>
  );
}
