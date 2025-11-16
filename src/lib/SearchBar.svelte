<script lang="ts">
    import { searchTerm } from "./stores";
    import { debounce } from "./utils";

    let localSearchTerm = "";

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
</script>

<div class="search-section">
    <div class="search-bar">
        <input
            type="text"
            bind:value={localSearchTerm}
            on:input={handleInput}
            on:keypress={handleKeypress}
            placeholder="Rechercher par nom, DCI, laboratoire, classe..."
        />
        <button on:click={handleSearch}>🔍</button>
    </div>
</div>

<style>
    .search-section {
        background: var(--bg-card);
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 16px;
        box-shadow: 0 2px 8px var(--shadow);
    }

    .search-bar {
        display: flex;
        gap: 8px;
    }

    input {
        flex: 1;
        padding: 10px 14px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--bg-dark);
        color: var(--text-primary);
        font-size: 0.95rem;
        transition: all 0.2s ease;
    }

    input::placeholder {
        color: var(--text-muted);
    }

    input:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.15);
    }

    button {
        padding: 10px 20px;
        background: linear-gradient(
            135deg,
            var(--primary) 0%,
            var(--primary-dark) 100%
        );
        color: white;
        border: none;
        border-radius: 8px;
        font-size: 1.1rem;
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;
    }

    button:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
    }

    button:active {
        transform: translateY(0);
    }

    @media (max-width: 768px) {
        .search-section {
            padding: 10px;
            margin-bottom: 12px;
        }

        input {
            font-size: 0.9rem;
            padding: 9px 12px;
        }

        button {
            padding: 9px 16px;
        }
    }
</style>
