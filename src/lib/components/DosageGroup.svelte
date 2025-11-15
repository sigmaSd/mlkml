<script lang="ts">
    import type { Medication } from "../types";

    export let dosage: string;
    export let medications: Medication[];
    export let onMedicationClick: (med: Medication) => void;
</script>

<div class="dosage-group">
    <div class="dosage-header">
        {dosage}
    </div>
    <div class="medications-table compact">
        <div class="med-table-header">
            <div>Produit</div>
            <div>Forme</div>
            <div>Format</div>
            <div>Fabricant</div>
            <div>CNAM</div>
            <div>A.P.</div>
            <div>Prix</div>
        </div>
        {#each medications as med}
            <div
                class="med-table-row"
                on:click={() => onMedicationClick(med)}
                on:keypress={(e) => e.key === "Enter" && onMedicationClick(med)}
                role="button"
                tabindex="0"
            >
                <div class="med-table-cell" data-label="Produit">
                    <div class="product-name">
                        {#if med["G/P/B"]}
                            <span
                                class="type-indicator {med[
                                    'G/P/B'
                                ].toLowerCase()}"
                            ></span>
                        {/if}
                        {med.Nom || "N/A"}
                    </div>
                </div>
                <div class="med-table-cell" data-label="Forme">
                    {med.Forme || "-"}
                </div>
                <div class="med-table-cell" data-label="Format">
                    {med.Présentation || "-"}
                </div>
                <div class="med-table-cell" data-label="Fabricant">
                    {med.Laboratoire || "-"}
                </div>
                <div class="med-table-cell centered" data-label="CNAM">
                    {med.VEIC || "-"}
                </div>
                <div class="med-table-cell centered" data-label="A.P.">-</div>
                <div class="med-table-cell price-cell" data-label="Prix">
                    {#if med.PrixPublic}
                        {med.PrixPublic.toFixed(3)}
                    {:else}
                        -
                    {/if}
                </div>
            </div>
        {/each}
    </div>
</div>

<style>
    .dosage-group {
        margin-bottom: 16px;
        border-radius: 6px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    }

    .dosage-header {
        background: linear-gradient(
            90deg,
            rgba(34, 197, 94, 0.9) 0%,
            rgba(22, 163, 74, 0.9) 100%
        );
        color: #ffffff;
        padding: 12px 16px;
        font-weight: 700;
        font-size: 0.85rem;
        text-align: center;
        margin-bottom: 0;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        border-top-left-radius: 6px;
        border-top-right-radius: 6px;
    }

    .medications-table.compact .med-table-header {
        display: grid;
        grid-template-columns: 2.5fr 0.8fr 1.2fr 1.5fr 0.7fr 0.6fr 0.9fr;
        gap: 12px;
        padding: 10px 16px;
        font-weight: 700;
        color: rgba(148, 163, 184, 0.8);
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        background: rgba(10, 13, 20, 0.8);
        border-radius: 0;
        margin-bottom: 0;
        border-bottom: 2px solid rgba(34, 197, 94, 0.2);
    }

    .medications-table.compact .med-table-row {
        display: grid;
        grid-template-columns: 2.5fr 0.8fr 1.2fr 1.5fr 0.7fr 0.6fr 0.9fr;
        gap: 12px;
        padding: 10px 16px;
        background: linear-gradient(
            135deg,
            rgba(17, 24, 39, 0.6),
            rgba(31, 41, 55, 0.5)
        );
        border-bottom: 1px solid rgba(34, 197, 94, 0.08);
        cursor: pointer;
        transition: all 0.15s ease;
        align-items: center;
        font-size: 0.85rem;
    }

    .medications-table.compact .med-table-row:last-child {
        border-bottom: none;
        border-bottom-left-radius: 6px;
        border-bottom-right-radius: 6px;
    }

    .medications-table.compact .med-table-row:hover {
        background: linear-gradient(
            135deg,
            rgba(34, 197, 94, 0.15),
            rgba(22, 163, 74, 0.15)
        );
        border-left: 3px solid var(--primary);
        padding-left: 13px;
    }

    .med-table-cell {
        color: var(--text-secondary);
        font-size: 0.85rem;
    }

    .medications-table.compact .med-table-cell.centered {
        text-align: center;
        justify-content: center;
    }

    .medications-table.compact .med-table-cell.price-cell {
        text-align: right;
        color: var(--text-primary);
        font-weight: 600;
    }

    .product-name {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--text-primary);
        font-weight: 600;
        font-size: 0.9rem;
    }

    .type-indicator {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        display: inline-block;
        flex-shrink: 0;
    }

    .type-indicator.générique {
        background-color: #22c55e;
    }

    .type-indicator.princeps {
        background-color: #3b82f6;
    }

    .type-indicator.biosimilaire {
        background-color: #10b981;
    }

    @media (max-width: 1400px) {
        .medications-table.compact .med-table-header,
        .medications-table.compact .med-table-row {
            grid-template-columns: 2fr 0.7fr 1fr 1.2fr 0.6fr 0.5fr 0.8fr;
            font-size: 0.8rem;
            gap: 8px;
        }
    }

    @media (max-width: 1024px) {
        .med-table-header {
            display: none;
        }

        .medications-table.compact .med-table-row {
            grid-template-columns: 1fr;
            gap: 8px;
            padding: 15px;
        }

        .med-table-cell {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .med-table-cell::before {
            content: attr(data-label);
            font-weight: 600;
            color: var(--text-primary);
            margin-right: 10px;
        }

        .med-table-cell.price-cell {
            text-align: left;
        }

        .product-name {
            flex-direction: column;
            align-items: flex-start;
        }
    }
</style>
