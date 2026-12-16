import type { NodeStateType, NodeStateViewDto, RoadmapNodeDto } from './types';
import { shortLevelName } from './format';

/**
 * Раскладка roadmap-графа (tier -> слой слева направо) без внешних граф-библиотек.
 * Структура берётся из SessionResponse.roadmap.nodes, состояние — из nodeStates.
 */

export interface LayoutNode {
  id: string;
  x: number;
  y: number;
  tier: number;
  catalogLevelId: string;
  label: string;
  state: NodeStateType;
  next: string[];
  availableAt: string | null;
  completedAt: string | null;
}

export interface LayoutEdge {
  id: string;
  from: LayoutNode;
  to: LayoutNode;
  /** Готовый SVG path (кубическая кривая) для <path d=...>. */
  d: string;
  passed: boolean;
}

export interface RoadmapLayout {
  nodes: LayoutNode[];
  edges: LayoutEdge[];
  width: number;
  height: number;
  columns: number;
}

export interface LayoutOptions {
  nodeRadius?: number;
  columnGap?: number;
  rowGap?: number;
  padding?: number;
}

const DEFAULTS: Required<LayoutOptions> = {
  nodeRadius: 26,
  columnGap: 150,
  rowGap: 84,
  padding: 46,
};

/** Предки по рёбрам next[] (обратная смежность). */
function predecessorsOf(nodes: RoadmapNodeDto[]): Map<string, string[]> {
  const preds = new Map<string, string[]>();
  for (const node of nodes) {
    for (const nextId of node.next ?? []) {
      if (nextId === node.id) continue;
      const list = preds.get(nextId);
      if (list) list.push(node.id);
      else preds.set(nextId, [node.id]);
    }
  }
  return preds;
}

/**
 * Глубина узла longest-path от корней — fallback, если tier не задан.
 * visiting-guard не даёт зациклиться на цикле в снапшоте.
 */
function computeDepths(nodes: RoadmapNodeDto[], preds: Map<string, string[]>): Map<string, number> {
  const memo = new Map<string, number>();
  const visiting = new Set<string>();

  const depthOf = (id: string): number => {
    const cached = memo.get(id);
    if (cached !== undefined) return cached;
    if (visiting.has(id)) return 1;
    visiting.add(id);
    let best = 1;
    for (const pred of preds.get(id) ?? []) {
      best = Math.max(best, depthOf(pred) + 1);
    }
    visiting.delete(id);
    memo.set(id, best);
    return best;
  };

  for (const node of nodes) depthOf(node.id);
  return memo;
}
export function layoutRoadmap(
  nodes: RoadmapNodeDto[],
  nodeStates: Record<string, NodeStateViewDto> = {},
  options: LayoutOptions = {},
): RoadmapLayout {
  const cfg = { ...DEFAULTS, ...options };
  const emptySize = { width: cfg.padding * 2 + cfg.nodeRadius * 2, height: cfg.padding * 2 + cfg.nodeRadius * 2 };
  if (nodes.length === 0) return { nodes: [], edges: [], columns: 0, ...emptySize };

  const preds = predecessorsOf(nodes);
  const depths = computeDepths(nodes, preds);

  // 1. слои по tier (валидный tier = >= 1, иначе — вычисленная глубина)
  const layers = new Map<number, RoadmapNodeDto[]>();
  for (const node of nodes) {
    const tier = Number.isFinite(node.tier) && node.tier >= 1 ? node.tier : (depths.get(node.id) ?? 1);
    const list = layers.get(tier);
    if (list) list.push(node);
    else layers.set(tier, [node]);
  }
  const tiers = [...layers.keys()].sort((a, b) => a - b);

  // 2. порядок внутри слоя — barycenter по позициям предков: меньше пересечений рёбер
  const positionInLayer = new Map<string, number>();
  for (const tier of tiers) {
    const layer = layers.get(tier) ?? [];
    const scored = layer.map((node, index) => {
      const parents = (preds.get(node.id) ?? [])
        .map((id) => positionInLayer.get(id))
        .filter((value): value is number => value !== undefined);
      const barycenter = parents.length > 0 ? parents.reduce((sum, value) => sum + value, 0) / parents.length : index;
      return { node, index, barycenter };
    });
    scored.sort((a, b) => a.barycenter - b.barycenter || a.index - b.index);
    scored.forEach((entry, position) => positionInLayer.set(entry.node.id, position));
    layers.set(tier, scored.map((entry) => entry.node));
  }

  // 3. координаты: слой = колонка, короткий слой центрируется по самому высокому
  const maxRows = Math.max(1, ...tiers.map((tier) => (layers.get(tier) ?? []).length));
  const fullSpan = (maxRows - 1) * cfg.rowGap;
  const layoutNodes: LayoutNode[] = [];

  tiers.forEach((tier, columnIndex) => {
    const layer = layers.get(tier) ?? [];
    const layerSpan = (layer.length - 1) * cfg.rowGap;
    const x = cfg.padding + cfg.nodeRadius + columnIndex * cfg.columnGap;
    const startY = cfg.padding + cfg.nodeRadius + (fullSpan - layerSpan) / 2;
    layer.forEach((node, rowIndex) => {
      const state = nodeStates[node.id];
      layoutNodes.push({
        id: node.id,
        x,
        y: startY + rowIndex * cfg.rowGap,
        tier,
        catalogLevelId: node.catalogLevelId,
        label: shortLevelName(node.catalogLevelId),
        state: state?.state ?? 'LOCKED',
        next: node.next ?? [],
        availableAt: state?.availableAt ?? null,
        completedAt: state?.completedAt ?? null,
      });
    });
  });

  // 4. рёбра: только между узлами, которые реально есть в снапшоте
  const byId = new Map(layoutNodes.map((node) => [node.id, node]));
  const bend = cfg.columnGap / 2;
  const edges: LayoutEdge[] = [];
  for (const from of layoutNodes) {
    for (const toId of from.next) {
      const to = byId.get(toId);
      if (!to) continue;
      edges.push({
        id: `${from.id}->${toId}`,
        from,
        to,
        passed: from.state === 'PASSED',
        d: `M ${from.x} ${from.y} C ${from.x + bend} ${from.y}, ${to.x - bend} ${to.y}, ${to.x} ${to.y}`,
      });
    }
  }

  return {
    nodes: layoutNodes,
    edges,
    columns: tiers.length,
    width: cfg.padding * 2 + cfg.nodeRadius * 2 + Math.max(0, tiers.length - 1) * cfg.columnGap,
    height: cfg.padding * 2 + cfg.nodeRadius * 2 + fullSpan,
  };
}

export interface StateCounts {
  total: number;
  passed: number;
  available: number;
  locked: number;
}

export function countStates(nodes: LayoutNode[]): StateCounts {
  const counts: StateCounts = { total: nodes.length, passed: 0, available: 0, locked: 0 };
  for (const node of nodes) counts[node.state.toLowerCase() as 'passed' | 'available' | 'locked'] += 1;
  return counts;
}

