<script lang="ts">
  import type { LayoutNode } from '../utils/graph-layout';

  interface Props {
    node: LayoutNode;
    selected: boolean;
    radius?: number;
    onSelect: (node: LayoutNode) => void;
  }

  let { node, selected, radius = 26, onSelect }: Props = $props();

  const clickable = $derived(node.state === 'AVAILABLE');

  function handleKeydown(event: KeyboardEvent) {
    if (!clickable) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(node);
    }
  }
</script>

<g
  class="node state-{node.state.toLowerCase()}"
  class:selected
  class:clickable
  transform="translate({node.x} {node.y})"
  role="button"
  tabindex={clickable ? 0 : -1}
  aria-label="{node.catalogLevelId}: {node.state}"
  onclick={() => onSelect(node)}
  onkeydown={handleKeydown}
>
  {#if selected}
    <circle class="halo" r={radius + 8} />
  {/if}
  <circle class="body" r={radius} />
  <text class="tier" y="6" text-anchor="middle">{node.tier}</text>
  <text class="label" y={radius + 17} text-anchor="middle">{node.label}</text>
  <title>{node.catalogLevelId} — {node.state}</title>
</g>

<style>
  .node {
    cursor: default;
  }
  .node.clickable {
    cursor: pointer;
  }
  .body {
    fill: #1b2030;
    stroke: #3a4256;
    stroke-width: 2;
  }
  .halo {
    fill: none;
    stroke: #7fb2ff;
    stroke-width: 1.5;
    opacity: 0.7;
  }
  .tier {
    fill: #e8eaf2;
    font-size: 15px;
    font-weight: 700;
  }
  .label {
    fill: #8b93ad;
    font-size: 11px;
  }
  .state-locked .body {
    fill: #14161d;
    stroke: #2c3140;
    stroke-dasharray: 4 4;
  }
  .state-locked .tier,
  .state-locked .label {
    fill: #525a70;
  }
  .state-available .body {
    stroke: #7fb2ff;
    fill: #1d2740;
  }
  .state-available .tier {
    fill: #b9d4ff;
  }
  .state-passed .body {
    fill: #1c3527;
    stroke: #6fdc8c;
  }
  .state-passed .tier {
    fill: #a8f0b8;
  }
</style>
