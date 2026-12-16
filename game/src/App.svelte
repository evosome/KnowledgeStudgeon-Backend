<script lang="ts">
  import { game } from './services/store.svelte';
  import { ROUTES, router } from './utils/router.svelte';
  import GamePage from './pages/GamePage.svelte';
  import LeaderboardPage from './pages/LeaderboardPage.svelte';
  import LoginPage from './pages/LoginPage.svelte';

  $effect(() => {
    game.init();
  });
</script>

{#if router.path === ROUTES.leaderboard}
  <!-- Отдельное окно: своя страница, без игрового шелла -->
  <LeaderboardPage />
{:else if game.phase === 'booting'}
  <div class="boot">Загрузка профиля…</div>
{:else if !game.isAuthenticated}
  <LoginPage />
{:else}
  <GamePage />
{/if}
