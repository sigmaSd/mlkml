<script lang="ts">
    import type { Medication } from "../types";

    export let dci: string;
    export let medications: Medication[];
    export let onClick: () => void;
</script>

<div
    class="dci-result-card"
    on:click={onClick}
    on:keypress={(e) => e.key === "Enter" && onClick()}
    role="button"
    tabindex="0"
>
    <div class="dci-result-header">
        <div class="dci-result-icon">🧬</div>
        <div class="dci-result-info">
            <div class="dci-result-name">{dci}</div>
            <div class="dci-result-count">
                {medications.length} médicament{medications.length > 1
                    ? "s"
                    : ""} disponible{medications.length > 1 ? "s" : ""}
            </div>
        </div>
    </div>
    <div class="dci-result-meds">
        {#each medications.slice(0, 4) as med}
            <span class="dci-result-med">{med.Nom}</span>
        {/each}
        {#if medications.length > 4}
            <span class="dci-result-med more"
                >+{medications.length - 4} autres</span
            >
        {/if}
    </div>
</div>

<style>
    .dci-result-card {
        background: var(--bg-card);
        border-radius: 12px;
        padding: 20px;
        cursor: pointer;
        transition: all 0.2s ease;
        border: 2px solid transparent;
    }

    .dci-result-card:hover {
        transform: translateY(-4px);
        border-color: var(--secondary);
        box-shadow: 0 8px 24px var(--shadow);
    }

    .dci-result-header {
        display: flex;
        align-items: center;
        gap: 15px;
        margin-bottom: 15px;
    }

    .dci-result-icon {
        font-size: 2rem;
        background: rgba(59, 130, 246, 0.2);
        width: 60px;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
    }

    .dci-result-info {
        flex: 1;
    }

    .dci-result-name {
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 4px;
    }

    .dci-result-count {
        font-size: 0.9rem;
        color: var(--text-muted);
    }

    .dci-result-meds {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }

    .dci-result-med {
        padding: 4px 12px;
        background: var(--bg-dark);
        border-radius: 12px;
        font-size: 0.85rem;
        color: var(--text-secondary);
    }

    .dci-result-med.more {
        color: var(--secondary);
        font-weight: 600;
    }
</style>
