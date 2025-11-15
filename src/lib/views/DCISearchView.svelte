<script lang="ts">
    import type { Medication } from "../types";
    import DCICard from "../components/DCICard.svelte";
    import BackButton from "../components/BackButton.svelte";

    export let dciGroups: [string, Medication[]][];
    export let showBackButton: boolean = false;
    export let onDCIClick: (dci: string) => void;
    export let onBackClick: () => void;
</script>

<div class="dci-search-view">
    {#if showBackButton}
        <BackButton onClick={onBackClick} />
    {/if}

    <div class="medication-list">
        {#if dciGroups.length === 0}
            <div class="no-results">
                <div class="no-results-icon">🔍</div>
                <h3>Aucun résultat trouvé</h3>
                <p>Essayez de modifier votre recherche</p>
            </div>
        {:else}
            {#each dciGroups as [dci, meds]}
                <DCICard
                    {dci}
                    medications={meds}
                    onClick={() => onDCIClick(dci)}
                />
            {/each}
        {/if}
    </div>
</div>

<style>
    .dci-search-view {
        width: 100%;
    }

    .medication-list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 16px;
    }

    .no-results {
        grid-column: 1 / -1;
        text-align: center;
        padding: 60px 20px;
        color: var(--text-muted);
    }

    .no-results-icon {
        font-size: 4rem;
        margin-bottom: 20px;
    }

    .no-results h3 {
        color: var(--text-primary);
        margin-bottom: 10px;
    }

    .no-results p {
        color: var(--text-muted);
    }
</style>
