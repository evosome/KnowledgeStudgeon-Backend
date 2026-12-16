<script lang="ts">
  import { formatDateTime } from '../utils/format';
  import type { LayoutNode } from '../utils/graph-layout';
  import StateBadge from './StateBadge.svelte';

  interface Props {
    node: LayoutNode | null;
    busy: boolean;
    onComplete: (nodeId: string) => void;
  }

  let { node, busy, onComplete }: Props = $props();
</script>

<aside class="card inspector">
  {#if node}
    <header>
      <h3>{node.catalogLevelId}</h3>
      <StateBadge state={node.state} />
    </header>
    <dl>
      <div>
        <dt>Tier</dt>
        <dd>{node.tier}</dd>
      </div>
      <div>
        <dt>Открыт</dt>
        <dd>{formatDateTime(node.availableAt)}</dd>
      </div>
      <div>
        <dt>Пройден</dt>
        <dd>{formatDateTime(node.completedAt)}</dd>
      </div>
      <div>
        <dt>Следующих</dt>
        <dd>{node.next.length}</dd>
      </div>
    </dl>
    {#if node.state === 'AVAILABLE'}
      <button type="button" class="primary" disabled={busy} onclick={() => onComplete(node.id)}>
        {busy ? 'Отправляю…' : 'Пройти уровень'}
      </button>
    {:else if node.state === 'LOCKED'}
      <p class="hint">Узел откроется, когда будут пройдены все его предки.</p>
    {:else}
      <p class="hint">Уровень уже пройден</p>
    {/if}
  {:else}
    <p class="hint">Выберите узел на карте, чтобы увидеть детали и пройти уровень.</p>
  {/if}
</aside>

<style>
  .inspector {
    align-self: start;
    display: grid;
    gap: 0.8rem;
  }
  header {
    display: flex;
    gap: 0.6rem;
    align-items: center;
    justify-content: space-between;
  }
  h3 {
    margin: 0;
    font-size: 0.95rem;
    word-break: break-all;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    margin: 0;
  }
  dt {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #8b93ad;
  }
  dd {
    margin: 0.1rem 0 0;
    font-size: 0.9rem;
  }
  .hint {
    margin: 0;
    color: #8b93ad;
    font-size: 0.78rem;
    line-height: 1.4;
  }
</style>
