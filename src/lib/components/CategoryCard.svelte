<script lang="ts">
    import type { Medication } from "../types";

    export let className: string;
    export let medications: Medication[];
    export let onClick: () => void;
</script>

<div
    class="category-card"
    on:click={onClick}
    on:keypress={(e) => e.key === "Enter" && onClick()}
    role="button"
    tabindex="0"
>
    <div class="category-header">
        <div class="category-icon">💊</div>
        <div class="category-info">
            <div class="category-name">{className}</div>
            <div class="category-count">
                {medications.length} médicament{medications.length > 1
                    ? "s"
                    : ""}
            </div>
        </div>
    </div>
    <div class="category-examples">
        {#each medications.slice(0, 3) as med}
            <span class="example-med">{med.DCI || med.Nom}</span>
        {/each}
        {#if medications.length > 3}
            <span class="example-med more"
                >+{medications.length - 3} autres</span
            >
        {/if}
    </div>
</div>

<style>
    .category-card {
        background: var(--bg-card);
        border-radius: 12px;
        padding: 20px;
        cursor: pointer;
        transition: all 0.2s ease;
        border: 2px solid transparent;
    }

    .category-card:hover {
        transform: translateY(-4px);
        border-color: var(--primary);
        box-shadow: 0 8px 24px var(--shadow);
    }

    .category-header {
        display: flex;
        align-items: center;
        gap: 15px;
        margin-bottom: 15px;
    }

    .category-icon {
        font-size: 2rem;
        background: rgba(34, 197, 94, 0.2);
        width: 60px;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
    }

    .category-info {
        flex: 1;
    }

    .category-name {
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 4px;
    }

    .category-count {
        font-size: 0.9rem;
        color: var(--text-muted);
    }

    .category-examples {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }

    .example-med {
        padding: 4px 12px;
        background: var(--bg-dark);
        border-radius: 12px;
        font-size: 0.85rem;
        color: var(--text-secondary);
    }

    .example-med.more {
        color: var(--primary);
        font-weight: 600;
    }
</style>
