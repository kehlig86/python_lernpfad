/**
 * Die Lektionsansicht bringt den Code-Editor mit (der größte Teil der App). Die Startseite lädt ihn bewusst nicht.
 * Sobald jemand auf einen Lektions-Knopf zeigt, ihn antippt oder per Tastatur fokussiert, laden wir ihn schon:
 * Bis zum Klick ist er oft da, und der Übergang in die Lektion wird kurz. Ein zweiter Aufruf kostet nichts,
 * der Browser hält das Modul vor; `lazy()` in App.tsx nutzt dasselbe Modul.
 */
let geladen = false;

function lektionVorladen() {
  if (geladen) return;
  geladen = true;
  void import('../components/LektionsAnsicht');
}

/** Für Knöpfe, die eine Lektion öffnen: an Zeigen, Antippen und Fokus hängen. */
export const vorladenBeiAbsicht = {
  onPointerEnter: lektionVorladen,
  onPointerDown: lektionVorladen,
  onFocus: lektionVorladen,
};
