<script lang="ts">
    import type { Medication } from "../types";
    import BackButton from "../components/BackButton.svelte";
    import DosageGroup from "../components/DosageGroup.svelte";

    export let dci: string;
    export let medications: Medication[];
    export let onBackClick: () => void;
    export let onMedicationClick: (med: Medication) => void;
    export let onClassClick: (className: string) => void;
</script>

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
            <div class="header-top">
                <div class="dci-title">
                    <span>🧬</span>
                    <span>{dci}</span>
                </div>
                <div class="dci-stats">
                    <span class="stat-badge">{medications.length} total</span>
                    {#if getTypeCount(medications, "Générique") > 0}
                        <span class="stat-badge">{getTypeCount(medications, "Générique")} gén.</span>
                    {/if}
                    {#if getTypeCount(medications, "Princeps") > 0}
                        <span class="stat-badge">{getTypeCount(medications, "Princeps")} princ.</span>
                    {/if}
                </div>
            </div>
            {#if getUniqueClasses(medications).length > 0}
                <div class="classification-inline">
                    {#each getUniqueClasses(medications) as classe}
                        <button class="class-tag" on:click={() => onClassClick(classe)}>{classe}</button>
                    {/each}
                    {#each getUniqueSousClasses(medications) as sousClasse}
                        <button class="class-tag subclass" on:click={() => onClassClick(sousClasse)}>{sousClasse}</button>
                    {/each}
                </div>
            {/if}
        </div>

        <div class="info-card">
            <div class="info-title">
                💊 Médicaments Disponibles ({medications.length})
            </div>
            {#each groupByDosage(medications) as [dosage, meds]}
                <DosageGroup {dosage} medications={meds} {onMedicationClick} />
            {/each}
        </div>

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
        border-radius: 12px;
        padding: 16px 20px;
        margin-bottom: 16px;
        border: 1px solid var(--border);
        box-shadow: 0 4px 12px var(--shadow);
    }

    .header-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
        margin-bottom: 12px;
    }

    .dci-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text-primary);
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .dci-stats {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }

    .stat-badge {
        background: var(--bg-dark);
        padding: 6px 12px;
        border-radius: 6px;
        border-left: 3px solid var(--primary);
        font-size: 0.85rem;
        color: var(--text-secondary);
        font-weight: 600;
    }

    .classification-inline {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }

    .info-card {
        background: var(--bg-card);
        border-radius: 12px;
        padding: 16px 20px;
        margin-bottom: 16px;
        border: 1px solid var(--border);
    }

    .info-title {
        font-size: 1rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .info-content {
        color: var(--text-secondary);
        line-height: 1.6;
        font-size: 0.95rem;
    }

    .class-tag {
        padding: 6px 12px;
        background: rgba(34, 197, 94, 0.15);
        border: 1px solid rgba(34, 197, 94, 0.3);
        border-radius: 6px;
        color: var(--primary);
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .class-tag:hover {
        background: rgba(34, 197, 94, 0.25);
        border-color: rgba(34, 197, 94, 0.5);
        transform: translateY(-1px);
    }

    .class-tag.subclass {
        background: rgba(59, 130, 246, 0.15);
        border-color: rgba(59, 130, 246, 0.3);
        color: var(--secondary);
    }

    .class-tag.subclass:hover {
        background: rgba(59, 130, 246, 0.25);
        border-color: rgba(59, 130, 246, 0.5);
    }

    @media (max-width: 768px) {
        .dci-title {
            font-size: 1.25rem;
        }

        .dci-header-card {
            padding: 12px 16px;
        }

        .info-card {
            padding: 12px 16px;
        }

        .header-top {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
        }

        .info-title {
            font-size: 0.95rem;
        }

        .info-content {
            font-size: 0.9rem;
        }
    }
</style>
