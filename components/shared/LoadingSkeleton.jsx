export function Skeleton({ className = "" }) {
  return <div aria-hidden="true" className={`app-skeleton ${className}`} />;
}

export function PageLoadingSkeleton({ cards = 4, title = true }) {
  return (
    <main className="app-page-loading" aria-busy="true" aria-live="polite">
      <span className="sr-only">جارٍ تحميل الصفحة</span>
      {title && (
        <div className="app-page-loading__heading">
          <Skeleton className="app-skeleton--title" />
          <Skeleton className="app-skeleton--subtitle" />
        </div>
      )}
      <div className="app-page-loading__grid">
        {Array.from({ length: cards }, (_, index) => (
          <div className="app-page-loading__card" key={index}>
            <Skeleton className="app-skeleton--image" />
            <Skeleton className="app-skeleton--line" />
            <Skeleton className="app-skeleton--line app-skeleton--short" />
          </div>
        ))}
      </div>
    </main>
  );
}

export function FormLoadingSkeleton({ summary = false }) {
  return (
    <main className="app-page-loading app-page-loading--form" aria-busy="true">
      <span className="sr-only">جارٍ تحميل البيانات</span>
      <Skeleton className="app-skeleton--title" />
      <div className={summary ? "app-page-loading__form-grid" : ""}>
        <div className="app-page-loading__panel">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton className="app-skeleton--field" key={index} />
          ))}
        </div>
        {summary && (
          <div className="app-page-loading__panel">
            <Skeleton className="app-skeleton--line" />
            <Skeleton className="app-skeleton--line" />
            <Skeleton className="app-skeleton--line app-skeleton--short" />
            <Skeleton className="app-skeleton--button" />
          </div>
        )}
      </div>
    </main>
  );
}
