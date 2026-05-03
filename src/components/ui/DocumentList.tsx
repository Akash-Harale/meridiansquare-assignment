import React from 'react';

type DocumentType = 'pdf' | 'docx' | 'xlsx' | 'image' | 'other';

export interface DocumentItem {
  id: string;
  name: string;
  type: DocumentType;
  size: string;            // human-readable, e.g. "2.4 MB"
  uploadedAt?: string;     // ISO date string
  downloadUrl?: string;    // undefined = restricted / not yet available
  restricted?: boolean;    // true = requires KYC approval to access
}

interface DocumentListProps {
  documents: DocumentItem[];
  title?: string;
  /** If true, shows upload date column */
  showDate?: boolean;
  /** Called when user clicks Download; receives the document */
  onDownload?: (doc: DocumentItem) => void;
  /** If true, renders a compact borderless version (for embedding in cards) */
  compact?: boolean;
}

const TYPE_ICON: Record<DocumentType, string> = {
  pdf: 'bi-file-earmark-pdf',
  docx: 'bi-file-earmark-word',
  xlsx: 'bi-file-earmark-spreadsheet',
  image: 'bi-file-earmark-image',
  other: 'bi-file-earmark',
};

const TYPE_COLOR: Record<DocumentType, string> = {
  pdf: 'text-danger',
  docx: 'text-primary',
  xlsx: 'text-success',
  image: 'text-info',
  other: 'text-secondary',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * DocumentList
 * Renders a list of downloadable / viewable documents for a property or user.
 * Used on: PropertyDetailPage (offering docs), ProfilePage (KYC uploads).
 *
 * Stateless — parent owns the document array and download handler.
 * Supports restricted documents (KYC-gated) with a visual lock indicator.
 */
export const DocumentList: React.FC<DocumentListProps> = ({
  documents,
  title,
  showDate = false,
  onDownload,
  compact = false,
}) => {
  if (documents.length === 0) {
    return (
      <div className="text-center py-4 text-muted small">
        <i className="bi bi-folder2 d-block mb-2 fs-4" />
        No documents available yet.
      </div>
    );
  }

  const listContent = (
    <div className={compact ? '' : 'list-group list-group-flush'}>
      {documents.map(doc => {
        const iconClass = TYPE_ICON[doc.type];
        const colorClass = TYPE_COLOR[doc.type];
        const canDownload = !doc.restricted && !!doc.downloadUrl;

        return (
          <div
            key={doc.id}
            className={[
              compact ? 'd-flex align-items-center py-2 border-bottom gap-3' : 'list-group-item d-flex align-items-center gap-3 py-3',
              doc.restricted ? 'opacity-75' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {/* File type icon */}
            <i className={`bi ${iconClass} ${colorClass} flex-shrink-0`} style={{ fontSize: '1.5rem' }} />

            {/* Name + meta */}
            <div className="flex-grow-1 min-width-0">
              <p className="mb-0 fw-medium small text-truncate">{doc.name}</p>
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                  {doc.type.toUpperCase()} · {doc.size}
                </span>
                {showDate && doc.uploadedAt && (
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                    · {formatDate(doc.uploadedAt)}
                  </span>
                )}
                {doc.restricted && (
                  <span className="badge bg-warning text-dark" style={{ fontSize: '0.625rem' }}>
                    <i className="bi bi-lock-fill me-1" />
                    KYC Required
                  </span>
                )}
              </div>
            </div>

            {/* Action */}
            {doc.restricted ? (
              <span className="text-muted small d-flex align-items-center gap-1">
                <i className="bi bi-lock text-muted" />
                <span className="d-none d-sm-inline">Locked</span>
              </span>
            ) : (
              <button
                className={`btn btn-sm ${canDownload ? 'btn-outline-secondary' : 'btn-outline-light text-muted'}`}
                disabled={!canDownload}
                onClick={() => canDownload && onDownload?.(doc)}
                title={canDownload ? `Download ${doc.name}` : 'Not yet available'}
              >
                <i className={`bi ${canDownload ? 'bi-download' : 'bi-clock'} me-1`} />
                <span className="d-none d-sm-inline">
                  {canDownload ? 'Download' : 'Pending'}
                </span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

  if (compact) {
    return (
      <div>
        {title && (
          <p
            className="mb-2"
            style={{
              fontFamily: 'Helvetica Neue, Arial, sans-serif',
              fontSize: '0.6875rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#6B7280',
            }}
          >
            {title}
          </p>
        )}
        {listContent}
      </div>
    );
  }

  return (
    <div className="card">
      {title && (
        <div className="card-header d-flex align-items-center gap-2">
          <i className="bi bi-folder2-open" />
          {title}
          <span className="badge bg-secondary ms-auto">{documents.length}</span>
        </div>
      )}
      {listContent}
    </div>
  );
};
