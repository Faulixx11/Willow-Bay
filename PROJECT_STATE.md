# Willow Bay · 0.2.0
Klassische lokale Skripte und Three.js r160. Einstieg index.html. Browserstand willow-bay:v1 mit Backup und JSON-Transfer. Sechs alte Beziehungseinträge werden beim Laden auf zwölf ergänzt. Neue Felder für Aussehen, Tagesauftrag, Ausflüge, Ernte und Möbelfarbe.

- logic.js verwaltet 90 Gegenstände, 12 Bewohner, 12 Turmaufgaben, 12 Bau- und 8 Kochrezepte. main.js verbindet Journal (J), Szenen, Inventar und Bedienung.
- calendar.js liefert vier Jahreszeiten, 24 Festzeiträume mit Lieferauftrag und Wettervorhersage nach lokaler Zeit. world.js wählt die Palette beim Start.
- voyages.js liefert drei Ausflugsziele nach Kapitel 6 bis 8 mit jeweils sechs täglichen Funden. Rückkehr über Steg oder Journal. Beim Laden beginnt man wieder im Dorf.
- Geprüft mit node test.cjs, node build.cjs, node qa.cjs und node qa-voyages.cjs (Chrome unter Windows, Desktop und simuliertes Mobilformat). Die Reiseprüfung setzt den Storyfortschritt gezielt. Kein Langzeittest oder Gerätebenchmark.
- Offen bleiben unter anderem zusätzliche Innenräume, freier Landschaftsbau, Designstudio, Hotel, Schwimmen, Online-Modus und tiefergehende Bewohnerpläne. Festtage teilen sich eine Auftragsmechanik. Nächster Schritt sind individuelle Festspiele und mehrstufige Museumsräume.
