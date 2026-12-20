export function PageHeader() {
  return (
    <>
      <div className="breadcrumb">
        <span>ראשי</span><span className="crumb-separator">/</span><strong>הזמנות רכש</strong>
      </div>
      <section className="page-heading">
        <div>
          <p className="eyebrow">ניהול ספקים</p>
          <h1>הזמנות רכש</h1>
          <p className="subtitle">כל ההזמנות במקום אחד — עם עדכון סטטוס בזמן אמת.</p>
        </div>
        <div className="heading-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M4 5.5h16M4 10h16M4 14.5h10M4 19h8" /><circle cx="18" cy="17" r="3" /></svg>
        </div>
      </section>
    </>
  )
}
