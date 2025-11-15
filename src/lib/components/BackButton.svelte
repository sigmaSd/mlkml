<script lang="ts">
    export let onClick: () => void;
    export let label: string = "← Retour";
</script>

<button class="back-button" on:click={onClick}>
    {label}
</button>

<style>
    .back-button {
        padding: 10px 20px;
        background: var(--bg-card);
        color: var(--text-primary);
        border: 2px solid var(--border);
        border-radius: 10px;
        font-size: 0.95rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        margin-bottom: 20px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
    }

    .back-button:hover {
        background: var(--bg-hover);
        border-color: var(--primary);
        transform: translateX(-4px);
    }
</style>
