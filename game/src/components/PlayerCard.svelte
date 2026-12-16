<script lang="ts">
  import { formatDateTime, formatScore, initials } from '../utils/format';
  import type { MeResponseDto, SessionResponseDto } from '../utils/types';
  import { countStates, layoutRoadmap } from '../utils/graph-layout';

  interface Props {
    me: MeResponseDto;
    session: SessionResponseDto | null;
  }

  let { me, session }: Props = $props();

  const progress = $derived(session ? countStates(layoutRoadmap(session.roadmap.nodes, session.nodeStates).nodes) : null);
  const percent = $derived(progress && progress.total > 0 ? Math.round((progress.passed / progress.total) * 100) : 0);
</script>

<section class="card player">
  <header>
    <span class="avatar" aria-hidden="true">{initials(me.nickname)}</span>
    <div class="who">
      <h2>{me.nickname}</h2>
      <p class="muted">аккаунт с {formatDateTime(me.createdAt)}</p>
    </div>
  </header>

  <dl>
    <div>
      <dt>Очки всего</dt>
      <dd class="score">{formatScore(me.totalScore)}</dd>
    </div>
    <div>
      <dt>Очки сессии</dt>
      <dd>{session ? formatScore(session.score) : '—'}</dd>
    </div>
    <div>
      <dt>Уровней пройдено</dt>
      <dd>{formatScore(me.levelsPassed)}</dd>
    </div>
  </dl>

  {#if progress && progress.total > 0}
    <div class="progress" title={`Пройдено ${progress.passed} из ${progress.total}`}>
      <div class="bar" style="width: {percent}%"></div>
      <span>{progress.passed} / {progress.total} уровней · {percent}%</span>
    </div>
  {/if}
</section>

<style>
  .player {
    display: grid;
    gap: 1rem;
  }
  header {
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }
  .avatar {
    display: grid;
    place-items: center;
    width: 2.8rem;
    height: 2.8rem;
    border-radius: 50%;
    background: #232838;
    color: #7fb2ff;
    font-weight: 700;
  }
  h2 {
    margin: 0;
    font-size: 1.15rem;
  }
  .muted {
    margin: 0;
    color: #8b93ad;
    font-size: 0.8rem;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.6rem;
    margin: 0;
  }
  dt {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #8b93ad;
  }
  dd {
    margin: 0.1rem 0 0;
    font-size: 1.1rem;
    font-variant-numeric: tabular-nums;
  }
  .score {
    color: #ffd479;
    font-weight: 700;
  }
  .progress {
    position: relative;
    background: #1b2030;
    border-radius: 999px;
    height: 1.4rem;
    overflow: hidden;
  }
  .bar {
    position: absolute;
    inset: 0 auto 0 0;
    background: linear-gradient(90deg, #2f6fb5, #6fdc8c);
  }
  .progress span {
    position: relative;
    display: block;
    text-align: center;
    font-size: 0.75rem;
    line-height: 1.4rem;
  }
</style>
