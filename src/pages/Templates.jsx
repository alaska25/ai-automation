import { CATEGORY_LABELS } from '../components/AutomationForm.jsx';

export default function Templates({ templates, onUse }) {
  const groups = Object.keys(CATEGORY_LABELS);
  return (
    <div>
      {groups.map((cat) => {
        const items = templates.filter((t) => t.category === cat);
        if (!items.length) return null;
        return (
          <section key={cat}>
            <h3 className="group">{CATEGORY_LABELS[cat]}</h3>
            <div className="tpl-grid">
              {items.map((t) => (
                <div key={t.key} className="card tpl">
                  <h4>{t.name}</h4>
                  <p className="muted small">{t.description}</p>
                  <button className="btn primary" onClick={() => onUse(t)}>Use template</button>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
