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
        border-radius: 10px;
        padding: 12px 16px;
        cursor: pointer;
        transition: all 0.2s ease;
        border: 1px solid var(--border);
    }

    .dci-result-card:hover {
        transform: translateY(-2px);
        border-color: var(--secondary);
        box-shadow: 0 4px 12px var(--shadow);
    }

    .dci-result-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 10px;
    }

    .dci-result-icon {
        font-size: 1.5rem;
        background: rgba(59, 130, 246, 0.15);
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
    }

    .dci-result-info {
        flex: 1;
    }

    .dci-result-name {
        font-size: 0.95rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 2px;
        line-height: 1.3;
    }

    .dci-result-count {
        font-size: 0.8rem;
        color: var(--text-muted);
    }

    .dci-result-meds {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
    }

    .dci-result-med {
        padding: 3px 10px;
        background: var(--bg-dark);
        border-radius: 6px;
        font-size: 0.8rem;
        color: var(--text-secondary);
    }

    .dci-result-med.more {
        color: var(--secondary);
        font-weight: 600;
    }

    @media (max-width: 768px) {
        .dci-result-card {
            padding: 10px 14px;
        }

        .dci-result-icon {
            width: 40px;
            height: 40px;
            font-size: 1.3rem;
        }

        .dci-result-name {
            font-size: 0.9rem;
        }

        .dci-result-count {
            font-size: 0.75rem;
        }

        .dci-result-med {
            font-size: 0.75rem;
            padding: 2px 8px;
        }
    }
</style>
