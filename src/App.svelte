<script lang="ts">
    import { onMount } from "svelte";
    import {
        loadMedicationData,
        loadPriceData,
        mergePriceData,
        searchMedications,
        applyFilter,
    } from "./lib/dataLoader";
    import {
        allMedications,
        filteredMedications,
        currentView,
        searchTerm,
        currentFilter,
        currentDCI,
        isLoading,
        navigationStack,
        priceData,
    } from "./lib/stores";
    import { groupByDCI, groupByClass, formatExcelDate } from "./lib/utils";
    import Header from "./lib/Header.svelte";
    import SearchBar from "./lib/SearchBar.svelte";
    import type { Medication } from "./lib/types";

    let resultCount = 0;
    let categories: [string, Medication[]][] = [];
    let dciGroups: [string, Medication[]][] = [];
    let selectedDCI: string | null = null;
    let dciMedications: Medication[] = [];
    let showModal = false;
    let modalMedication: Medication | null = null;

    $: {
        resultCount = $filteredMedications.length;
    }

    $: {
        // When search term or filter changes
        let filtered = searchMedications($searchTerm, $allMedications);
        filtered = applyFilter(filtered, $currentFilter);

        if ($searchTerm.trim()) {
            // Always switch to search view and clear navigation stack when searching
            currentView.set("dci-search");
            navigationStack.set([]);
            dciGroups = groupByDCI(filtered);
        } else if ($currentView === "categories") {
            categories = groupByClass($allMedications);
        }

        filteredMedications.set(filtered);
    }

    onMount(async () => {
        await loadMedicationData();
        await loadPriceData();

        // Merge price data with medications
        const mergedMeds = mergePriceData($allMedications, $priceData);
        allMedications.set(mergedMeds);

        categories = groupByClass($allMedications);
    });

    function showCategories() {
        currentView.set("categories");
        searchTerm.set("");
        navigationStack.set([]);
        categories = groupByClass($allMedications);
    }

    function showCategoryDCIs(className: string) {
        searchTerm.set(""); // Clear search when navigating to category
        currentView.set("dci-search");
        const categoryMeds = $allMedications.filter(
            (med) => (med.Classe || "Non classifié") === className,
        );
        dciGroups = groupByDCI(categoryMeds);
        navigationStack.update((stack) => [
            ...stack,
            { view: "category", className },
        ]);
    }

    function showDCIPage(dci: string) {
        searchTerm.set(""); // Clear search to prevent reactive statement override
        currentView.set("dci");
        selectedDCI = dci;
        dciMedications = $allMedications.filter(
            (med) => med.DCI && med.DCI.toUpperCase() === dci.toUpperCase(),
        );
        currentDCI.set(dci);
        navigationStack.update((stack) => [...stack, { view: "dci", dci }]);
    }

    function goBack() {
        navigationStack.update((stack) => {
            stack.pop();
            return stack;
        });

        if ($navigationStack.length === 0) {
            showCategories();
        } else {
            const prev = $navigationStack[$navigationStack.length - 1];
            if (prev.view === "category" && prev.className) {
                showCategoryDCIs(prev.className);
            } else if (prev.view === "dci" && prev.dci) {
                showDCIPage(prev.dci);
            }
        }
    }

    function openModal(med: Medication) {
        modalMedication = med;
        showModal = true;
    }

    function closeModal() {
        showModal = false;
        modalMedication = null;
    }

    function getUniqueClasses(meds: Medication[]) {
        return [...new Set(meds.map((m) => m.Classe).filter((c) => c))];
    }

    function getUniqueSousClasses(meds: Medication[]) {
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
            // Normalize dosage: trim, remove extra spaces, convert to uppercase for consistency
            let dosage = med.Dosage || "Non spécifié";
            dosage = dosage.trim().replace(/\s+/g, " ").toUpperCase();

            if (!dosageMap[dosage]) {
                dosageMap[dosage] = [];
            }
            dosageMap[dosage].push(med);
        });

        return Object.entries(dosageMap).sort((a, b) => {
            // Sort by dosage value if possible
            const numA = parseFloat(a[0]);
            const numB = parseFloat(b[0]);
            if (!isNaN(numA) && !isNaN(numB)) {
                return numA - numB;
            }
            return a[0].localeCompare(b[0]);
        });
    }
</script>

<div class="container">
    <Header />
    <SearchBar />

    <div class="results-info">
        <span id="resultsCount">
            {#if $isLoading}
                Chargement des données...
            {:else if $currentView === "categories"}
                {categories.length} catégories • {$allMedications.length} médicaments
                au total
            {:else if $currentView === "dci-search"}
                {dciGroups.length} DCI trouvé{dciGroups.length > 1 ? "s" : ""} •
                {resultCount} médicaments
            {:else if $currentView === "dci"}
                {dciMedications.length} médicament{dciMedications.length > 1
                    ? "s"
                    : ""} • DCI: {selectedDCI}
            {/if}
        </span>
    </div>

    <div class="content">
        {#if $isLoading}
            <div class="loading">Chargement des données...</div>
        {:else if $currentView === "categories"}
            <!-- Categories View -->
            <div class="medication-list">
                {#each categories as [className, meds]}
                    <div
                        class="category-card"
                        on:click={() => showCategoryDCIs(className)}
                        on:keypress={(e) =>
                            e.key === "Enter" && showCategoryDCIs(className)}
                        role="button"
                        tabindex="0"
                    >
                        <div class="category-header">
                            <div class="category-icon">💊</div>
                            <div class="category-info">
                                <div class="category-name">{className}</div>
                                <div class="category-count">
                                    {meds.length} médicament{meds.length > 1
                                        ? "s"
                                        : ""}
                                </div>
                            </div>
                        </div>
                        <div class="category-examples">
                            {#each meds.slice(0, 3) as med}
                                <span class="example-med">{med.Nom}</span>
                            {/each}
                            {#if meds.length > 3}
                                <span class="example-med"
                                    >+{meds.length - 3} autres</span
                                >
                            {/if}
                        </div>
                    </div>
                {/each}
            </div>
        {:else if $currentView === "dci-search"}
            <!-- DCI Search Results -->
            {#if $navigationStack.length > 0 || $searchTerm.trim()}
                <button class="back-button" on:click={goBack}>← Retour</button>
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
                        <div
                            class="dci-result-card"
                            on:click={() => showDCIPage(dci)}
                            on:keypress={(e) =>
                                e.key === "Enter" && showDCIPage(dci)}
                            role="button"
                            tabindex="0"
                        >
                            <div class="dci-result-header">
                                <div class="dci-result-icon">🧬</div>
                                <div class="dci-result-info">
                                    <div class="dci-result-name">{dci}</div>
                                    <div class="dci-result-count">
                                        {meds.length} médicament{meds.length > 1
                                            ? "s"
                                            : ""} disponible{meds.length > 1
                                            ? "s"
                                            : ""}
                                    </div>
                                </div>
                            </div>
                            <div class="dci-result-meds">
                                {#each meds.slice(0, 4) as med}
                                    <span class="dci-result-med">{med.Nom}</span
                                    >
                                {/each}
                                {#if meds.length > 4}
                                    <span class="dci-result-med"
                                        >+{meds.length - 4} autres</span
                                    >
                                {/if}
                            </div>
                        </div>
                    {/each}
                {/if}
            </div>
        {:else if $currentView === "dci" && selectedDCI}
            <!-- DCI Detail Page -->
            <button class="back-button" on:click={goBack}>← Retour</button>
            <div class="dci-page">
                <div class="dci-header-card">
                    <div class="dci-title">
                        <span>🧬</span>
                        <span>{selectedDCI}</span>
                    </div>
                    <div class="dci-subtitle">
                        Dénomination Commune Internationale
                    </div>
                    <div class="dci-stats">
                        <div class="stat-box">
                            <div class="stat-label">Total:</div>
                            <div class="stat-value">
                                {dciMedications.length}
                            </div>
                        </div>
                        {#if getTypeCount(dciMedications, "Générique") > 0}
                            <div class="stat-box">
                                <div class="stat-label">Génériques:</div>
                                <div class="stat-value">
                                    {getTypeCount(dciMedications, "Générique")}
                                </div>
                            </div>
                        {/if}
                        {#if getTypeCount(dciMedications, "Princeps") > 0}
                            <div class="stat-box">
                                <div class="stat-label">Princeps:</div>
                                <div class="stat-value">
                                    {getTypeCount(dciMedications, "Princeps")}
                                </div>
                            </div>
                        {/if}
                    </div>
                </div>

                <div class="info-card">
                    <div class="info-title">
                        💊 Médicaments Disponibles ({dciMedications.length})
                    </div>
                    {#each groupByDosage(dciMedications) as [dosage, meds]}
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
                                {#each meds as med}
                                    <div
                                        class="med-table-row"
                                        on:click={() => openModal(med)}
                                        on:keypress={(e) =>
                                            e.key === "Enter" && openModal(med)}
                                        role="button"
                                        tabindex="0"
                                    >
                                        <div
                                            class="med-table-cell"
                                            data-label="Produit"
                                        >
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
                                        <div
                                            class="med-table-cell"
                                            data-label="Forme"
                                        >
                                            {med.Forme || "-"}
                                        </div>
                                        <div
                                            class="med-table-cell"
                                            data-label="Format"
                                        >
                                            {med.Présentation || "-"}
                                        </div>
                                        <div
                                            class="med-table-cell"
                                            data-label="Fabricant"
                                        >
                                            {med.Laboratoire || "-"}
                                        </div>
                                        <div
                                            class="med-table-cell centered"
                                            data-label="CNAM"
                                        >
                                            {med.VEIC || "-"}
                                        </div>
                                        <div
                                            class="med-table-cell centered"
                                            data-label="A.P."
                                        >
                                            -
                                        </div>
                                        <div
                                            class="med-table-cell price-cell"
                                            data-label="Prix"
                                        >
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
                    {/each}
                </div>

                {#if getUniqueClasses(dciMedications).length > 0}
                    <div class="info-card">
                        <div class="info-title">
                            💊 Classification Thérapeutique
                        </div>
                        <div class="classification-tags">
                            {#each getUniqueClasses(dciMedications) as classe}
                                <span class="class-tag">{classe}</span>
                            {/each}
                            {#each getUniqueSousClasses(dciMedications) as sousClasse}
                                <span class="class-tag">{sousClasse}</span>
                            {/each}
                        </div>
                    </div>
                {/if}

                {#if getFirstIndication(dciMedications)}
                    <div class="info-card">
                        <div class="info-title">
                            🏥 Indications Thérapeutiques
                        </div>
                        <div class="info-content">
                            {@html getFirstIndication(dciMedications)
                                .replace(/\r\n/g, "<br>")
                                .replace(/\n/g, "<br>")}
                        </div>
                    </div>
                {/if}
            </div>
        {/if}
    </div>
</div>

<!-- Modal -->
{#if showModal && modalMedication}
    <div
        class="modal"
        on:click={closeModal}
        on:keypress={(e) => e.key === "Escape" && closeModal()}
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
                on:click={closeModal}
                on:keypress={(e) => e.key === "Enter" && closeModal()}
                role="button"
                tabindex="0">&times;</span
            >
            <div class="modal-body">
                <div class="modal-header">
                    <div class="modal-title">
                        {modalMedication.Nom || "N/A"}
                    </div>
                    <div class="modal-subtitle">
                        {modalMedication.Dosage || ""} - {modalMedication.Forme ||
                            ""}
                    </div>
                    <div class="med-tags" style="margin-top: 10px;">
                        {#if modalMedication["G/P/B"]}
                            <span
                                class="tag {modalMedication[
                                    'G/P/B'
                                ].toLowerCase()}"
                                >{modalMedication["G/P/B"]}</span
                            >
                        {/if}
                        {#if modalMedication.VEIC}
                            <span
                                class="tag {modalMedication.VEIC.toLowerCase()}"
                                >{modalMedication.VEIC}</span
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
                                {modalMedication.DCI || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Laboratoire</div>
                            <div class="detail-value">
                                {modalMedication.Laboratoire || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Présentation</div>
                            <div class="detail-value">
                                {modalMedication.Présentation || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">AMM</div>
                            <div class="detail-value">
                                {modalMedication.AMM || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Date AMM</div>
                            <div class="detail-value">
                                {typeof modalMedication["Date AMM"] === "number"
                                    ? formatExcelDate(
                                          modalMedication["Date AMM"],
                                      )
                                    : modalMedication["Date AMM"] || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Tableau</div>
                            <div class="detail-value">
                                {modalMedication.tableau || "N/A"}
                            </div>
                        </div>
                    </div>
                </div>

                {#if modalMedication.PrixPublic || modalMedication.TarifReference}
                    <div class="detail-section">
                        <div class="section-title">💰 Tarification</div>
                        <div class="detail-grid">
                            {#if modalMedication.PrixPublic}
                                <div class="detail-item">
                                    <div class="detail-label">Prix Public</div>
                                    <div class="detail-value">
                                        <span class="price-highlight"
                                            >{modalMedication.PrixPublic.toFixed(
                                                3,
                                            )} DT</span
                                        >
                                    </div>
                                </div>
                            {/if}
                            {#if modalMedication.TarifReference}
                                <div class="detail-item">
                                    <div class="detail-label">
                                        Tarif de Référence
                                    </div>
                                    <div class="detail-value">
                                        {modalMedication.TarifReference.toFixed(
                                            3,
                                        )} DT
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
                                {modalMedication.Classe || "N/A"}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Sous-Classe</div>
                            <div class="detail-value">
                                {modalMedication["Sous Classe"] || "N/A"}
                            </div>
                        </div>
                    </div>
                </div>

                {#if modalMedication.Indications}
                    <div class="detail-section">
                        <div class="section-title">🏥 Indications</div>
                        <div class="indications-box">
                            <div class="indications-text">
                                {modalMedication.Indications}
                            </div>
                        </div>
                    </div>
                {/if}
            </div>
        </div>
    </div>
{/if}

<style>
    .container {
        max-width: 100%;
        margin: 0 auto;
        padding: 20px;
    }

    .results-info {
        color: var(--text-muted);
        font-size: 0.95rem;
        margin-bottom: 20px;
        padding: 0 5px;
    }

    .content {
        width: 100%;
    }

    .loading {
        text-align: center;
        padding: 60px 20px;
        color: var(--text-muted);
        font-size: 1.1rem;
    }

    .medication-list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 16px;
    }

    /* Category Cards */
    .category-card {
        background: var(--bg-card);
        border-radius: 12px;
        padding: 20px;
        cursor: pointer;
        transition: all 0.2s ease;
        border: 2px solid transparent;
        border-left: 4px solid var(--primary);
    }

    .category-card:hover {
        transform: translateY(-4px);
        border-color: var(--primary);
        box-shadow: 0 8px 25px var(--shadow);
    }

    .category-header {
        display: flex;
        gap: 15px;
        align-items: center;
        margin-bottom: 12px;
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
        font-size: 1.2rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 4px;
    }

    .category-count {
        color: var(--text-muted);
        font-size: 0.9rem;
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

    /* DCI Result Cards */
    .dci-result-card {
        background: var(--bg-card);
        border-radius: 12px;
        padding: 20px;
        cursor: pointer;
        transition: all 0.2s ease;
        border: 2px solid transparent;
        border-left: 4px solid var(--secondary);
    }

    .dci-result-card:hover {
        transform: translateY(-4px);
        border-color: var(--secondary);
        box-shadow: 0 8px 25px var(--shadow);
    }

    .dci-result-header {
        display: flex;
        gap: 15px;
        align-items: center;
        margin-bottom: 12px;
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
        font-size: 1.3rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 4px;
    }

    .dci-result-count {
        color: var(--text-muted);
        font-size: 0.9rem;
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

    /* Back Button */
    .back-button {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        background: var(--bg-card);
        border: 1px solid var(--border);
        color: var(--text-secondary);
        border-radius: 8px;
        cursor: pointer;
        font-size: 0.9rem;
        font-weight: 500;
        transition: all 0.2s ease;
        margin-bottom: 15px;
    }

    .back-button:hover {
        background: var(--bg-hover);
        border-color: var(--primary);
        transform: translateX(-2px);
    }

    /* DCI Page */
    .dci-page {
        max-width: 100%;
        margin: 0 auto;
    }

    .dci-header-card {
        background: linear-gradient(
            135deg,
            var(--primary) 0%,
            var(--primary-dark) 100%
        );
        border-radius: 16px;
        padding: 30px;
        margin-bottom: 20px;
        color: white;
    }

    .dci-title {
        font-size: 2.5rem;
        font-weight: 700;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 15px;
    }

    .dci-subtitle {
        font-size: 1.1rem;
        opacity: 0.9;
        margin-bottom: 20px;
    }

    .dci-stats {
        display: flex;
        gap: 20px;
        flex-wrap: wrap;
    }

    .stat-box {
        background: rgba(255, 255, 255, 0.15);
        backdrop-filter: blur(10px);
        padding: 12px 20px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .stat-label {
        font-size: 0.9rem;
        opacity: 0.9;
    }

    .stat-value {
        font-size: 1.4rem;
        font-weight: 700;
    }

    .info-card {
        background: var(--bg-card);
        border-radius: 12px;
        padding: 25px;
        margin-bottom: 20px;
    }

    .info-title {
        font-size: 1.3rem;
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

    /* Medications Table */
    .medications-table {
        width: 100%;
        margin-top: 15px;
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

    .med-table-header {
        display: grid;
        grid-template-columns: 2fr 1.5fr 1.5fr 1fr auto;
        gap: 15px;
        padding: 12px 16px;
        font-weight: 700;
        color: var(--text-muted);
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 10px;
    }

    .med-table-row {
        display: grid;
        grid-template-columns: 2fr 1.5fr 1.5fr 1fr auto;
        gap: 15px;
        padding: 12px 16px;
        background: var(--bg-dark);
        border-radius: 8px;
        margin-bottom: 8px;
        cursor: pointer;
        transition: all 0.2s ease;
        border-left: 3px solid transparent;
        align-items: center;
    }

    .med-table-row:hover {
        background: var(--bg-hover);
        border-left-color: var(--primary);
    }

    .med-table-name {
        font-weight: 600;
        color: var(--text-primary);
        font-size: 1rem;
    }

    .med-table-cell {
        color: var(--text-secondary);
        font-size: 0.95rem;
    }

    .medications-table.compact .med-table-cell {
        font-size: 0.85rem;
        color: var(--text-secondary);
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

    .product-dosage {
        color: var(--text-muted);
        font-size: 0.8rem;
        margin-top: 2px;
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

    .med-table-tags {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        justify-content: flex-end;
    }

    .tag {
        padding: 4px 12px;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 600;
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

    /* Modal */
    .modal {
        display: block;
        position: fixed;
        z-index: 1000;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(4px);
        animation: fadeIn 0.2s ease;
    }

    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }

    .modal-content {
        background: var(--bg-card);
        margin: 5% auto;
        padding: 0;
        border-radius: 16px;
        width: 90%;
        max-width: 800px;
        max-height: 80vh;
        overflow-y: auto;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        animation: slideUp 0.2s ease;
    }

    @keyframes slideUp {
        from {
            transform: translateY(30px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    .close {
        color: var(--text-muted);
        float: right;
        font-size: 32px;
        font-weight: bold;
        padding: 20px 30px 0 0;
        cursor: pointer;
        transition: color 0.2s ease;
    }

    .close:hover {
        color: var(--text-primary);
    }

    .modal-body {
        padding: 30px;
        padding-top: 10px;
    }

    .modal-header {
        margin-bottom: 25px;
        padding-bottom: 20px;
        border-bottom: 2px solid var(--border);
    }

    .modal-title {
        font-size: 2rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 8px;
    }

    .modal-subtitle {
        color: var(--secondary);
        font-size: 1.2rem;
        font-weight: 600;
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

    .price {
        color: var(--text-primary);
        font-weight: 600;
        font-size: 0.9rem;
    }

    .price-na {
        color: var(--text-muted);
        font-style: italic;
        font-size: 0.85rem;
    }

    .price-highlight {
        color: var(--secondary);
        font-weight: 700;
        font-size: 1.15rem;
    }

    .no-results {
        text-align: center;
        padding: 60px 20px;
        color: var(--text-muted);
    }

    .no-results-icon {
        font-size: 4rem;
        margin-bottom: 20px;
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

        .med-table-row {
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

        .med-table-tags {
            justify-content: flex-start;
        }
    }

    @media (max-width: 768px) {
        .container {
            padding: 15px;
        }

        .medication-list {
            grid-template-columns: 1fr;
        }

        .modal-content {
            width: 95%;
            margin: 10% auto;
        }

        .detail-grid {
            grid-template-columns: 1fr;
        }
    }
</style>
