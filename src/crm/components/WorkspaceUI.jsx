import React, { useRef, useEffect } from 'react';
import { Activity, FileText, X, ChevronRight, ChevronLeft, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { countries } from '../registration-data';

export function Icon({ icon: I = Activity, large = false }) {
  return (
    <span className={'w-icon ' + (large ? 'w-icon-lg' : '')}>
      <I size={large ? 27 : 19} strokeWidth={1.7} />
    </span>
  );
}

export function Button({ children, secondary = false, icon: I, type = 'button', className = '', ...p }) {
  return (
    <button type={type} className={`w-btn ${secondary ? 'w-secondary' : ''} ${className}`.trim()} {...p}>
      {I && <I size={17} />}
      <span>{children}</span>
    </button>
  );
}

export function Field({ label, children, ...p }) {
  return (
    <label className="w-field">
      <span>{label}</span>
      {children || <input {...p} />}
    </label>
  );
}

export function Select({ label, options, ...p }) {
  return (
    <Field label={label}>
      <select aria-label={label} {...p}>
        {options.map(o => (
          <option key={typeof o === 'string' ? o : o.value} value={typeof o === 'string' ? o : o.value}>
            {typeof o === 'string' ? o : o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export const Country = p => (
  <Select label="Country" options={[{ value: '', label: 'Select country' }, ...countries]} {...p} />
);

export function Card({ title, desc, icon, action, children }) {
  return (
    <section className="w-card">
      {(title || action) && (
        <header className="w-card-head">
          <div className="w-heading-line">
            {icon && <Icon icon={icon} />}
            <div>
              <h2>{title}</h2>
              {desc && <p>{desc}</p>}
            </div>
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Empty({
  icon = FileText,
  title = 'Nothing here yet',
  text = 'Your records will appear here as you work.',
  action
}) {
  return (
    <div className="w-empty">
      <Icon icon={icon} large />
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function Modal({ title, desc, children, footer, onClose, size, maxWidth, className = '' }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const handler = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const nodes = [...dialog.current.querySelectorAll('button:not([disabled]),a[href],input,select,textarea')].filter(
          x => x.getClientRects().length
        );
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', handler);
    const beforeBody = document.body.style.overflow;
    const beforeHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.classList.add('w-modal-open');
    document.documentElement.classList.add('w-modal-open');

    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = beforeBody === 'hidden' ? '' : beforeBody;
      document.documentElement.style.overflow = beforeHtml === 'hidden' ? '' : beforeHtml;
      document.body.classList.remove('w-modal-open');
      document.documentElement.classList.remove('w-modal-open');
      previous?.focus();
    };
  }, [onClose]);

  // Separate modal footer and scrollable body content
  let content = children;
  let modalFooter = footer;

  if (!modalFooter) {
    const childArray = React.Children.toArray(children);
    const lastChild = childArray[childArray.length - 1];
    if (
      React.isValidElement(lastChild) &&
      lastChild.props &&
      typeof lastChild.props.className === 'string' &&
      (lastChild.props.className.includes('w-actions') ||
       lastChild.props.className.includes('w-form-end') ||
       lastChild.props.className.includes('w-modal-footer'))
    ) {
      modalFooter = lastChild;
      content = childArray.slice(0, -1);
    }
  }

  return (
    <div className="w-overlay">
      <section
        ref={dialog}
        className={`w-modal ${size ? 'w-modal-' + size : ''} ${className}`.trim()}
        style={maxWidth ? { maxWidth } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={e => e.stopPropagation()}
      >
        <header className="w-modal-header">
          <div>
            <h2>{title}</h2>
            {desc && <p>{desc}</p>}
          </div>
          <button className="w-icon-btn" aria-label="Close dialog" onClick={onClose} autoFocus>
            <X size={21} />
          </button>
        </header>
        <div className="w-modal-body">{content}</div>
        {modalFooter && <footer className="w-modal-footer">{modalFooter}</footer>}
      </section>
    </div>
  );
}

export function Badge({ children, warn = false }) {
  const text = String(children || '');
  let variant = '';
  if (warn) {
    variant = 'warn';
  } else if (/Completed|Active|Saved|Settled/i.test(text)) {
    variant = 'positive';
  } else if (/Pending|Processing|Awaiting|In review/i.test(text)) {
    variant = 'warn';
  } else if (/Transferred|Submitted|On-chain/i.test(text)) {
    variant = 'info';
  } else if (/Cancelled|Frozen|Failed|Rejected/i.test(text)) {
    variant = 'muted';
  }

  return (
    <span className={`w-badge ${variant}`}>
      {children}
    </span>
  );
}

export function Table({ heads = [], children }) {
  const enhancedChildren = React.Children.map(children, row => {
    if (!React.isValidElement(row)) return row;
    const cells = React.Children.map(row.props.children, (cell, index) => {
      if (!React.isValidElement(cell)) return cell;
      const label = cell.props['data-label'] || (heads && heads[index]) || '';
      return React.cloneElement(
        cell,
        {
          'data-label': label,
          className: `${cell.props.className || ''} w-td-field`.trim()
        },
        <span className="w-table-cell-content">{cell.props.children}</span>
      );
    });
    return React.cloneElement(row, { className: `${row.props.className || ''} w-table-row`.trim() }, cells);
  });

  return (
    <div className="w-table-wrap">
      <table>
        <thead>
          <tr>
            {heads.map(h => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{enhancedChildren}</tbody>
      </table>
    </div>
  );
}

export function Details({ rows }) {
  return (
    <dl className="w-details">
      {rows.map(([a, b]) => (
        <div key={a}>
          <dt>{a}</dt>
          <dd>{b || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Workflow({ items }) {
  return (
    <div className="w-workflow">
      {items.map((s, i) => (
        <React.Fragment key={s}>
          <span>
            <b>{i + 1}</b>
            {s}
          </span>
          {i < items.length - 1 && <ChevronRight size={15} />}
        </React.Fragment>
      ))}
    </div>
  );
}

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 5,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
  itemLabel = 'transactions'
}) {
  if (totalItems <= 0) return null;

  const startIndex = Math.min((currentPage - 1) * pageSize + 1, totalItems);
  const endIndex = Math.min(startIndex + pageSize - 1, totalItems);

  const getVisiblePages = (current, total) => {
    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    if (current <= 3) {
      return [1, 2, 3, 4, '...', total];
    }
    if (current >= total - 2) {
      return [1, '...', total - 3, total - 2, total - 1, total];
    }
    return [1, '...', current - 1, current, current + 1, '...', total];
  };

  const pages = getVisiblePages(currentPage, totalPages);

  return (
    <div className="w-table-pagination">
      <div className="w-pagination-info">
        Showing <b>{startIndex}</b>–<b>{endIndex}</b> of <b>{totalItems}</b> {itemLabel}
      </div>

      <div className="w-pagination-controls">
        {onPageSizeChange && (
          <div className="w-pagination-per-page">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={e => onPageSizeChange(Number(e.target.value))}
              className="w-pagination-select"
              aria-label="Rows per page"
            >
              {pageSizeOptions.map(opt => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="w-pagination-pages">
          <button
            type="button"
            className="w-page-btn"
            onClick={() => onPageChange(1)}
            disabled={currentPage <= 1}
            aria-label="First page"
            title="First page"
          >
            <ChevronsLeft size={15} />
          </button>
          <button
            type="button"
            className="w-page-btn"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous page"
            title="Previous page"
          >
            <ChevronLeft size={15} />
          </button>

          {pages.map((p, idx) =>
            p === '...' ? (
              <span key={`ellipsis-${idx}`} className="w-page-ellipsis">
                •••
              </span>
            ) : (
              <button
                key={p}
                type="button"
                className={`w-page-num-btn ${p === currentPage ? 'active' : ''}`}
                onClick={() => onPageChange(p)}
                aria-label={`Page ${p}`}
              >
                {p}
              </button>
            )
          )}

          <button
            type="button"
            className="w-page-btn"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            aria-label="Next page"
            title="Next page"
          >
            <ChevronRight size={15} />
          </button>
          <button
            type="button"
            className="w-page-btn"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage >= totalPages}
            aria-label="Last page"
            title="Last page"
          >
            <ChevronsRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
