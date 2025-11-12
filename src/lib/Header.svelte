<script lang="ts">
</script>

<header>
    <div class="header-content">
        <h1>🔬 MedBase</h1>
        <p class="subtitle">Base de données des médicaments autorisés</p>
    </div>
</header>

<style>
    header {
        background: linear-gradient(
            135deg,
            var(--primary) 0%,
            var(--primary-dark) 100%
        );
        border-radius: 16px;
        padding: 30px;
        margin-bottom: 30px;
        box-shadow: 0 10px 30px var(--shadow);
    }

    .header-content h1 {
        font-size: 2.5rem;
        margin-bottom: 8px;
        color: white;
        font-weight: 700;
    }

    .subtitle {
        color: rgba(255, 255, 255, 0.9);
        font-size: 1.1rem;
        margin: 0;
    }

    @media (max-width: 768px) {
        .header-content h1 {
            font-size: 2rem;
        }
    }
</style>
