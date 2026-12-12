# Willow Bay · 0.2.0
Klassische lokale Skripte und Three.js r160. Einstieg index.html. Browserstand willow-bay:v1 mit Backup und JSON-Transfer. Sechs alte Beziehungseinträge werden beim Laden auf zwölf ergänzt. Neue Felder für Aussehen, Tagesauftrag, Ausflüge, Ernte und Möbelfarbe.

- logic.js verwaltet 90 Gegenstände, 12 Bewohner, 12 Turmaufgaben, 12 Bau- und 8 Kochrezepte. main.js verbindet Journal (J), Szenen, Inventar und Bedienung.
- calendar.js liefert vier Jahreszeiten, 24 Festzeiträume mit Lieferauftrag und Wettervorhersage nach lokaler Zeit. world.js wählt die Palette beim Start.
- voyages.js liefert drei Ausflugsziele nach Kapitel 6 bis 8 mit jeweils sechs täglichen Funden. Rückkehr über Steg oder Journal. Beim Laden beginnt man wieder im Dorf.
- Geprüft mit node test.cjs, node build.cjs, node qa.cjs und node qa-voyages.cjs (Chrome unter Windows, Desktop und simuliertes Mobilformat). Die Reiseprüfung setzt den Storyfortschritt gezielt. Kein Langzeittest oder Gerätebenchmark.
- Offen bleiben unter anderem zusätzliche Innenräume, freier Landschaftsbau, Designstudio, Hotel, Schwimmen, Online-Modus und tiefergehende Bewohnerpläne. Festtage teilen sich eine Auftragsmechanik. Nächster Schritt sind individuelle Festspiele und mehrstufige Museumsräume.
## 0.3.0 · Inselprojekte
- Journal (J) für Tauchbucht, Inselbank, Landschaft, Kamera und Studio. 124 Gegenstände inklusive 34 zusätzlicher Meerestiere. diving.js bietet drei Tauchplätze und ein rundenbasiertes Luftsystem.
- landscape.js verwaltet neun Werkzeuge und 240 Rasterplätze mit Rückerstattung. Hügel und Teiche bleiben passierbar. hotel.js bietet zwölf Auftragsvorlagen, gestaltbare Entwürfe und Gästebetrieb. Begehbare Rezeption über das Journal ab Kapitel 6, Hausstufe 1 und fünf Spenden. Weitere Hotelbereiche sind menübasiert.
- Stufen 0–9 mit zinsfreier Finanzierung. Ab Stufe 3 bis 7 kommt je ein eigener Raum mit Wandfarbe und Möbelpositionen hinzu. Gemeinsame Raumgeometrie. Stufen 8 und 9 erweitern die Möbelkapazität.
- Ersetzt die entsprechenden offenen Punkte aus 0.2 teilweise. Weiter offen sind insbesondere eigenständige Hotelarchitektur, freies Terraforming, Online-Spiel, umfangreichere Kataloge und zusätzliche Festmechaniken. Tests für Migration, Konten, Zimmer, Landschaft, Tauchen, Empfang und Design in test.cjs und qa-voyages.cjs.
## 0.4.0 · Küstenflug
Neue Spiele starten im Terminal und erhalten ein Storyprofil. #reise nutzt einen zweiten lokalen Speicherplatz. Bestehende Spielstände ohne Profil behalten ihre bisherigen Funktionen. Die drei Küstenvarianten ändern Landschaftsmerkmale, die begehbare Grundkarte bleibt gleich. Beschleunigung betrifft die sichtbare Tageszeit. Kalenderaufträge und Ernte bleiben an reale Zeit gebunden.
Nach Zeltwahl Mira und Jori treffen, Apfel und Treibholz sammeln und am Kompass feiern. Werkbank und Turm öffnen danach. B.locks staffelt Archiv, Markt, Haus, Küche, Tauchen, Studio und Landschaft über die Turmaufgaben. Bewohner ziehen nach und nach ein. Tests in test.cjs und beiden Chrome-Skripten. Weitere Aufgaben vor allem eigenständige Inselgrundrisse, längere Kapitel mit Bauprojekten, echtes Terraforming und größere Kataloge.
