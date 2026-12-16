<script lang="ts">
  import { formatScore } from '../utils/format';
  import type { MeEntryDto } from '../utils/types';

  interface Props {
    me: MeEntryDto | null;
  }

  let { me }: Props = $props();
</script>

{#if me}
  <div class="me">
    <span class="rank">#{me.rank}</span>
    <div>
      <strong>Ваше место</strong>
      <p>{formatScore(me.totalScore)} очков · {me.levelsPassed} уровней</p>
    </div>
  </div>
{:else}
  <p class="muted">Блок «моё место» недоступен: включите «показать меня» или войдите.</p>
{/if}

<style>
  .me {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    background: #1d2740;
    border: 1px solid #3a4256;
    border-radius: 0.6rem;
    padding: 0.6rem 0.8rem;
  }
  .rank {
    font-size: 1.3rem;
    font-weight: 700;
    color: #ffd479;
  }
  p {
    margin: 0.1rem 0 0;
    font-size: 0.82rem;
    color: #b9d4ff;
  }
  .muted {
    color: #8b93ad;
    font-size: 0.82rem;
  }
</style>
