<script lang="ts">
    import type { Medication } from "../types";
    import CategoryCard from "../components/CategoryCard.svelte";

    export let categories: [string, Medication[]][];
    export let onCategoryClick: (className: string) => void;
</script>

<div class="categories-view">
    <div class="medication-list">
        {#each categories as [className, meds]}
            <CategoryCard
                {className}
                medications={meds}
                onClick={() => onCategoryClick(className)}
            />
        {/each}
    </div>
</div>

<style>
    .categories-view {
        width: 100%;
    }

    .medication-list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 16px;
    }
</style>
