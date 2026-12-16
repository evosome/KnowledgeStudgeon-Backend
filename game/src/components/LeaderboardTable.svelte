<script lang="ts">
  import { formatScore } from '../utils/format';
  import type { LeaderboardEntryDto } from '../utils/types';

  interface Props {
    entries: LeaderboardEntryDto[];
    currentPlayerId: string | null;
  }

  let { entries, currentPlayerId }: Props = $props();
</script>

<table class="lb">
  <thead>
    <tr>
      <th>#</th>
      <th>Игрок</th>
      <th class="num">Очки</th>
      <th class="num">Уровни</th>
    </tr>
  </thead>
  <tbody>
    {#each entries as entry (entry.playerId)}
      <tr class:me={entry.playerId === currentPlayerId}>
        <td>{entry.rank}</td>
        <td>{entry.nickname}</td>
        <td class="num">{formatScore(entry.totalScore)}</td>
        <td class="num">{entry.levelsPassed}</td>
      </tr>
    {:else}
      <tr>
        <td colspan="4" class="empty">Пока пусто — станьте первым.</td>
      </tr>
    {/each}
  </tbody>
</table>

<style>
  .lb {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  }
  th,
  td {
    padding: 0.4rem 0.5rem;
    border-bottom: 1px solid #232838;
    text-align: left;
  }
  th {
    color: #8b93ad;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  tr.me td {
    background: #1d2740;
    color: #b9d4ff;
    font-weight: 600;
  }
  .empty {
    color: #8b93ad;
    text-align: center;
  }
</style>
