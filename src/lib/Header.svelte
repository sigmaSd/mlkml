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
        <button class="logo-button" on:click={goHome}>
            <span class="logo">🔬</span>
            <span class="title">MedBase</span>
        </button>
        <p class="subtitle">Base de données des médicaments</p>
    </div>
</header>

<style>
    header {
        background: linear-gradient(
            135deg,
            var(--primary) 0%,
            var(--primary-dark) 100%
        );
        border-radius: 12px;
        padding: 16px 20px;
        margin-bottom: 16px;
        box-shadow: 0 4px 12px var(--shadow);
    }

    .header-content {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
    }

    .logo-button {
        display: flex;
        align-items: center;
        gap: 8px;
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        color: white;
    }

    .logo {
        font-size: 1.5rem;
    }

    .title {
        font-size: 1.5rem;
        font-weight: 700;
        color: white;
    }

    .subtitle {
        color: rgba(255, 255, 255, 0.85);
        font-size: 0.875rem;
        margin: 0;
    }

    @media (max-width: 768px) {
        header {
            padding: 12px 16px;
            margin-bottom: 12px;
        }

        .logo {
            font-size: 1.25rem;
        }

        .title {
            font-size: 1.25rem;
        }

        .subtitle {
            font-size: 0.8rem;
            width: 100%;
        }
    }
</style>
