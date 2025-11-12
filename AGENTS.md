# AGENTS.md - MedBase Project Context

## Project Overview
**MedBase** - A web-based medication database browser for Tunisian pharmaceutical data.

Built with: Svelte + Vite + TypeScript (migrated from vanilla JS)
Data source: Excel files (`liste_amm.xls`) containing medication authorization data

## Key Architecture Decisions

### 1. Migration to Svelte (Nov 12, 2024)
- **Why**: Originally built as vanilla HTML/JS/CSS, migrated to Svelte+Vite for better state management and component architecture

### 2. Data Structure
- **Source**: `liste_amm.xls` - Contains ~thousands of medication records
- **Key fields**: Nom, Dosage, Forme, DCI, Classe, Laboratoire, Indications, G/P/B (Générique/Princeps/Biosimilaire), VEIC
- **Loading**: Client-side using SheetJS (xlsx library) to parse Excel files in browser
- **No backend needed**: Fully static site with client-side data processing

### 3. View Hierarchy (Critical!)
The app has 3 main views with specific navigation flow:
1. **Categories View** - Groups medications by therapeutic class (Classe)
2. **DCI Search View** - Shows unique DCI (active ingredients) grouped, NOT individual medications
3. **DCI Detail Page** - Shows all medications containing a specific DCI

**Critical reactive statement bug fix**: The reactive statement `$: { if ($searchTerm.trim()) currentView.set("dci-search") }` was overriding manual navigation. Fixed by adding condition: `if ($currentView !== "dci")` to prevent forcing view back when viewing DCI details.

### 4. Search Philosophy
- **Search shows DCIs, not medications**: Prevents duplicate results (e.g., "ACTOPRIL" shown once, not 5 times for each brand)
- **Category view also shows DCIs**: Click a therapeutic class → see unique DCIs in that class
- **Performance**: Only 50 medications per page when needed, but DCI pages show all in table format

### 5. UI/UX Patterns
- **Dark theme**: `--bg-dark: #0f172a`, gradient backgrounds
- **Colors**: Primary (indigo), Secondary (green), Accent (orange), Danger (red)
- **Animations**: 0.2s transitions (originally 0.3s, reduced for performance)
- **Layout**: Full width usage, responsive grid with `auto-fit` not `auto-fill` (fixes single-item width issue)

## Component Structure (Svelte)

```
src/
  ├── App.svelte              # Main app with all view logic
  ├── lib/
  │   ├── Header.svelte       # Top banner
  │   ├── SearchBar.svelte    # Search input + filter chips
  │   ├── types.ts            # TypeScript interfaces
  │   ├── stores.ts           # Svelte stores for global state
  │   ├── dataLoader.ts       # Excel file loading/parsing
  │   └── utils.ts            # Debounce, date formatting, grouping
  └── app.css                 # Global styles
```

## Key File Locations

### Data Files
- `/public/liste_amm.xls` - Main medication database
- `/public/liste_med_prix.xls` - Price data (planned integration)

## Non-Obvious Behaviors

### 1. Excel Date Handling
Excel stores dates as numbers (days since 1900-01-01). Must convert: `(excelDate - 25569) * 86400 * 1000`

### 2. DCI Grouping
Many medications share the same DCI (active ingredient). Example:
- DCI: "CAPTOPRIL"
- Medications: ACTOPRIL 25mg, ACTOPRIL 50mg, CAPRIL 25mg, etc.

### 3. Back Button Navigation
Uses a navigation stack to track: Categories → Category DCIs → DCI Detail
Must be cleared on new search to prevent broken navigation.

### 4. Single Indication Display
Multiple medications with same DCI often have identical indications. We only show the first non-empty one to avoid repetition.

### 5. Table vs Cards
- **Categories/DCI Search**: Card layout for browsing
- **DCI Detail medications list**: Table format for scanning many items
- **Mobile**: Table becomes stacked cards with data labels

## Current State (Nov 12, 2024)

### ✅ Working
- Categories view with therapeutic classes
- DCI search results (no duplicates)
- DCI detail page with medication table
- Search with debouncing (300ms)
- Filters (Tous, Génériques, Princeps, Vital, Essentiel)
- Modal for individual medication details
- Back button navigation
- Responsive design
- Full-width layout optimization

### 🚧 In Progress
- None - base features complete

### 📋 Planned
- Price data integration from `liste_med_prix.xls`
- Display "Prix Public" when available
- Possibly more XLS files with additional data

## Integration Points

### SheetJS (xlsx)
- Loaded via CDN in vanilla version
- npm package in Svelte: `npm:xlsx@0.18.5`
- Usage: `XLSX.read(arrayBuffer)` → parse to JSON

### Vite + Svelte
- Dev server: `deno task dev`
- Build: `deno task build`
- Preview: `deno task preview`

## Known Issues & Gotchas

1. **Reactive statement override**: Always check if manual view changes might conflict with reactive search logic
2. **Back button duplication**: Must remove all existing back buttons before adding new one
3. **Grid layout**: Use `auto-fit` not `auto-fill` for proper single-item stretching
4. **Pagination interference**: Don't show pagination on DCI detail page (table shows all)
5. **Search term persistence**: Clear search term when returning to categories

## Performance Notes

- **Initial load**: ~2-3 seconds to parse Excel file with 5000+ medications
- **Search**: Debounced to 300ms, filters array of objects in memory
- **No lag**: Removed all medications from pagination on DCI page, show all in table instead
- **Animation speed**: 0.2s is optimal (0.3s felt sluggish)

## Important Conventions

- **French UI**: All labels in French (Rechercher, Retour, etc.)
- **DCI uppercase comparison**: Always use `.toUpperCase()` when matching DCIs
- **Type safety**: Use TypeScript interfaces from `types.ts`
- **Store updates**: Use `.set()` or `.update()` for Svelte stores
- **Kebab-case CSS**: All CSS class names use kebab-case

---

**Last Updated**: Nov 12, 2024
**Active Branch**: main
**Status**: Core features complete, ready for price data integration
