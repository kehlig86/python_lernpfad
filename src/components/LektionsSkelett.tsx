/**
 * Platzhalter, solange die Lektionsansicht nachlädt (Übergang 5): gleiche Aufteilung wie die echte Lektion,
 * Seitenleiste links, Text und Werkbank rechts. Die echte Ansicht blendet darüber ein, nichts springt.
 */
export function LektionsSkelett() {
  return (
    <div className="rumpf lektions-skelett" role="status" aria-label="Lektion wird geladen">
      <aside className="seite" aria-hidden="true">
        <span className="skelett-balken" style={{ width: '70%', height: 14 }} />
        <span className="skelett-balken" style={{ width: '90%', height: 20 }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="skelett-schritt">
            <span className="skelett-balken skelett-rund" />
            <span className="skelett-balken" style={{ width: `${60 + ((i * 13) % 30)}%`, height: 14 }} />
          </span>
        ))}
      </aside>
      <main className="haupt" aria-hidden="true">
        <div className="skelett-inhalt">
          <div className="skelett-text">
            <span className="skelett-balken" style={{ width: '30%', height: 14 }} />
            <span className="skelett-balken" style={{ width: '70%', height: 30 }} />
            <span className="skelett-balken" style={{ width: '100%', height: 14 }} />
            <span className="skelett-balken" style={{ width: '92%', height: 14 }} />
            <span className="skelett-balken" style={{ width: '80%', height: 14 }} />
          </div>
          <div className="skelett-werkbank">
            <span className="skelett-balken skelett-dunkel" style={{ width: '45%', height: 12 }} />
            <span className="skelett-balken skelett-dunkel" style={{ width: '60%', height: 12 }} />
            <span className="skelett-balken skelett-dunkel" style={{ width: '52%', height: 12 }} />
            <span className="skelett-balken skelett-dunkel" style={{ width: 150, height: 44, marginTop: 12 }} />
          </div>
        </div>
      </main>
    </div>
  );
}
