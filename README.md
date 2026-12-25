# Brecherkante

[**Spielen**](https://godmodeai2025.github.io/brecherkante/)

Auf der Flanke einer großen Welle zählt jeder gefahrene Meter. Der Abstand zur weißen Gischt ist deine Reserve. Eine Landung bringt 135 Punkte, jede halbe Drehung in der Luft weitere 55.

## Start und Steuerung

„Anpaddeln“ anklicken oder die Eingabetaste drücken. Für das Spiel genügen die Datei `index.html` und ein Browser mit WebGL 2. Beim Öffnen lädt der Browser Three.js 0.180.0 von jsDelivr. Modelle, Texturen und Ton entstehen im Browser.

- Links und rechts oder A und D lenken und drehen das Brett in der Luft. Nach rechts gewinnst du Vorsprung.
- Unten oder S zum Beschleunigen. Oben, W oder Leertaste bis zum Absprung halten.
- Mit gedrückter Maustaste in die gewünschte Richtung ziehen. Auf dem Handy links den Steuerkreis bewegen und rechts „Sprung“ halten.
- Mit P oder Escape pausieren oder weiterspielen. Der Lautsprecher schaltet den Ton um.

Bestleistung und Ton bleiben lokal im Browser.

## Bildvergleich

Die Sonne scheint durch die Kante. Hinter dem Brett klappt der Kamm ein, bei noch 5,7 Metern Vorsprung. Beide Aufnahmen zeigen denselben Spielschritt 76 bei gleicher Eingabe und 1152 × 648 Pixeln.

| Vorher | Nachher |
| --- | --- |
| [![Erste Fassung](bilder/vorher.jpg)](bilder/vorher.jpg) | [![Geprüfte Fassung](bilder/nachher.jpg)](bilder/nachher.jpg) |

### Erster Durchgang

1. Das Weiß links sah aus wie eine ebene Platte. Schatten unter der Lippe und gestaffelte Schaumwerte geben ihm Tiefe.
2. Die Berge standen fast direkt hinter dem Brett. Mehr Dunst und ein tieferer Horizont trennen die Küste von der Fahrspur.
3. Die Welle wirkte wie ein einzelner schmaler Hügel. Der Kamm ist breiter und rollt beim Brechen nach vorn.
4. Die helle Spiegelung überdeckte den Unterschied zwischen tiefem Wasser und Kamm. Das Blau unten ist jetzt dunkler.
5. Unten verschwand das Brett fast im Bildrand. Die Kamera blickt tiefer und weiter in die Fahrtrichtung.

### Drei weitere Durchgänge

**Runde 1**

- Die Reflexe am Fuß zerfielen in Dreiecke. Die benachbarten Flächen teilen jetzt ihre Normalen.
- Der Übergang zum flachen Meer hatte einen harten Knick. Die Höhe läuft dort mit einer sanften Kurve aus.
- Die Gischt hing über der Kante. Ein Teil der Tropfen fliegt vor den Schaum bis auf die Wasserfläche.

**Runde 2**

- Die linke Kante blieb zu regelmäßig. Sie bricht jetzt in unterschiedlich hohen Abschnitten.
- Die Spur bog fast rechtwinklig ab. Sie folgt gemittelten Positionen und wird in unterschiedlichem Maß breiter.
- Die Küste stand beim Fahren still. Sie verschiebt sich jetzt langsam mit der Strecke.

**Runde 3**

- Unten links schimmerte die zweite Wasserfläche durch. Sie liegt jetzt unter den tiefsten Tälern.
- Der Kamm ging im Himmel unter. Breiterer Schaum, einzelne Tropfen und helleres Gegenlicht betonen ihn.
- Die Wolken waren ein weißes Band. Ihre Unterseiten sind stärker und kühler abgetönt.

## Prüfung und Grenzen

Die Fahrt umfasst Beschleunigen, Absprung, Drehung, Landung, Einholen durch die Brandung, Pause und Neustart. Alle fünf Durchgänge endeten nach 103 Metern mit 348 Punkten. Für die erste Sichtung, die drei Verbesserungsrunden und die Schlusskontrolle entstanden je zwölf Bilder in Chrome, davon jeweils mindestens zwei im beschriebenen Moment. Die Bildfolge lässt sich mit Node.js, Playwright und installiertem Google Chrome erneut erzeugen. Der Test steuert den Animationstakt und verwendet die Eingaben des Spiels.

```sh
npm install --no-save --package-lock=false playwright
node test.cjs /tmp/brecherkante-bilder
```

Bei normalem Browser-Takt ergab die kurze Messung in Chrome auf einem Mac mit M5 Max 60 Bilder pro Sekunde bei 1440 × 810 Renderpixeln. 95 Prozent der Zeitabstände lagen bei höchstens 16,7 ms. Die Leistung auf anderen Geräten kann abweichen. Schmale Bildschirme und Touch wurden in Chrome emuliert. Die Welle verwendet ein bewegtes Gitter und kurze Sprühbahnen. Eine vollständige Flüssigkeitssimulation entfällt.

Das Brett folgt einer berechneten Wellenflanke. Die Gischt kann den kleinen Surfer gegen Ende kurz verdecken. Eine freie Fahrt weg von der Welle ist nicht vorgesehen.
