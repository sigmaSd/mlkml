<script lang="ts">
    import { currentView, searchTerm, navigationStack } from "./stores";

    function goHome() {
        currentView.set("categories");
        searchTerm.set("");
        navigationStack.set([]);
    }
</script>

<header>
    <div class="header-content">
        <div class="header-left">
            <h1>🔬 MedBase</h1>
            <p class="subtitle">Base de données des médicaments autorisés</p>
        </div>
        <button
            class="home-button"
            on:click={goHome}
            title="Retour aux catégories"
        >
            🏠 Accueil
        </button>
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

    .header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
    }

    .header-left {
        flex: 1;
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

    .home-button {
        padding: 12px 24px;
        background: rgba(255, 255, 255, 0.2);
        color: white;
        border: 2px solid rgba(255, 255, 255, 0.4);
        border-radius: 12px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;
        backdrop-filter: blur(10px);
    }

    .home-button:hover {
        background: rgba(255, 255, 255, 0.3);
        border-color: rgba(255, 255, 255, 0.6);
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }

    @media (max-width: 768px) {
        .header-content {
            flex-direction: column;
            align-items: flex-start;
        }

        .header-content h1 {
            font-size: 2rem;
        }

        .home-button {
            width: 100%;
        }
    }
</style>
