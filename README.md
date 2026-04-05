# 🎬 Cinematheque — Movie Watchlist

En fullstack webbapplikation för att hantera en personlig filmlista. Bygg med .NET 8 Web API (backend) och vanlig HTML/CSS/JavaScript (frontend) utan ramverk.

---

## Vad applikationen gör

Cinematheque låter dig:
- **Lägga till filmer** du vill se (titel, regissör, år, genre, anteckningar)
- **Markera filmer som sedda** och sätta ett betyg (1–5 stjärnor)
- **Redigera** befintliga filmer
- **Ta bort** filmer
- **Filtrera** på alla / osedda / sedda
- **Söka** på titel eller regissör

---

## Hur man kör projektet


### Backend

```bash
cd MovieWatchlist.API
dotnet restore
dotnet run
```

API:et startar på `http://localhost:5000`.  
Databasen (SQLite) skapas automatiskt vid första start med exempeldata.

> **Vill du använda SQL Server?**  
> Uppdatera `appsettings.json` → `ConnectionStrings:DefaultConnection` med en SQL Server connection string och byt `UseSqlite` mot `UseSqlServer` i `Program.cs`.

### Frontend

Öppna `frontend/index.html` direkt i webbläsaren, **eller** kör en lokal server:

```bash
cd frontend
npx serve .           # alternativ 1
python -m http.server # alternativ 2
```

Se till att `API_BASE` i `app.js` pekar på rätt port:
```js
const API_BASE = 'http://localhost:5000/api/movies';
```

---

## API-endpoints

| Metod  | URL                   | Beskrivning              |
|--------|-----------------------|--------------------------|
| GET    | `/api/movies`         | Hämta alla filmer        |
| GET    | `/api/movies/{id}`    | Hämta en film via ID     |
| POST   | `/api/movies`         | Skapa en ny film         |
| PUT    | `/api/movies/{id}`    | Uppdatera en film        |
| DELETE | `/api/movies/{id}`    | Ta bort en film          |

### Swagger UI
Tillgänglig i development-läge: `http://localhost:5000/swagger`

### Exempel: POST `/api/movies`
```json
{
  "title": "Blade Runner 2049",
  "director": "Denis Villeneuve",
  "year": 2017,
  "genre": "Sci-Fi",
  "notes": "Visuellt mästerverk"
}
```

### Exempel: PUT `/api/movies/1`
```json
{
  "title": "Blade Runner 2049",
  "director": "Denis Villeneuve",
  "year": 2017,
  "genre": "Sci-Fi",
  "notes": "Visuellt mästerverk",
  "isWatched": true,
  "rating": 5
}
```

---

## Hur frontend pratar med API:et

Frontend är skriven i vanilla JavaScript och kommunicerar med API:et via **`fetch()`**.

```
Knapptryck → validateForm() → apiFetch() → fetch(API_BASE + path, options)
                                           ↕ HTTP JSON
                          .NET Controller → Service → EF Core → SQLite
```

- **GET all**: körs vid sidladdning och renderar alla filmer som kort
- **POST**: formuläret valideras klientsidan, sedan skickas `CreateMovieDto` som JSON
- **PUT**: edit-läget fyller formuläret med befintlig data, spara skickar `UpdateMovieDto`
- **DELETE**: bekräftelsemodal visas, sedan DELETE-anrop
- Fel från API:et visas som toast-notiser (röd kantlinje)

---

## Projektstruktur

```
MovieWatchlist/
├── MovieWatchlist.API/
│   ├── Controllers/
│   │   └── MoviesController.cs      ← Tunna endpoints, delegerar till service
│   ├── Services/
│   │   ├── IMovieService.cs         ← Interface
│   │   └── MovieService.cs          ← All affärslogik + validering
│   ├── DTOs/
│   │   └── MovieDtos.cs             ← CreateMovieDto, UpdateMovieDto, MovieDto
│   ├── Models/
│   │   └── Movie.cs                 ← EF Core entity
│   ├── Data/
│   │   └── AppDbContext.cs          ← DbContext med seed-data
│   ├── Migrations/                  ← EF Core-migrationer
│   ├── Program.cs                   ← DI-registrering, CORS, middleware
│   └── appsettings.json
└── frontend/
    ├── index.html
    ├── style.css
    └── app.js
```

---

