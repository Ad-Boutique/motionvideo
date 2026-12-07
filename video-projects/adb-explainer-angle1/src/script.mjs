// Skript als Daten: Szenen, Voiceover, On-Screen-Text und Untertitel-Cues.
// Alle Zeiten in Sekunden (30 fps, Beat = 0,5 s bei 120 BPM).
// Phase 1: Timing geschaetzt (rund 2,3 Woerter pro Sekunde).
// Phase 2: nach der echten VO (public/audio/vo.mp3) hier neu takten.

export const FPS = 30;
export const BEAT = 0.5; // 15 Frames
export const DURATION = 90;

export const SCENES = [
  { id: 's1a', act: 1, start: 0, end: 4.5 },
  { id: 's1b', act: 1, start: 4.5, end: 6, dark: true },
  { id: 's2a', act: 2, start: 6, end: 9 },
  { id: 's2b', act: 2, start: 9, end: 18 },
  { id: 's3', act: 3, start: 18, end: 27 },
  { id: 's4a', act: 4, start: 27, end: 38.5 },
  { id: 's4b', act: 4, start: 38.5, end: 46 },
  { id: 's5', act: 5, start: 46, end: 56 },
  { id: 's6a', act: 6, start: 56, end: 60.5 },
  { id: 's6b', act: 6, start: 60.5, end: 64.5 },
  { id: 's6c', act: 6, start: 64.5, end: 68 },
  { id: 's7a', act: 7, start: 68, end: 74.35 },
  { id: 's7b', act: 7, start: 73.65, end: 80 },
  { id: 's8', act: 8, start: 80, end: 85 },
  { id: 's9', act: 9, start: 85, end: 90 },
];

// Voiceover pro Akt (Zahlen ausgeschrieben fuer die Sprachausgabe).
export const VO = {
  1: 'Zweihundert Bewerbungen. Und keine passt.',
  2: 'Dein HR-Team liest, sortiert aus, schreibt Absagen. Tagelang. Für alles andere bleibt keine Zeit. Und die Fachabteilung fragt jeden Tag: Wann kommt endlich jemand?',
  3: 'Mehr Bewerbungen lösen das nicht. Das Problem ist, dass niemand filtert, bevor die Bewerbung bei dir landet.',
  4: 'Wir finden deine Fachkräfte über Facebook und Instagram. Wer sich bewirbt, beantwortet zuerst deine Muss-Kriterien, in sechzig Sekunden am Handy. Wer nicht passt, landet gar nicht erst bei dir. Besser fünfzehn prüfen, die passen, als zweihundert, die nicht passen.',
  5: 'Für dein HR-Team heißt das: im Schnitt einundzwanzig Stunden weniger Screening pro Stelle. Und Gespräche nur noch mit Leuten, die wirklich passen. Jede Bewerbung kommt mit allen Antworten in dein Dashboard.',
  6: 'Aus sechsundzwanzig Projekten: sechsundzwanzig von sechsundzwanzig Stellen in einem Monat besetzt. Im Maschinenbau nach siebenundzwanzig Tagen, nach sechs Monaten vergeblicher Suche.',
  7: 'Kick-off in dreißig Minuten, live nach fünf bis sieben Werktagen. Bewerbungsseite, Anzeigen und Kampagne bauen wir. Wir garantieren fünfzehn passende Bewerbungen in dreißig Tagen. Sonst zahlst du kein Erfolgshonorar.',
  8: 'Pro Branche und Region nehmen wir höchstens fünf Unternehmen.',
  9: 'Hol dir jetzt deine kostenlose Bewerber-Prognose. Und gib deinem HR-Team die Zeit zurück.',
};

// Untertitel-Cues: hoechstens 2 Zeilen, hoechstens 32 Zeichen pro Zeile.
// burn:false = im Bild nicht eingebrannt, weil der On-Screen-Text denselben Wortlaut zeigt (in der SRT bleiben sie).
export const CUES = [
  { in: 0.5, out: 2.4, text: '200 Bewerbungen.', burn: false },
  { in: 4.0, out: 5.8, text: 'Und keine passt.', burn: false },

  { in: 6.2, out: 8.8, text: 'Dein HR-Team liest,\nsortiert aus, schreibt Absagen.' },
  { in: 9.0, out: 9.9, text: 'Tagelang.' },
  { in: 10.0, out: 12.4, text: 'Für alles andere\nbleibt keine Zeit.' },
  { in: 12.8, out: 15.0, text: 'Und die Fachabteilung\nfragt jeden Tag:' },
  { in: 15.2, out: 17.4, text: 'Wann kommt endlich jemand?', burn: false },

  { in: 18.3, out: 20.4, text: 'Mehr Bewerbungen\nlösen das nicht.' },
  { in: 21.0, out: 23.4, text: 'Das Problem ist,\ndass niemand filtert,' },
  { in: 23.4, out: 25.8, text: 'bevor die Bewerbung\nbei dir landet.' },

  { in: 27.3, out: 30.2, text: 'Wir finden deine Fachkräfte\nüber Facebook und Instagram.' },
  { in: 30.4, out: 33.4, text: 'Wer sich bewirbt, beantwortet\nzuerst deine Muss-Kriterien,' },
  { in: 33.4, out: 34.9, text: 'in 60 Sekunden am Handy.' },
  { in: 35.2, out: 37.8, text: 'Wer nicht passt, landet\ngar nicht erst bei dir.' },
  { in: 38.8, out: 41.4, text: 'Besser 15 prüfen, die passen,' },
  { in: 41.6, out: 44.0, text: 'als 200, die nicht passen.' },

  { in: 46.2, out: 47.6, text: 'Für dein HR-Team heißt das:' },
  { in: 47.6, out: 50.4, text: 'im Schnitt 21 Stunden weniger\nScreening pro Stelle.' },
  { in: 50.6, out: 53.0, text: 'Und Gespräche nur noch mit\nLeuten, die wirklich passen.' },
  { in: 53.1, out: 55.8, text: 'Jede Bewerbung kommt mit allen\nAntworten in dein Dashboard.' },

  { in: 56.2, out: 57.4, text: 'Aus 26 Projekten:' },
  { in: 57.4, out: 60.2, text: '26 von 26 Stellen\nin einem Monat besetzt.' },
  { in: 60.6, out: 62.4, text: 'Im Maschinenbau\nnach 27 Tagen,' },
  { in: 62.4, out: 64.4, text: 'nach 6 Monaten\nvergeblicher Suche.' },

  { in: 68.3, out: 69.8, text: 'Kick-off in 30 Minuten,' },
  { in: 69.8, out: 71.6, text: 'live nach 5 bis 7 Werktagen.' },
  { in: 71.8, out: 74.0, text: 'Bewerbungsseite, Anzeigen\nund Kampagne bauen wir.' },
  { in: 74.6, out: 77.4, text: 'Wir garantieren 15 passende\nBewerbungen in 30 Tagen.' },
  { in: 77.6, out: 79.6, text: 'Sonst zahlst du\nkein Erfolgshonorar.' },

  { in: 80.3, out: 83.6, text: 'Pro Branche und Region nehmen\nwir höchstens 5 Unternehmen.' },

  { in: 85.2, out: 87.4, text: 'Hol dir jetzt deine kostenlose\nBewerber-Prognose.' },
  { in: 87.5, out: 89.6, text: 'Und gib deinem HR-Team\ndie Zeit zurück.' },
];
