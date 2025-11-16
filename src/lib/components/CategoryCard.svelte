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
        border-radius: 10px;
        padding: 12px 16px;
        cursor: pointer;
        transition: all 0.2s ease;
        border: 1px solid var(--border);
    }

    .category-card:hover {
        transform: translateY(-2px);
        border-color: var(--primary);
        box-shadow: 0 4px 12px var(--shadow);
    }

    .category-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 10px;
    }

    .category-icon {
        font-size: 1.5rem;
        background: rgba(34, 197, 94, 0.15);
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
    }

    .category-info {
        flex: 1;
    }

    .category-name {
        font-size: 0.95rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 2px;
        line-height: 1.3;
    }

    .category-count {
        font-size: 0.8rem;
        color: var(--text-muted);
    }

    .category-examples {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
    }

    .example-med {
        padding: 3px 10px;
        background: var(--bg-dark);
        border-radius: 6px;
        font-size: 0.8rem;
        color: var(--text-secondary);
    }

    .example-med.more {
        color: var(--primary);
        font-weight: 600;
    }

    @media (max-width: 768px) {
        .category-card {
            padding: 10px 14px;
        }

        .category-icon {
            width: 40px;
            height: 40px;
            font-size: 1.3rem;
        }

        .category-name {
            font-size: 0.9rem;
        }

        .category-count {
            font-size: 0.75rem;
        }

        .example-med {
            font-size: 0.75rem;
            padding: 2px 8px;
        }
    }
</style>
