<script lang="ts">
  import { layoutRoadmap, type LayoutNode } from '../utils/graph-layout';
  import type { SessionResponseDto } from '../utils/types';
  import RoadmapNode from './RoadmapNode.svelte';

  interface Props {
    session: SessionResponseDto;
    selectedId: string | null;
    onSelect: (node: LayoutNode) => void;
  }

  let { session, selectedId, onSelect }: Props = $props();

  const layout = $derived(layoutRoadmap(session.roadmap.nodes, session.nodeStates));
</script>

<div class="scroll">
  <svg
    class="graph"
    viewBox="0 0 {layout.width} {layout.height}"
    width={layout.width}
    height={layout.height}
    role="img"
    aria-label="Дорожная карта уровней: {layout.nodes.length} узлов, {layout.edges.length} связей"
  >
    <g class="edges">
      {#each layout.edges as edge (edge.id)}
        <path class="edge {edge.passed ? 'is-open' : ''}" d={edge.d} />
      {/each}
    </g>
    <g class="nodes">
      {#each layout.nodes as node (node.id)}
        <RoadmapNode {node} selected={node.id === selectedId} {onSelect} />
      {/each}
    </g>
  </svg>
</div>

{#if layout.nodes.length === 0}
  <p class="empty">В снапшоте дорожной карты нет узлов.</p>
{/if}

<style>
  .scroll {
    overflow: auto;
    max-height: 60vh;
    background: radial-gradient(circle at 20% 0%, #191e2c, #14161d 60%);
    border: 1px solid #232838;
    border-radius: 0.8rem;
  }
  .graph {
    display: block;
  }
  .edge {
    fill: none;
    stroke: #39415a;
    stroke-width: 2;
  }
  .edge.is-open {
    stroke: #6fdc8c;
    stroke-width: 2.5;
  }
  .empty {
    color: #8b93ad;
  }
</style>
