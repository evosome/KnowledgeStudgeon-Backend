<script lang="ts">
  import { game } from '../services/store.svelte';
  import { openLeaderboardWindow, router, ROUTES } from '../utils/router.svelte';
  import { layoutRoadmap, type LayoutNode } from '../utils/graph-layout';
  import PlayerCard from '../components/PlayerCard.svelte';
  import RoadmapGraph from '../components/RoadmapGraph.svelte';
  import NodeInspector from '../components/NodeInspector.svelte';
  import ErrorBanner from '../components/ErrorBanner.svelte';

  let selectedId = $state<string | null>(null);

  const layout = $derived(game.session ? layoutRoadmap(game.session.roadmap.nodes, game.session.nodeStates) : null);
  const selectedNode = $derived(layout?.nodes.find((node) => node.id === selectedId) ?? null);
  const catalogVersion = $derived(game.session?.roadmap.catalogVersion ?? '—');

  function select(node: LayoutNode) {
    selectedId = node.id;
  }

  function openLeaderboard() {
    // hash-роут + window.open: страница лидерборда живёт в отдельном окне
    const popup = openLeaderboardWindow();
    if (!popup) router.go(ROUTES.leaderboard); // попап заблокирован — переходим в этом окне
  }
</script>

<header class="topbar">
  <div class="brand">
    <strong>KnowledgeStudgeon</strong>
    <span class="muted">catalog {catalogVersion}</span>
  </div>
  <div class="actions">
    <button type="button" onclick={openLeaderboard}>Таблица лидеров</button>
    <button type="button" class="ghost" onclick={() => void game.retry()} disabled={game.busy}>Обновить</button>
    <button type="button" class="ghost" onclick={() => void game.signOut()}>Выйти</button>
  </div>
</header>

<main class="layout">
  <section class="left">
    {#if game.me}
      <PlayerCard me={game.me} session={game.session} />
    {:else}
      <p class="muted">Профиль ещё не загружен.</p>
    {/if}

    <ErrorBanner message={game.error} onRetry={() => void game.retry()} />

    {#if game.session}
      <div class="card graph-card">
        <div class="legend">
          <span class="dot passed"></span> пройден
          <span class="dot available"></span> доступен
          <span class="dot locked"></span> закрыт
        </div>
        <RoadmapGraph session={game.session} {selectedId} onSelect={select} />
      </div>
    {:else}
      <section class="card empty-state">
        <h3>Активной сессии нет</h3>
        <p class="muted">
          Новая сессия сгенерирует roadmap-снапшот; старая ACTIVE-сессия станет ABANDONED,
          история и очки сохранятся.
        </p>
        <button type="button" class="primary" onclick={() => void game.startSession()} disabled={game.busy}>
          {game.busy ? 'Создаю…' : 'Новая сессия'}
        </button>
      </section>
    {/if}
  </section>

  <section class="right">
    <NodeInspector node={selectedNode} busy={game.busy} onComplete={(nodeId) => void game.completeLevel(nodeId)} />
  </section>
</main>

<style>
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.9rem 1.2rem;
    border-bottom: 1px solid #232838;
  }
  .brand {
    display: flex;
    align-items: baseline;
    gap: 0.6rem;
  }
  .actions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 20rem;
    gap: 1rem;
    padding: 1.2rem;
    align-items: start;
  }
  .left {
    display: grid;
    gap: 1rem;
    min-width: 0;
  }
  .graph-card {
    padding: 0.8rem;
  }
  .legend {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.78rem;
    color: #8b93ad;
    margin-bottom: 0.6rem;
  }
  .dot {
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 50%;
    display: inline-block;
    margin-left: 0.6rem;
  }
  .dot.passed {
    background: #6fdc8c;
  }
  .dot.available {
    background: #7fb2ff;
  }
  .dot.locked {
    background: #3a4256;
  }
  .empty-state h3 {
    margin-top: 0;
  }
  @media (max-width: 900px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
