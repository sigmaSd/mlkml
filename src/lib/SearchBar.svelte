<script lang="ts">
    import { searchTerm, currentFilter } from "./stores";
    import { debounce } from "./utils";

    let localSearchTerm = "";
    let activeFilter = "all";

    const filters = [
        { id: "all", label: "Tous" },
        { id: "Générique", label: "Génériques" },
        { id: "Princeps", label: "Princeps" },
        { id: "Vital", label: "Vital" },
        { id: "Essentiel", label: "Essentiel" },
    ];

    const debouncedSearch = debounce((value: string) => {
        searchTerm.set(value);
    }, 300);

    function handleInput(e: Event) {
        const target = e.target as HTMLInputElement;
        localSearchTerm = target.value;
        debouncedSearch(localSearchTerm);
    }

    function handleSearch() {
        searchTerm.set(localSearchTerm);
    }

    function handleKeypress(e: KeyboardEvent) {
        if (e.key === "Enter") {
            handleSearch();
        }
    }

    function setFilter(filterId: string) {
        activeFilter = filterId;
        currentFilter.set(filterId);
    }
</script>

<div class="search-section">
    <div class="search-bar">
        <input
            type="text"
            bind:value={localSearchTerm}
            on:input={handleInput}
            on:keypress={handleKeypress}
            placeholder="Rechercher par nom, DCI, laboratoire, classe thérapeutique..."
        />
        <button on:click={handleSearch}>🔍 Rechercher</button>
    </div>
    <div class="filter-chips">
        {#each filters as filter}
            <button
                class="chip"
                class:active={activeFilter === filter.id}
                on:click={() => setFilter(filter.id)}
            >
                {filter.label}
            </button>
        {/each}
    </div>
</div>

<style>
    .search-section {
        background: var(--bg-card);
        border-radius: 16px;
        padding: 25px;
        margin-bottom: 30px;
        box-shadow: 0 4px 20px var(--shadow);
    }

    .search-bar {
        display: flex;
        gap: 12px;
        margin-bottom: 20px;
    }

    input {
        flex: 1;
        padding: 14px 20px;
        border: 2px solid var(--border);
        border-radius: 12px;
        background: var(--bg-dark);
        color: var(--text-primary);
        font-size: 1rem;
        transition: all 0.2s ease;
    }

    input:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
    }

    button {
        padding: 14px 30px;
        background: linear-gradient(
            135deg,
            var(--primary) 0%,
            var(--primary-dark) 100%
        );
        color: white;
        border: none;
        border-radius: 12px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;
    }

    button:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
    }

    .filter-chips {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
    }

    .chip {
        padding: 8px 18px;
        background: var(--bg-dark);
        border: 2px solid var(--border);
        color: var(--text-secondary);
        border-radius: 20px;
        cursor: pointer;
        font-size: 0.9rem;
        font-weight: 500;
        transition: all 0.2s ease;
    }

    .chip:hover {
        background: var(--bg-hover);
        border-color: var(--primary);
        transform: translateY(0);
        box-shadow: none;
    }

    .chip.active {
        background: var(--primary);
        border-color: var(--primary);
        color: white;
    }

    @media (max-width: 768px) {
        .search-bar {
            flex-direction: column;
        }
    }
</style>
