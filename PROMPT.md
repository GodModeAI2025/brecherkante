# Projektauftrag für Brecherkante

## Spielidee und Umsetzung

1. Surf a wave as big as a house

Build me a 3D browser game where I surf a wave as big as a house.
What I do: I steer left and right on the face of the wave. Down makes me fast, up throws me over the top. In the air I can turn. If I am too slow, the wave catches me.
The moment: the wave stands behind me like a wall, light shines through the top of it, and it breaks right after I am gone.
The world: deep blue water, green mountains with a white beach far away, big summer clouds.
The size: the surfer is small, about 2% of the picture. That is what makes the wave big.
The water: long heavy waves and small fast ones on top. White foam on the crest, a white line behind the board that stays for some seconds, drops in the air.
The goal: stay in front of the white water. Points for long rides and for jumps.

How to build it:
- Make one page, index.html, in this folder. Use three.js from a CDN. Build every model, picture and sound in code. Nothing to download, nothing to pay for.
- Light comes first, and it fits the weather and the time of day: soft shadows, a real sky that also lights the world, fog that gets thicker far away, film colours and a little glow.
- Nothing may look like clean plastic. Every surface gets small bumps, dirt and a change of colour. No boxes and balls as bodies: round shapes that grow into each other, with joints that move.
- The camera follows softly, gets wider with speed and shakes for a moment on a hit.
- Sound from code: the thing we ride or hold, the wind, every hit.
- It starts with one click and shows the keys for a few seconds. It works with a keyboard and a mouse, and with a finger on a phone.
- 60 pictures a second on a normal laptop. Draw grass, trees and stones as instances, and lower the resolution if it gets slow.
- Now play it yourself. Open it in a hidden Chrome window, press the keys, take 12 screenshots from start to end, two of them exactly in the moment I described, and look at them. Name the three ugliest things and fix them. Do this three times.
- At the end tell me how to start the game and what is still weak.

## Ergänzender Grafikauftrag

17. Make my game look good

Make my browser game look much better. The game is in this folder.
What must stay: how it plays, the keys, the speed, the levels and all rules. Do not make the world bigger and do not add new modes.
First look: start the game, play it and take 12 screenshots. Write down the five things that make it look cheap, the worst first.
Then fix them in this order: light and shadows, the sky and the air far away, the surfaces, the colours of the picture, the camera. Small things like grass, dust and sparks come last.
Show me one picture from before and one from after, from the same place in the game.
If something would make the game slower than 60 pictures a second on a normal laptop, leave it out and tell me.

## Ergänzungen zum Einzelspiel

Veröffentliche das Spiel in einem eigenen öffentlichen Git-Repository mit GitHub Pages. Die gesamte Anwendung öffnet sich direkt als `index.html`. Behalte beim Verbessern der Grafik die ursprünglichen Regeln und Eingaben bei. Ergänze ausdrücklich den Online-Modus für zwei getrennte Geräte per Einladungslink.

Strecke, Sprünge und Drehungen ergeben Punkte. Die höhere Punktzahl gewinnt.

Prüfe vor eigener Physik, Gelände, Navigation oder Effekten geeignete Bibliotheken. Bewerte Jolt Physics, Godot, Terrain3D, Godot Voxel, Recast Navigation und Effekseer nach der konkreten Aufgabe und der Browserplattform. Nutze eine festgelegte Three.js-Fassung vom CDN und bette sie beim Bau mit der Lizenz ein. Die Entscheidung und ihre Kosten stehen im [Bauplan](docs/ARCHITEKTUR.md).

## Erkenntnisse aus den Proben

Ein regelmäßig abgetastetes Dreiecksnetz in Three.js und eine gemeinsame Profilfunktion halten Brett, Kamm und Gischt beieinander. Eine vollständige Flüssigkeitssimulation würde die vorgegebene Sprunghöhe vom Rechentakt abhängig machen.

- Das Weiß links sah aus wie eine ebene Platte. Schatten unter der Lippe und gestaffelte Schaumwerte geben ihm Tiefe.
- Die Berge standen fast direkt hinter dem Brett. Mehr Dunst und ein tieferer Horizont trennen die Küste von der Fahrspur.
- Die Welle wirkte wie ein einzelner schmaler Hügel. Der Kamm ist breiter und rollt beim Brechen nach vorn.
- Die helle Spiegelung überdeckte den Unterschied zwischen tiefem Wasser und Kamm. Das Blau unten ist jetzt dunkler.
- Unten verschwand das Brett fast im Bildrand. Die Kamera blickt tiefer und weiter in die Fahrtrichtung.

**Sichtung 1**

- Die Reflexe am Fuß zerfielen in Dreiecke. Die benachbarten Flächen teilen jetzt ihre Normalen.
- Der Übergang zum flachen Meer hatte einen harten Knick. Die Höhe läuft dort mit einer sanften Kurve aus.
- Die Gischt hing über der Kante. Ein Teil der Tropfen fliegt vor den Schaum bis auf die Wasserfläche.

**Sichtung 2**

- Die linke Kante blieb zu regelmäßig. Sie bricht jetzt in unterschiedlich hohen Abschnitten.
- Die Spur bog fast rechtwinklig ab. Sie folgt gemittelten Positionen und wird in unterschiedlichem Maß breiter.
- Die Küste stand beim Fahren still. Sie verschiebt sich jetzt langsam mit der Strecke.

**Sichtung 3**

- Unten links schimmerte die zweite Wasserfläche durch. Sie liegt jetzt unter den tiefsten Tälern.
- Der Kamm ging im Himmel unter. Breiterer Schaum, einzelne Tropfen und helleres Gegenlicht betonen ihn.
- Die Wolken waren ein weißes Band. Ihre Unterseiten sind stärker und kühler abgetönt.

## Erneute Abnahme

Die Fahrt umfasst Beschleunigen, Absprung, Drehung, Landung, Einholen durch die Brandung, Pause und Neustart. Alle fünf Durchgänge endeten nach 103 Metern mit 348 Punkten. Die Sonne scheint durch die Kante. Hinter dem Brett klappt der Kamm ein, bei noch 5,7 Metern Vorsprung. Prüfe den Vergleich bei identischer Eingabefolge. Miss die Bildrate mit laufender Uhr. Prüfe Start und Steuerung bei 320 Pixeln Breite, Hoch- und Querformat. Spiele zu zweit bis zur Wertung, trenne den Datenkanal und prüfe Wiederaufnahme und Revanche. Protokolliere, was wirklich auf Geräten und was in Browserprozessen geprüft wurde.

Das Brett folgt einer berechneten Wellenflanke. Die Gischt kann den kleinen Surfer gegen Ende kurz verdecken. Eine freie Fahrt weg von der Welle ist nicht vorgesehen.
