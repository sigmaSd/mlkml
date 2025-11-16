<script lang="ts">
    export let onClick: () => void;
    export let label: string = "← Retour";
</script>

<button class="back-button" on:click={onClick}>
    {label}
</button>

<style>
    .back-button {
        padding: 8px 16px;
        background: var(--bg-card);
        color: var(--text-primary);
        border: 1px solid var(--border);
        border-radius: 8px;
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        margin-bottom: 12px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
    }

    .back-button:hover {
        background: var(--bg-hover);
        border-color: var(--primary);
        transform: translateX(-2px);
    }

    @media (max-width: 768px) {
        .back-button {
            padding: 7px 14px;
            font-size: 0.85rem;
            margin-bottom: 10px;
        }
    }
</style>
