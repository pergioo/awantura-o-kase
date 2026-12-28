# Awantura o kasę

## Uruchomienie

1. Dodaj `.env`
   ```
   DATABASE_URL=file:../test.db
   ```
   `NEXT_PUBLIC_LOCALHOST=http://192.168.x.x` jest opcjonalne - domyślnie gra
   łączy się z tym samym hostem, z którego otwarto stronę.
2. `npm install`
3. `npm run prisma` (uruchom także po aktualizacji - doszły nowe kolumny w `Game`)
4. `npm run dev` lub `npm run devOnline` (dostęp z sieci lokalnej)

## Ekrany

- `/` - widok dla graczy (rzutnik/TV)
- `/admin` - panel prowadzącego
- `/database` - import pytań

Po odkryciu poprawnej odpowiedzi ekran graczy pokazuje krótką animację.
Przy włączonym ograniczeniu ruchu odpowiedź jest wyróżniana od razu.
