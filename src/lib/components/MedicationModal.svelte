<script lang="ts">
    import type { Medication } from "../types";
    import { formatExcelDate } from "../utils";

    export let medication: Medication | null;
    export let onClose: () => void;

    function handleEscape(e: KeyboardEvent) {
        if (e.key === "Escape") {
            onClose();
        }
    }
</script>

{#if medication}
    <div
        class="modal"
        on:click={onClose}
        on:keypress={handleEscape}
        role="button"
        tabindex="0"
    >
        <div
            class="modal-content"
            on:click|stopPropagation
            on:keypress|stopPropagation
            role="button"
            tabindex="0"
        >
            <span
                class="close"
                on:click={onClose}
                on:keypress={(e) => e.key === "Enter" && onClose()}
                role="button"
                tabindex="0">&times;</span
            >
            <div class="modal-body">
                <div class="modal-header">
                    <div class="modal-title">
                        {medication.Nom || "N/A"}
                    </div>
                    <div class="modal-subtitle">
                        {medication.Dosage || ""} - {medication.Forme || ""}
                    </div>
                    <div class="med-tags" style="margin-top: 10px;">
                        {#if medication["G/P/B"]}
                            <span
                                class="tag {medication['G/P/B'].toLowerCase()}"
                                >{medication["G/P/B"]}</span
                            >
                        {/if}
                        {#if medication.VEIC}
                            <span class="tag {medication.VEIC.toLowerCase()}"
                                >{medication.VEIC}</span
                            >
                        {/if}
                    </div>
                </div>

                <div class="detail-section">
                    <div class="section-title">📋 Informations Générales</div>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <div class="detail-label">DCI</div>
                            <div class="detail-value">
                                {medication.DCI || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Laboratoire</div>
                            <div class="detail-value">
                                {medication.Laboratoire || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Présentation</div>
                            <div class="detail-value">
                                {medication.Présentation || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">AMM</div>
                            <div class="detail-value">
                                {medication.AMM || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Date AMM</div>
                            <div class="detail-value">
                                {typeof medication["Date AMM"] === "number"
                                    ? formatExcelDate(medication["Date AMM"])
                                    : medication["Date AMM"] || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Tableau</div>
                            <div class="detail-value">
                                {medication.tableau || "N/A"}
                            </div>
                        </div>
                    </div>
                </div>

                {#if medication.PrixPublic || medication.TarifReference}
                    <div class="detail-section">
                        <div class="section-title">💰 Tarification</div>
                        <div class="detail-grid">
                            {#if medication.PrixPublic}
                                <div class="detail-item">
                                    <div class="detail-label">Prix Public</div>
                                    <div class="detail-value">
                                        <span class="price-highlight"
                                            >{medication.PrixPublic.toFixed(3)} DT</span
                                        >
                                    </div>
                                </div>
                            {/if}
                            {#if medication.TarifReference}
                                <div class="detail-item">
                                    <div class="detail-label">
                                        Tarif de Référence
                                    </div>
                                    <div class="detail-value">
                                        {medication.TarifReference.toFixed(3)} DT
                                    </div>
                                </div>
                            {/if}
                        </div>
                    </div>
                {/if}

                <div class="detail-section">
                    <div class="section-title">💊 Classe Thérapeutique</div>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <div class="detail-label">Classe</div>
                            <div class="detail-value">
                                {medication.Classe || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Sous-Classe</div>
                            <div class="detail-value">
                                {medication["Sous Classe"] || "N/A"}
                            </div>
                        </div>
                    </div>
                </div>

                {#if medication.Indications}
                    <div class="detail-section">
                        <div class="section-title">🏥 Indications</div>
                        <div class="indications-box">
                            <div class="indications-text">
                                {@html medication.Indications.replace(
                                    /\r\n/g,
                                    "<br>",
                                ).replace(/\n/g, "<br>")}
                            </div>
                        </div>
                    </div>
                {/if}
            </div>
        </div>
    </div>
{/if}

<style>
    .modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        backdrop-filter: blur(4px);
    }

    .modal-content {
        background: var(--bg-card);
        border-radius: 16px;
        max-width: 900px;
        width: 90%;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        border: 2px solid var(--border);
    }

    .close {
        position: absolute;
        top: 20px;
        right: 25px;
        font-size: 2rem;
        color: var(--text-muted);
        cursor: pointer;
        transition: all 0.2s ease;
        line-height: 1;
    }

    .close:hover {
        color: var(--danger);
    }

    .modal-body {
        padding: 35px;
    }

    .modal-header {
        margin-bottom: 25px;
        padding-bottom: 20px;
        border-bottom: 2px solid var(--border);
    }

    .modal-title {
        font-size: 1.8rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 8px;
    }

    .modal-subtitle {
        font-size: 1.1rem;
        color: var(--text-secondary);
    }

    .med-tags {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }

    .tag {
        padding: 6px 14px;
        border-radius: 16px;
        font-size: 0.85rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .tag.generique {
        background: rgba(34, 197, 94, 0.2);
        color: var(--primary);
    }

    .tag.princeps {
        background: rgba(59, 130, 246, 0.2);
        color: var(--secondary);
    }

    .tag.vital {
        background: rgba(244, 63, 94, 0.2);
        color: var(--danger);
    }

    .tag.essentiel {
        background: rgba(34, 197, 94, 0.2);
        color: var(--primary);
    }

    .detail-section {
        margin-bottom: 25px;
    }

    .section-title {
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--primary);
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .detail-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 15px;
    }

    .detail-item {
        background: var(--bg-dark);
        padding: 12px 16px;
        border-radius: 8px;
        border-left: 3px solid var(--primary);
    }

    .detail-label {
        font-size: 0.85rem;
        color: var(--text-muted);
        margin-bottom: 4px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .detail-value {
        font-size: 1rem;
        color: var(--text-primary);
        font-weight: 500;
    }

    .price-highlight {
        color: var(--secondary);
        font-weight: 700;
        font-size: 1.15rem;
    }

    .indications-box {
        background: var(--bg-dark);
        padding: 16px;
        border-radius: 8px;
        border-left: 3px solid var(--secondary);
    }

    .indications-text {
        color: var(--text-primary);
        line-height: 1.6;
        white-space: pre-wrap;
    }

    @media (max-width: 768px) {
        .modal-content {
            width: 95%;
            max-height: 95vh;
        }

        .modal-body {
            padding: 25px;
        }

        .detail-grid {
            grid-template-columns: 1fr;
        }
    }
</style>
