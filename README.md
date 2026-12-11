# Willow Bay · Die Abendfähre

[Im Browser spielen](https://faulixx11.github.io/Willow-Bay/)

Nach einem Sturm braucht die Bucht wieder ein Licht. Sammle zwei Stücke Treibholz und einen Kiesel, gehe zum Leuchtturm im Nordosten und sprich mit deinen Nachbarn. Die Karte zeigt die nächsten Ziele. Am südlichen Steg drückst du beim Anbeißen erneut die Aktionstaste. Der Markt hat eine gestreifte Markise. Die Werkbank steht südlich vom roten Haus.

WASD oder Pfeile bewegen die Figur. Shift beschleunigt, E interagiert, I öffnet die Tasche, M die Karte, Q und R drehen die Kamera. Auf dem Touchscreen gibt es einen virtuellen Stick und Schaltflächen. Möbel stellst du über die Tasche vor deiner Figur auf und kannst sie mit E wieder einpacken oder drehen.

Die Uhr folgt der Ortszeit. Im Inselmenü lassen sich Licht und Wetter einstellen. Standardmäßig ist das Tageslicht fest eingestellt. Automatisches Speichern erfolgt lokal im Browser. Sichere deinen Stand vor einem Gerätewechsel im Menü als JSON.

## Entwicklung

Für einen direkten Start genügt index.html mit den mitgelieferten Dateien und aktiviertem WebGL. Mit Node 22 und npm ci stehen npm run dev und die Browserprüfung node qa.cjs zur Verfügung. Die Browserprüfung setzt eine lokale Chrome-Installation unter Windows voraus. npm test prüft die Spielregeln. npm run build erzeugt die statischen Dateien in dist. GitHub Pages veröffentlicht den Projektstamm von main über den integrierten Pages-Workflow.

## Quellen

Three.js r160 wird lokal eingebunden. Die MIT-Lizenz steht in three-LICENSE.txt. Geometrie, Figuren, Texte und die synthetisch erzeugte Musik wurden für Willow Bay programmiert. Die Lizenz von Three.js gilt für die Bibliothek. Für die eigenen Inhalte wird hier keine zusätzliche Nutzungslizenz erteilt.
