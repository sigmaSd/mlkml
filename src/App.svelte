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
        isLoading,
        navigationStack,
        priceData,
    } from "./lib/stores";
    import { groupByDCI, groupByClass } from "./lib/utils";
    import Header from "./lib/Header.svelte";
    import SearchBar from "./lib/SearchBar.svelte";
    import CategoriesView from "./lib/views/CategoriesView.svelte";
    import DCISearchView from "./lib/views/DCISearchView.svelte";
    import DCIDetailView from "./lib/views/DCIDetailView.svelte";
    import MedicationModal from "./lib/components/MedicationModal.svelte";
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
        navigationStack.update((stack) => [...stack, { view: "dci", dci }]);
    }

    function goBack() {
        const currentStack = $navigationStack;

        if (currentStack.length === 0) {
            // No navigation history, go to categories
            showCategories();
            return;
        }

        // Pop current state
        navigationStack.update((stack) => {
            stack.pop();
            return stack;
        });

        const updatedStack = $navigationStack;

        if (updatedStack.length === 0) {
            // After popping, if empty, show categories
            showCategories();
        } else {
            const prev = updatedStack[updatedStack.length - 1];
            if (prev.view === "category" && prev.className) {
                showCategoryDCIs(prev.className);
            } else {
                // If anything else, default to categories
                showCategories();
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
</script>

<div class="container">
    <Header />
    <SearchBar />

    <div class="results-info">
        <span id="resultsCount">
            {#if $isLoading}
                Chargement...
            {:else if $currentView === "categories"}
                {categories.length} classes thérapeutiques
            {:else if $currentView === "dci-search"}
                {dciGroups.length} DCI trouvé{dciGroups.length > 1 ? "s" : ""}
            {:else if $currentView === "dci"}
                {dciMedications.length} médicament{dciMedications.length > 1
                    ? "s"
                    : ""}
            {/if}
        </span>
    </div>

    <div class="content">
        {#if $isLoading}
            <div class="loading">⏳ Chargement des données...</div>
        {:else if $currentView === "categories"}
            <CategoriesView {categories} onCategoryClick={showCategoryDCIs} />
        {:else if $currentView === "dci-search"}
            <DCISearchView
                {dciGroups}
                showBackButton={$navigationStack.length > 0 ||
                    !!$searchTerm.trim()}
                onDCIClick={showDCIPage}
                onBackClick={goBack}
            />
        {:else if $currentView === "dci" && selectedDCI}
            <DCIDetailView
                dci={selectedDCI}
                medications={dciMedications}
                onBackClick={goBack}
                onMedicationClick={openModal}
                onClassClick={showCategoryDCIs}
            />
        {/if}
    </div>
</div>

{#if showModal}
    <MedicationModal medication={modalMedication} onClose={closeModal} />
{/if}

<style>
    .container {
        max-width: 100%;
        margin: 0 auto;
        padding: 20px;
    }

    .results-info {
        color: var(--text-muted);
        font-size: 0.85rem;
        margin-bottom: 12px;
        padding: 0 5px;
    }

    .content {
        width: 100%;
    }

    .loading {
        text-align: center;
        padding: 40px 20px;
        color: var(--text-muted);
        font-size: 1rem;
    }

    @media (max-width: 768px) {
        .container {
            padding: 12px;
        }

        .results-info {
            font-size: 0.8rem;
            margin-bottom: 10px;
        }
    }

    @media (max-width: 768px) {
        .container {
            padding: 15px;
        }
    }
</style>
