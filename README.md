# The Math Challenge

Et browserbaseret talspil inspireret af den klassiske Countdown-talrunde. Projektet bruger kun HTML, CSS og JavaScript og kan derfor hostes gratis på GitHub Pages.

## Funktioner

- 10 runder med 30 sekunder pr. runde
- Valg af 0-4 store tal
- Mål mellem 100 og 999
- Klikbart regnestykke med validering
- Point: 10 for præcist, 7 inden for 5 og 5 inden for 10
- Indbygget solver, som viser den bedste løsning
- Lokal highscore i browseren
- Responsivt layout til mobil, tablet og computer

## Kør lokalt

Åbn `index.html` i en browser. Der kræves ingen installation.

## Udgiv på GitHub Pages

1. Opret et nyt offentligt repository på GitHub, fx `math-challenge`.
2. Upload filerne fra denne mappe til roden af repositoryet.
3. Åbn **Settings > Pages**.
4. Under **Build and deployment** vælger du **Deploy from a branch**.
5. Vælg branchen **main** og mappen **/(root)**, og tryk **Save**.
6. Efter få minutter viser GitHub adressen til spillet.

## Struktur

- `index.html` - skærme og indhold
- `style.css` - design og mobilvisning
- `game.js` - gameplay, timer, point og highscore
- `solver.js` - finder bedste mulige løsning

## Bemærkning

Dette er en selvstændig fan-inspireret implementering med eget navn og design. Den indeholder ikke logoer, grafik, musik eller andre officielle aktiver fra Channel 4 eller Countdown.
