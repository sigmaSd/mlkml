<script lang="ts">
    import type { Medication } from "../types";
    import BackButton from "../components/BackButton.svelte";
    import DosageGroup from "../components/DosageGroup.svelte";

    export let dci: string;
    export let medications: Medication[];
    export let onBackClick: () => void;
    export let onMedicationClick: (med: Medication) => void;

    function getUniqueClasses(meds: Medication[]): string[] {
        return [...new Set(meds.map((m) => m.Classe).filter((c) => c))];
    }

    function getUniqueSousClasses(meds: Medication[]): string[] {
        return [...new Set(meds.map((m) => m["Sous Classe"]).filter((c) => c))];
    }

    function getFirstIndication(meds: Medication[]): string {
        const med = meds.find((m) => m.Indications && m.Indications.trim());
        return med?.Indications || "";
    }

    function getTypeCount(meds: Medication[], type: string): number {
        return meds.filter((m) => m["G/P/B"] === type).length;
    }

    function groupByDosage(meds: Medication[]): [string, Medication[]][] {
        const dosageMap: Record<string, Medication[]> = {};

        meds.forEach((med) => {
            let dosage = med.Dosage || "Non spécifié";
            dosage = dosage.trim().replace(/\s+/g, " ").toUpperCase();

            if (!dosageMap[dosage]) {
                dosageMap[dosage] = [];
            }
            dosageMap[dosage].push(med);
        });

        return Object.entries(dosageMap).sort((a, b) => {
            const numA = parseFloat(a[0]);
            const numB = parseFloat(b[0]);
            if (!isNaN(numA) && !isNaN(numB)) {
                return numA - numB;
            }
            return a[0].localeCompare(b[0]);
        });
    }
</script>

<div class="dci-detail-view">
    <BackButton onClick={onBackClick} />

    <div class="dci-page">
        <div class="dci-header-card">
            <div class="dci-title">
                <span>🧬</span>
                <span>{dci}</span>
            </div>
            <div class="dci-subtitle">
                Dénomination Commune Internationale (DCI)
            </div>
            <div class="dci-stats">
                <div class="stat-box">
                    <div class="stat-label">Total:</div>
                    <div class="stat-value">
                        {medications.length}
                    </div>
                </div>
                {#if getTypeCount(medications, "Générique") > 0}
                    <div class="stat-box">
                        <div class="stat-label">Génériques:</div>
                        <div class="stat-value">
                            {getTypeCount(medications, "Générique")}
                        </div>
                    </div>
                {/if}
                {#if getTypeCount(medications, "Princeps") > 0}
                    <div class="stat-box">
                        <div class="stat-label">Princeps:</div>
                        <div class="stat-value">
                            {getTypeCount(medications, "Princeps")}
                        </div>
                    </div>
                {/if}
            </div>
        </div>

        <div class="info-card">
            <div class="info-title">
                💊 Médicaments Disponibles ({medications.length})
            </div>
            {#each groupByDosage(medications) as [dosage, meds]}
                <DosageGroup {dosage} medications={meds} {onMedicationClick} />
            {/each}
        </div>

        {#if getUniqueClasses(medications).length > 0}
            <div class="info-card">
                <div class="info-title">🏥 Classification Thérapeutique</div>
                <div class="classification-tags">
                    {#each getUniqueClasses(medications) as classe}
                        <span class="class-tag">{classe}</span>
                    {/each}
                    {#each getUniqueSousClasses(medications) as sousClasse}
                        <span class="class-tag">{sousClasse}</span>
                    {/each}
                </div>
            </div>
        {/if}

        {#if getFirstIndication(medications)}
            <div class="info-card">
                <div class="info-title">📖 Indications Thérapeutiques</div>
                <div class="info-content">
                    {@html getFirstIndication(medications)
                        .replace(/\r\n/g, "<br>")
                        .replace(/\n/g, "<br>")}
                </div>
            </div>
        {/if}
    </div>
</div>

<style>
    .dci-detail-view {
        width: 100%;
    }

    .dci-page {
        width: 100%;
    }

    .dci-header-card {
        background: linear-gradient(135deg, var(--bg-card), var(--bg-hover));
        border-radius: 16px;
        padding: 30px;
        margin-bottom: 25px;
        border: 2px solid var(--border);
        box-shadow: 0 8px 24px var(--shadow);
    }

    .dci-title {
        font-size: 2rem;
        font-weight: 700;
        color: var(--text-primary);
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;
    }

    .dci-subtitle {
        color: var(--text-muted);
        font-size: 0.95rem;
        margin-bottom: 20px;
    }

    .dci-stats {
        display: flex;
        gap: 20px;
        flex-wrap: wrap;
    }

    .stat-box {
        background: var(--bg-dark);
        padding: 15px 25px;
        border-radius: 12px;
        border-left: 4px solid var(--primary);
    }

    .stat-label {
        font-size: 0.85rem;
        color: var(--text-muted);
    }

    .stat-value {
        font-size: 1.8rem;
        font-weight: 700;
        color: var(--secondary);
    }

    .info-card {
        background: var(--bg-card);
        border-radius: 12px;
        padding: 25px;
        margin-bottom: 20px;
        border: 2px solid var(--border);
    }

    .info-title {
        font-size: 1.2rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 15px;
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .info-content {
        color: var(--text-secondary);
        line-height: 1.8;
    }

    .classification-tags {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
    }

    .class-tag {
        padding: 8px 16px;
        background: rgba(34, 197, 94, 0.2);
        border: 1px solid rgba(34, 197, 94, 0.4);
        border-radius: 20px;
        color: var(--primary);
        font-size: 0.9rem;
        font-weight: 600;
    }

    @media (max-width: 768px) {
        .dci-title {
            font-size: 1.5rem;
        }

        .dci-header-card {
            padding: 20px;
        }

        .info-card {
            padding: 20px;
        }
    }
</style>
