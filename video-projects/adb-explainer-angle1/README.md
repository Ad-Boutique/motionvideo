# ad.boutique Explainer, Angle 1 "Bewerbungsflut"

90-Sekunden-Explainer für die Landing Page "Digital Recruiting für Unternehmen". Grundlage ist `BRIEFING.md`.

Gebaut als natives OpenMotion/Hyperframes-Projekt (HTML, CSS, GSAP). Das Briefing erlaubt ausdrücklich ein anderes Animationswerkzeug als Remotion. Skript, Storyboard, CI, Beat-Raster und Ausgabeformate gelten unverändert.

## Ausgaben (`out/`)

| Datei | Inhalt |
|---|---|
| `adb-explainer-16x9.mp4` | Master 1920 x 1080 für die Landing Page, ohne eingebrannte Untertitel |
| `adb-explainer-9x16.mp4` | 1080 x 1920 für Reels und Stories, Untertitel eingebrannt, Meta-Safe-Zones (oben 250 px, unten 400 px) frei |
| `adb-explainer-4x5.mp4` | 1080 x 1350 für den Feed, Untertitel eingebrannt |
| `poster-16x9.png` (und 9x16, 4x5) | Endkarte (Frame 2600) als Poster für den Video-Platzhalter |
| `adb-explainer.srt` | Untertitel für den Player auf der Landing Page |

## Aufbau

```
src/script.mjs     Skript als Daten: Szenen (Start/Ende), VO, Untertitel-Cues. Einzige Stelle für das Timing der Szenen.
src/build.mjs      Erzeugt aus einer Quelle die drei Formate (Layout pro Format, keine kopierten Szenen) und die SRT.
assets/film.js     Gemeinsame GSAP-Timeline aller Formate (CI-Kurve cubic-bezier(0.16, 1, 0.3, 1), 400/700 ms, Staffelung 80 ms).
assets/            Satoshi (Variable), Gelasio als Ersatz für Amandine (Google Fonts, OFL), Avatar, GSAP.
formats/16x9|9x16|4x5/   Generierte, eigenständige Hyperframes-Projekte (nicht von Hand bearbeiten).
```

Neu bauen und rendern (Hyperframes 0.9.7 und GSAP 3.15 als Dev-Abhängigkeit):

```bash
node src/build.mjs
cd formats/16x9 && npx hyperframes render . -o ../../out/adb-explainer-16x9.mp4 --crf 18
```

## Phase 2: Voiceover einsetzen und neu takten

1. VO-Datei nach `assets/audio/vo.mp3` legen (ruhige männliche Stimme, österreichisch neutral, sachlich).
2. Wort-Zeitstempel erzeugen (`npx hyperframes transcribe` oder Whisper).
3. In `src/script.mjs` Szenengrenzen und Cue-Zeiten an die echten Satzenden setzen. Die Animationszeiten in `assets/film.js` hängen an den Szenen und werden mitverschoben, wo sich eine Szene verschiebt.
4. Musik (115 bis 125 BPM, lizenzfrei) und Sound-Design ergänzen, Mix auf -14 LUFS, Spitzen höchstens -1 dBTP. Lizenz der Musik hier notieren.

## Offene Punkte

- **Ton:** Phase 1 ist stumm (wie im Briefing vorgesehen). Voiceover, Musik und Sound-Design fehlen noch.
- **Sprechtempo:** Szene 5 hat 30 Wörter in 10 Sekunden (3 Wörter pro Sekunde), Szene 9 rund 14 Wörter in 5 Sekunden. Beides liegt über den 2,3 Wörtern pro Sekunde aus dem Briefing. Vorschlag: in Szene 5 den letzten Satz kürzen, zum Beispiel "Mit allen Antworten in deinem Dashboard." Entscheidung liegt bei ad.boutique, das Skript ist unverändert.
- **Musik-Lizenz:** noch kein Track gewählt.

## Fakten-Check

Alle Zahlen stammen aus Abschnitt 1 des Briefings: 15 passende Bewerbungen in 30 Tagen, 60 Sekunden, 21 Std. weniger Screening, 26 von 26, 901 vorqualifizierte Bewerbungen, Case Maschinenbau (6 Monate offen, 27 Tage), Kick-off 30 Min., live in 5 bis 7 Werktagen, € 800 Erfolgshonorar, höchstens 5 pro Branche und Region. "200 Bewerbungen" erscheint nur als Problem. Alle Mockups tragen "Beispielansicht" und zeigen nur Initialen. Keine Kundennamen, keine Logos.

## Lizenzen

- Satoshi: von ad.boutique bereitgestellt (Fontshare-Lizenz).
- Gelasio: SIL Open Font License 1.1.
- GSAP 3.15: Standard-Lizenz von GreenSock (frei nutzbar).
