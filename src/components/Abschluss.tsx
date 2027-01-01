import { useState } from 'react';
import { istHolprig, schrittStand } from '../lib/ablauf';
import { dauerText } from '../lib/einstufung';
import type { LektionStand, SchrittStand } from '../lib/fortschritt';
import { ANTWORT_TYPEN, ausblickVon, mitNiveau, NIVEAUS, type Lektion, type Niveau, type Schritt, type SchrittTyp } from '../lib/lektion';
import { ENDZIEL, TEAMZIEL } from '../lib/kurs';
import { LETZTE_PFLICHT, planBlock } from '../lib/lehrplan';
import { restText, type EtappenStand, type Meilenstein } from '../lib/lernweg';
import { NIVEAU_INFO, niveauVorschlag } from '../lib/niveau';
import { weiche as weicheVon, type Weiche } from '../lib/weiche';
import { Markdown } from './Markdown';
import { Fahne } from './Weg';

/** Wie es nach einer Lektion der Einführung weitergeht. */
export interface EinfuehrungWeiter {
  /** Nächste Lektion der Einführung; fehlt nach der letzten. */
  naechste?: Lektion;
  /** Lektion 1 von Stufe 1 und ihr Niveau. */
  lektion1: Lektion;
  niveau1: Niveau;
  zurEinstufung: { aufgaben: number; minuten: number; onClick: () => void } | null;
  onOeffne: (id: string) => void;
}

interface Props {
  lektion: Lektion;
  schritte: Schritt[];
  stand: LektionStand | undefined;
  niveau: Niveau;
  onZuSchritt: (index: number) => void;
  onNiveau: (niveau: Niveau) => void;
  onLernpfad: () => void;
  sicherungFaellig: boolean;
  onExport: () => void;
  /** Nur in der Einführung. */
  einfuehrung?: EinfuehrungWeiter;
  /** Im Kurs: die nächste offene Lektion, als Hauptknopf (F96). */
  kursWeiter?: { lektion: Lektion; onOeffne: (id: string) => void };
  /** Letzte Lektion eines geschafften Blocks: Die Karte „Block geschafft“ ersetzt den Abschluss (F119). */
  meilenstein?: Meilenstein | null;
  /** Stand der Etappe nach dieser Lektion; fehlt in der Einführung. */
  etappe?: EtappeNachLektion | null;
}

interface EtappeNachLektion {
  stand: EtappenStand;
  rest: { offen: number; minuten: number };
}

/**
 * Erinnerung zum Sichern. Bleibt nach dem Export stehen, statt mitsamt dem Knopf zu verschwinden.
 * Ob die Datei wirklich gespeichert wurde, verrät der Browser nicht: deshalb „gestartet“, nicht „gesichert“.
 */
function Sichern({ faellig, onExport }: { faellig: boolean; onExport: () => void }) {
  const [gesichert, setGesichert] = useState(false);
  if (!faellig && !gesichert) return null;
  return (
    <section className="sichern" aria-labelledby="sichern-titel">
      <h2 id="sichern-titel">Fortschritt sichern</h2>
      <p>Er liegt nur in diesem Browser. Manche Browser, etwa Safari, löschen ihn nach einer Woche ohne Besuch.</p>
      {gesichert ? (
        <p className="sichern-ok" role="status">
          Export gestartet. Schau kurz nach, ob die Datei angekommen ist, meist im Ordner Downloads.
        </p>
      ) : (
        <button
          type="button"
          className="knopf knopf-hell"
          onClick={() => {
            onExport();
            setGesichert(true);
          }}
        >
          Sicherung exportieren
        </button>
      )}
    </section>
  );
}

function beschreibe(typ: SchrittTyp, s: SchrittStand): string {
  if (typ === 'info' || typ === 'robot') return 'gelesen';
  if (typ === 'vorhersage') return s.vorhersageRichtig ? 'Vorhersage richtig' : 'Vorhersage daneben';
  if (typ === 'frage') return s.vorhersageRichtig ? 'Antwort richtig' : 'Antwort daneben';
  if (typ === 'lokal') return 'abgehakt';
  if (typ === 'bericht') return 'geschrieben und verglichen';
  if (s.mitLoesung) return 'mit Musterlösung';
  const versuche = s.versuche === 1 ? 'beim ersten Versuch' : `nach ${s.versuche} Versuchen`;
  const tipps = s.tippsGezeigt ? `, ${s.tippsGezeigt} ${s.tippsGezeigt === 1 ? 'Tipp' : 'Tipps'}` : '';
  return versuche + tipps;
}

/** Freiwilliger Ausblick am Ende einer Python-Lektion (UX-16): eingeklappt, nur zum Wiedererkennen, nicht zum Lernen. */
function Ausblick({ lektion }: { lektion: Lektion }) {
  const ausblick = ausblickVon(lektion);
  if (!ausblick) return null;
  return (
    <details className="ausblick">
      <summary>
        <span className="ausblick-titel">Ausblick: {ausblick.titel}</span>
        <span className="ausblick-meta">freiwillig, etwa 2 Minuten</span>
      </summary>
      <p className="ausblick-hinweis">Nur zum Wiedererkennen: Geübt wird das in den Robot-Blöcken.</p>
      <Markdown text={ausblick.text} />
    </details>
  );
}

function KartenHinweis({ lektion, schritte, stand }: Pick<Props, 'lektion' | 'schritte' | 'stand'>) {
  if (!lektion.karten.length) return null;
  return (
    <p className="abschluss-hinweis">
      {lektion.karten.length} Wiederholungskarten zu dieser Lektion sind angelegt.{' '}
      {istHolprig(schritte, stand) ? 'Weil nicht alles glatt lief, sind sie schon heute fällig.' : 'Sie sind ab morgen fällig.'}
    </p>
  );
}

/**
 * Weiche am Ende einer Etappe (F46): pro Block, was gelöst ist, und die Empfehlung. Nichts wird gesperrt; der Knopf zum
 * Weitergehen bleibt, nur nicht als Hauptaktion, wenn ein Block noch nicht sitzt.
 */
function WeicheErgebnis({ weiche, lektion }: { weiche: Weiche; lektion: Lektion }) {
  const naechsteEtappe = (planBlock(lektion.blockId)?.etappe ?? 0) + 1;
  const bereitTitel = naechsteEtappe > LETZTE_PFLICHT ? 'Alles sitzt' : `Bereit für Etappe ${naechsteEtappe}`;
  return (
    <section className={weiche.bereit ? 'weiche weiche-bereit' : 'weiche'} aria-labelledby="weiche-titel">
      <h2 id="weiche-titel">{weiche.bereit ? bereitTitel : `Wiederhole zuerst: ${weiche.wiederholen!.titel}`}</h2>
      <p>
        {weiche.bereit
          ? 'Du hast jede Aufgabe selbst gelöst, ohne Musterlösung.'
          : 'Hier sitzt noch nicht alles. Ein zweiter Durchgang durch diesen Block lohnt sich, bevor du weitergehst. Weitergehen kannst du trotzdem.'}
      </p>
      <ul className="weiche-bloecke">
        {weiche.bloecke.map((b) => (
          <li key={b.block.id} className={b.geloest === b.aufgaben ? 'weiche-ok' : 'weiche-offen'}>
            <span>{b.block.titel}</span>
            <span className="weiche-wert">
              {b.geloest} von {b.aufgaben} gelöst
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Knöpfe nach einer Lektion: Bei einer Weiche mit Lücke ist „Block wiederholen“ die Hauptaktion. */
function WeiterKnoepfe({ weiche, naechste, weiterText, trotzdemText, oeffne, onLernpfad, vonVorn, onVonVorn }: {
  weiche: Weiche | null;
  naechste?: Lektion;
  weiterText: string;
  /** Beschriftung, wenn die Weiche zuerst einen Block empfiehlt. */
  trotzdemText: string;
  oeffne?: (id: string) => void;
  onLernpfad: () => void;
  vonVorn: string;
  onVonVorn: () => void;
}) {
  const wiederholen = weiche && !weiche.bereit ? weiche.wiederholen : null;
  const erste = wiederholen?.lektionen[0];
  return (
    <div className="abschluss-knoepfe">
      {wiederholen && erste && oeffne && (
        <button type="button" className="knopf knopf-weiter" onClick={() => oeffne(erste.id)}>
          „{wiederholen.titel}“ wiederholen
        </button>
      )}
      {naechste && (
        <button type="button" className={wiederholen ? 'knopf knopf-hell' : 'knopf knopf-weiter'} onClick={() => oeffne?.(naechste.id)}>
          {wiederholen ? trotzdemText : weiterText}
        </button>
      )}
      <button type="button" className={naechste || wiederholen ? 'knopf knopf-hell' : 'knopf knopf-weiter'} onClick={onLernpfad}>
        Zum Lernpfad
      </button>
      <button type="button" className="knopf knopf-hell" onClick={onVonVorn}>
        {vonVorn}
      </button>
    </div>
  );
}

/** Ende der Einführung: kein Rückblick auf Schritte, sondern die Frage, wie es weitergeht. */
function EinfuehrungGeschafft({ lektion, schritte, stand, sicherungFaellig, onExport, weiter }: Props & { weiter: EinfuehrungWeiter }) {
  const { lektion1, niveau1, zurEinstufung, onOeffne } = weiter;
  return (
    <div className="abschluss abschluss-einfuehrung">
      <p className="abschluss-ort">
        Einführung, Lektion {lektion.nummer} von {lektion.nummer}
      </p>
      <h1 ref={(h) => h?.focus({ preventScroll: true })} tabIndex={-1}>
        Einführung geschafft
      </h1>
      <p className="abschluss-lead">
        Du weißt jetzt, was ein Programm ist, wie du hier Code ausführst und prüfst und wie du eine Fehlermeldung liest. Das brauchst
        du ab jetzt in jeder Lektion.
      </p>
      <section className="abschluss-weiter" aria-labelledby="weiter-titel">
        <h2 id="weiter-titel">Wie geht es weiter?</h2>
        <div className="abschluss-wege">
          <div className="wahl-karte wahl-karte-haupt">
            <h3>Mit Python anfangen</h3>
            <p>
              Etappe 1 baut direkt auf der Einführung auf und startet auf dem Niveau {NIVEAU_INFO[niveau1].name}. Die meisten machen
              hier weiter.
            </p>
            <button type="button" className="knopf knopf-weiter" onClick={() => onOeffne(lektion1.id)}>
              Mit Etappe 1 starten
            </button>
            <p className="wahl-fuss">
              Erste Lektion: {lektion1.titel}, etwa {lektion1.dauerMin} Minuten
            </p>
          </div>
          {zurEinstufung && (
            <div className="wahl-karte">
              <h3>Kam dir vieles bekannt vor?</h3>
              <p>Dann zeigt dir die Einstufung, welche Lektionen du überspringen kannst.</p>
              <button type="button" className="knopf knopf-hell" onClick={zurEinstufung.onClick}>
                Meinen Stand prüfen
              </button>
              <p className="wahl-fuss">
                {zurEinstufung.aufgaben} kurze Aufgaben, etwa {zurEinstufung.minuten} Minuten
              </p>
            </div>
          )}
        </div>
      </section>
      <KartenHinweis lektion={lektion} schritte={schritte} stand={stand} />
      <Sichern faellig={sicherungFaellig} onExport={onExport} />
    </div>
  );
}

/**
 * Nach dem Pflichtteil: Hier entscheidet sich, ob jemand weitermacht. Darum alle Etappen der Vertiefung mit dem, was sie
 * bringen, und das Endziel, statt nur der nächsten. Freiwillig bleibt es.
 */
function WieWeiter({ vertiefung }: Pick<Meilenstein, 'vertiefung'>) {
  return (
    <section className="abschluss-vertiefung" aria-labelledby="vertiefung-titel">
      <h2 id="vertiefung-titel">Wie weit willst du gehen?</h2>
      <p>Das Teamziel hast du erreicht. Ab hier entscheidest du, was du für deine Arbeit brauchst.</p>
      <ol className="zeitleiste">
        {vertiefung.map(({ etappe, stunden }) => (
          <li key={etappe.nummer}>
            <span className="zeitleiste-marke zeitleiste-marke-rand" aria-hidden="true">
              {etappe.nummer}
            </span>
            <div>
              <p className="zeitleiste-titel">
                Etappe {etappe.nummer}: {etappe.titel}
              </p>
              <p>{etappe.ziel}</p>
              <p className="weg-meta">etwa {stunden} Stunden</p>
            </div>
          </li>
        ))}
        <li>
          <span className="zeitleiste-marke zeitleiste-marke-endziel" aria-hidden="true">
            <Fahne />
          </span>
          <div>
            <p className="zeitleiste-titel">Endziel: {ENDZIEL.titel}</p>
            <p>{ENDZIEL.text}</p>
          </div>
        </li>
      </ol>
    </section>
  );
}

/**
 * Block geschafft (F119): ersetzt den Abschluss der letzten Lektion im Block. Was man jetzt kann, steht als 2 bis 3 Sätze
 * im Lehrplan; ist damit die Etappe erreicht, wird die Karte zum Etappen-Abschluss mit dem Angebot der nächsten Etappe.
 */
function BlockGeschafft({ meilenstein, ...props }: Props & { meilenstein: Meilenstein }) {
  const { lektion, schritte, stand, niveau, onZuSchritt, onNiveau, onLernpfad, sicherungFaellig, onExport, kursWeiter } = props;
  const { block, etappe, etappeGeschafft, pflichtGeschafft, endzielErreicht, naechsteEtappe, vertiefung } = meilenstein;
  const vorschlag = mitNiveau(lektion) ? niveauVorschlag(niveau, schritte, stand) : null;
  const naechste = kursWeiter?.lektion;
  const naechsterBlock = naechste && planBlock(naechste.blockId);
  const weiche = weicheVon(lektion, stand);
  return (
    <div className={etappeGeschafft ? 'abschluss abschluss-meilenstein abschluss-etappe' : 'abschluss abschluss-meilenstein'}>
      <p className="abschluss-ort">
        {etappeGeschafft ? `Etappe ${etappe.etappe.nummer}: ${etappe.etappe.titel}` : `Etappe ${etappe.etappe.nummer}: ${etappe.fertig} von ${etappe.gesamt} Lektionen`}
      </p>
      <h1 ref={(h) => h?.focus({ preventScroll: true })} tabIndex={-1}>
        {endzielErreicht ? 'Endziel erreicht' : pflichtGeschafft ? TEAMZIEL.titel : etappeGeschafft ? `Etappe ${etappe.etappe.nummer} geschafft` : 'Block geschafft'}
      </h1>
      <p className="abschluss-lead">{endzielErreicht ? `${ENDZIEL.titel}. ${ENDZIEL.text}` : pflichtGeschafft ? TEAMZIEL.text : etappeGeschafft ? etappe.etappe.ziel : block.titel}</p>
      {meilenstein.bilanz.lektionen > 0 && (
        <p className="abschluss-bilanz">
          {meilenstein.bilanz.lektionen === 1 ? '1 Lektion' : `${meilenstein.bilanz.lektionen} Lektionen`}
          {meilenstein.bilanz.aktivMin >= 1 && `, ${dauerText(meilenstein.bilanz.aktivMin)} aktive Lernzeit`}
        </p>
      )}

      {weiche && <WeicheErgebnis weiche={weiche} lektion={lektion} />}

      <section className="lernziele lernziele-erreicht" aria-label="Das kannst du jetzt">
        <h2>Das kannst du jetzt</h2>
        <ul>
          {block.kannst.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </section>

      {block.frage && (
        <section className="abschluss-frage" aria-labelledby="frage-titel">
          <h2 id="frage-titel">Erklär es jemandem im Team</h2>
          <Markdown text={block.frage} />
        </section>
      )}

      {!endzielErreicht && pflichtGeschafft && <WieWeiter vertiefung={vertiefung} />}
      {naechsteEtappe && !pflichtGeschafft && !endzielErreicht && (
        <section className="abschluss-naechste-etappe" aria-labelledby="naechste-etappe-titel">
          <h2 id="naechste-etappe-titel">
            {naechsteEtappe.art === 'Pflicht' ? 'Weiter mit' : 'Als Vertiefung:'} Etappe {naechsteEtappe.nummer}, {naechsteEtappe.titel}
          </h2>
          <p>{naechsteEtappe.ziel}</p>
        </section>
      )}
      {!naechsteEtappe && naechsterBlock && naechsterBlock !== block && (
        <section className="abschluss-naechste-etappe" aria-labelledby="naechster-block-titel">
          <h2 id="naechster-block-titel">Als Nächstes: {naechsterBlock.titel}</h2>
          <p>{naechsterBlock.warum}</p>
        </section>
      )}
      <Ausblick lektion={lektion} />

      {vorschlag && (
        <section className={NIVEAUS.indexOf(vorschlag) > NIVEAUS.indexOf(niveau) ? 'vorschlag vorschlag-lob' : 'vorschlag'}>
          <p>Willst du die nächsten Lektionen auf {NIVEAU_INFO[vorschlag].name} machen?</p>
          <button type="button" className="knopf knopf-hell" onClick={() => onNiveau(vorschlag)}>
            Auf {NIVEAU_INFO[vorschlag].name} umstellen
          </button>
        </section>
      )}
      <KartenHinweis lektion={lektion} schritte={schritte} stand={stand} />
      <WeiterKnoepfe
        weiche={weiche}
        naechste={naechste}
        weiterText={naechsterBlock && naechsterBlock !== block ? `Weiter mit „${naechsterBlock.titel}“` : `Nächste Lektion: ${naechste?.titel}`}
        trotzdemText={naechsterBlock && naechsterBlock !== block ? `Trotzdem weiter mit „${naechsterBlock.titel}“` : `Trotzdem weiter: ${naechste?.titel}`}
        oeffne={kursWeiter?.onOeffne}
        onLernpfad={onLernpfad}
        vonVorn={lektion.projekt ? 'Mini-Projekt von vorn' : lektion.etappenAbschluss ? 'Abschluss von vorn' : 'Lektion von vorn ansehen'}
        onVonVorn={() => onZuSchritt(0)}
      />
      {/* Eine erreichte Etappe ist ein guter Moment zum Sichern, auch wenn die Sicherung noch nicht fällig wäre. */}
      <Sichern faellig={sicherungFaellig || etappeGeschafft} onExport={onExport} />
    </div>
  );
}

/** Bilanz der Aufgaben einer Lektion (UX-17): wie viele gelöst, wie viele davon glatt beim ersten Versuch. */
function bilanz(schritte: Schritt[], stand: LektionStand | undefined) {
  const aufgaben = schritte.filter((s) => s.typ !== 'info' && s.typ !== 'robot' && s.typ !== 'lokal');
  const glatt = aufgaben.filter((s) => {
    const st = schrittStand(stand, s.slug);
    return ANTWORT_TYPEN.includes(s.typ) ? !!st.vorhersageRichtig : st.versuche === 1 && !st.tippsGezeigt && !st.mitLoesung;
  }).length;
  const sek = schritte.reduce((summe, s) => summe + (schrittStand(stand, s.slug).aktivSek ?? 0), 0);
  return { aufgaben: aufgaben.length, glatt, aktivMin: Math.round(sek / 60) };
}

function bilanzText({ aufgaben, glatt }: { aufgaben: number; glatt: number }): string {
  if (aufgaben === 0) return 'Alles durchgearbeitet.';
  const wort = aufgaben === 1 ? 'Aufgabe' : 'Aufgaben';
  if (glatt === aufgaben) return aufgaben === 1 ? 'Die Aufgabe beim ersten Versuch, ohne Tipps.' : `Alle ${aufgaben} ${wort} beim ersten Versuch, ohne Tipps.`;
  if (glatt === 0) return `${aufgaben} ${wort} gelöst. Dranbleiben zahlt sich aus: Die Wiederholungskarten helfen beim Festigen.`;
  return `${aufgaben} ${wort} gelöst, ${glatt} davon beim ersten Versuch.`;
}

/** Etappenbalken nach der Lektion: bisher grün, diese Lektion hell abgesetzt, dazu was noch offen ist (UX-17, UX-21). */
function EtappenFortschritt({ etappe }: { etappe: EtappeNachLektion }) {
  const { stand, rest } = etappe;
  const breite = (n: number) => `${(n / Math.max(1, stand.gesamt)) * 100}%`;
  const vorher = Math.max(0, stand.fertig - 1);
  return (
    <div className="erfolg-etappe">
      <div className="erfolg-etappe-kopf">
        <span>
          Etappe {stand.etappe.nummer}: {stand.etappe.titel}
        </span>
        <span className="erfolg-zahl">
          {stand.fertig} von {stand.gesamt}
        </span>
      </div>
      <div
        className="erfolg-balken"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={stand.gesamt}
        aria-valuenow={stand.fertig}
        aria-label={`Etappe ${stand.etappe.nummer}: Lektionen abgeschlossen`}
      >
        <span className="erfolg-balken-vorher" style={{ width: breite(vorher + stand.perEinstufung) }} />
        <span className="erfolg-balken-neu" style={{ width: breite(stand.fertig - vorher) }} />
      </div>
      <p className="erfolg-rest">
        {rest.offen === 0
          ? 'Damit ist in dieser Etappe nichts mehr offen.'
          : `Noch ${rest.offen} ${rest.offen === 1 ? 'Lektion' : 'Lektionen'}, ${restText(rest.minuten)}.`}
      </p>
    </div>
  );
}

export function Abschluss(props: Props) {
  const { lektion, schritte, stand, niveau, onZuSchritt, onNiveau, onLernpfad, sicherungFaellig, onExport, einfuehrung, kursWeiter, meilenstein, etappe } = props;
  if (einfuehrung && !einfuehrung.naechste) return <EinfuehrungGeschafft {...props} weiter={einfuehrung} />;
  if (meilenstein) return <BlockGeschafft {...props} meilenstein={meilenstein} />;
  // Die Einführung hat kein Niveau: kein Vorschlag, eins höher oder tiefer zu gehen.
  const vorschlag = mitNiveau(lektion) ? niveauVorschlag(niveau, schritte, stand) : null;
  const naechste = einfuehrung?.naechste ?? kursWeiter?.lektion;
  const oeffne = einfuehrung?.onOeffne ?? kursWeiter?.onOeffne;
  const weiche = weicheVon(lektion, stand);
  const b = bilanz(schritte, stand);
  const allesGlatt = b.aufgaben > 0 && b.glatt === b.aufgaben;
  return (
    <div className="abschluss">
      {/* Erfolgsmoment (UX-17): PASS wie im Robot-Report, Bilanz der Aufgaben, Etappe wächst um eins. */}
      <section className="erfolg" aria-labelledby="erfolg-titel">
        <p className="erfolg-ort">
          <span className="chip chip-pass">PASS</span>
          <span>
            {lektion.titel}
            {b.aktivMin >= 1 && ` · ${dauerText(b.aktivMin)} aktiv`}
          </span>
        </p>
        <h1 id="erfolg-titel" ref={(h) => h?.focus({ preventScroll: true })} tabIndex={-1}>
          Lektion geschafft
        </h1>
        <p className={allesGlatt ? 'erfolg-bilanz erfolg-bilanz-glatt' : 'erfolg-bilanz'}>{bilanzText(b)}</p>
        {etappe && <EtappenFortschritt etappe={etappe} />}
      </section>

      {weiche && <WeicheErgebnis weiche={weiche} lektion={lektion} />}

      <section className="lernziele lernziele-erreicht" aria-label="Erreichte Lernziele">
        <h2>Das kannst du jetzt</h2>
        <ul>
          {lektion.ziele.map((z) => (
            <li key={z}>{z}</li>
          ))}
        </ul>
      </section>

      <Ausblick lektion={lektion} />

      {vorschlag && (
        <section className={NIVEAUS.indexOf(vorschlag) > NIVEAUS.indexOf(niveau) ? 'vorschlag vorschlag-lob' : 'vorschlag'}>
          <p>
            {NIVEAUS.indexOf(vorschlag) > NIVEAUS.indexOf(niveau)
              ? `Stark: alles beim ersten Versuch, ohne Tipps. Willst du die nächsten Lektionen auf ${NIVEAU_INFO[vorschlag].name} machen?`
              : `Hier hast du öfter die Musterlösung gebraucht. Willst du die nächsten Lektionen auf ${NIVEAU_INFO[vorschlag].name} machen?`}
          </p>
          <button type="button" className="knopf knopf-hell" onClick={() => onNiveau(vorschlag)}>
            Auf {NIVEAU_INFO[vorschlag].name} umstellen
          </button>
        </section>
      )}

      <WeiterKnoepfe
        weiche={weiche}
        naechste={naechste}
        weiterText={naechste ? `Weiter: ${naechste.titel} · ${naechste.dauerMin} Min` : ''}
        trotzdemText={`Trotzdem weiter: ${naechste?.titel}`}
        oeffne={oeffne}
        onLernpfad={onLernpfad}
        vonVorn={lektion.etappenAbschluss ? 'Abschluss von vorn' : 'Lektion von vorn ansehen'}
        onVonVorn={() => onZuSchritt(0)}
      />
      <KartenHinweis lektion={lektion} schritte={schritte} stand={stand} />

      {/* Der Rückblick Schritt für Schritt bleibt erreichbar, aber eingeklappt: Er ist Nachschlagen, nicht der Moment. */}
      <details className="abschluss-details">
        <summary>Schritte ansehen</summary>
        <ol className="abschluss-liste">
          {schritte.map((s, i) => {
            const st = schrittStand(stand, s.slug);
            const schwach = (ANTWORT_TYPEN.includes(s.typ) && !st.vorhersageRichtig) || st.mitLoesung;
            return (
              <li key={s.slug}>
                <button type="button" className="abschluss-zeile" onClick={() => onZuSchritt(i)}>
                  <span className="abschluss-titel">{s.titel}</span>
                  <span className={schwach ? 'abschluss-wert schwach' : 'abschluss-wert'}>{beschreibe(s.typ, st)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </details>
      <Sichern faellig={sicherungFaellig} onExport={onExport} />
    </div>
  );
}
