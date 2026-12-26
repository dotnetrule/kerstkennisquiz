# kerstkennisquiz

Quizkaarten voor een quizmaster: de speler kiest een thema en een nummer, jij leest de vraag voor.
De kaart met het vraagteken kiest een willekeurige vraag die nog niet gespeeld is.
Met 'Toon antwoord' markeer je het juiste antwoord op de kaart; 'Antwoord verbergen' haalt de markering weer weg.
Onder een getoond antwoord staat een link naar Wikipedia (of Wiktionary bij Engels) om het na te kijken.
Een kaart wordt pas doorgestreept als het antwoord getoond is.

```sh
npm install
npm run dev    # ook bereikbaar op je telefoon via het netwerkadres
npm test       # controleert de vragen
npm run build  # statische site in dist/
```

Vragen staan in `src/questions.js`.
