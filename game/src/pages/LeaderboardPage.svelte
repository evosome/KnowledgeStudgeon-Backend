<script lang="ts">
  import { game } from '../services/store.svelte';
  import { ApiError } from '../services/http';
  import { fetchLeaderboard } from '../services/leaderboard';
  import type { LeaderboardResponseDto } from '../utils/types';
  import LeaderboardTable from '../components/LeaderboardTable.svelte';
  import LeaderboardMe from '../components/LeaderboardMe.svelte';
  import ErrorBanner from '../components/ErrorBanner.svelte';
  import { formatDateTime } from '../utils/format';

  const TOP_OPTIONS = [10, 25, 50, 100];
  const AUTO_REFRESH_MS = 30_000;

  let top = $state(10);
  let includeMe = $state(true);
  let data: LeaderboardResponseDto | null = $state(null);
  let loading = $state(false);
  let error: string | null = $state(null);
  let updatedAt: string | null = $state(null);

  async function load() {
    loading = true;
    error = null;
    try {
      // include-me без токена = 401 на сервисе, поэтому шлём его только когда вошли
      const wantMe = includeMe && game.isAuthenticated;
      data = await fetchLeaderboard({ top, includeMe: wantMe });
      updatedAt = new Date().toISOString();
    } catch (err) {
      error = err instanceof ApiError ? `${err.message} (${err.code})` : 'Не удалось загрузить таблицу лидеров';
    } finally {
      loading = false;
    }
  }

  // лидерборд eventual-consistency (Kafka -> Redis): подтаскиваем раз в 30 с
  $effect(() => {
    void load();
    const timer = setInterval(() => void load(), AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  });
</script>

<main class="page">
  <header>
    <div>
      <h1>Таблица лидеров</h1>
      <p class="muted">
        {updatedAt ? `обновлено в ${formatDateTime(updatedAt)}` : 'загрузка…'} · read-model leaderboard-service
      </p>
    </div>
    <button type="button" onclick={() => void load()} disabled={loading}>{loading ? '…' : 'Обновить'}</button>
  </header>

  <div class="controls">
    <label>
      Размер
      <select bind:value={top}>
        {#each TOP_OPTIONS as option (option)}
          <option value={option}>top {option}</option>
        {/each}
      </select>
    </label>
    <label class="check">
      <input type="checkbox" bind:checked={includeMe} disabled={!game.isAuthenticated} />
      показать меня
    </label>
    {#if !game.isAuthenticated}
      <span class="muted note">войдите в игре, чтобы видеть своё место</span>
    {/if}
  </div>

  <ErrorBanner message={error} onRetry={() => void load()} />

  {#if data}
    <LeaderboardMe me={data.me} />
    <LeaderboardTable entries={data.entries} currentPlayerId={game.me?.id ?? null} />
  {:else if !loading}
    <p class="muted">Данных нет.</p>
  {/if}
</main>

<style>
  .page {
    display: grid;
    gap: 1rem;
    padding: 1.2rem;
    max-width: 40rem;
    margin: 0 auto;
  }
  header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }
  h1 {
    margin: 0;
    font-size: 1.2rem;
  }
  .muted {
    margin: 0.2rem 0 0;
    color: #8b93ad;
    font-size: 0.78rem;
  }
  .controls {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 0.85rem;
    flex-wrap: wrap;
  }
  .controls label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
  .note {
    font-size: 0.75rem;
  }
</style>
