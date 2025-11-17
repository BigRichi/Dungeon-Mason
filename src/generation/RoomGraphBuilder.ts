import { RoomGraph, RoomNode, RoomEdge } from '../types/RoomGraph';
import { RoomType } from '../types/Room';
import { GenerationParams } from '../types/GenerationParams';
import { StyleDefinition } from '../types/StyleDefinition';
import { SeededRandom } from './SeededRandom';
import { Vector2 } from '../types/common';

export class RoomGraphBuilder {
  buildGraph(
    params: GenerationParams,
    _style: StyleDefinition,
    rng: SeededRandom
  ): RoomGraph {
    // Step 1: Determine target room count
    const targetRoomCount = rng.nextInt(
      params.roomCountRange[0],
      params.roomCountRange[1]
    );

    // Step 2: Create initial nodes with types
    const roomTypes = this.assignRoomTypes(targetRoomCount, params, rng);
    const nodes: RoomNode[] = roomTypes.map((type, i) => ({
      id: `room_${i}`,
      type,
      position: { x: 0, y: 0 },
      degree: 0,
      depth: -1
    }));

    // Step 3: Build spanning tree using Prim's algorithm variant
    const startNode = nodes.find(n => n.type === 'start')!;
    startNode.depth = 0;

    const edges: RoomEdge[] = [];
    const visited = new Set<string>([startNode.id]);
    const frontier: RoomNode[] = [startNode];

    while (visited.size < nodes.length) {
      // Pick node for expansion
      const fromNode = this.selectNodeForExpansion(
        frontier,
        params.branchingFactor,
        rng
      );

      // Pick random unvisited node
      const unvisited = nodes.filter(n => !visited.has(n.id));
      if (unvisited.length === 0) break;
      const toNode = rng.choice(unvisited);

      // Create edge
      edges.push({
        id: `edge_${fromNode.id}_${toNode.id}`,
        fromNodeId: fromNode.id,
        toNodeId: toNode.id,
        isMainPath: false,
        isLoop: false
      });

      // Update graph state
      fromNode.degree++;
      toNode.degree++;
      toNode.depth = fromNode.depth + 1;
      visited.add(toNode.id);
      frontier.push(toNode);
    }

    // Step 4: Add loops (extra edges for cycles)
    const loopEdgeCount = Math.floor(edges.length * params.loopFrequency);
    for (let i = 0; i < loopEdgeCount; i++) {
      const fromNode = rng.choice(nodes);
      const candidates = nodes.filter(
        n =>
          n.id !== fromNode.id &&
          !edges.some(
            e =>
              (e.fromNodeId === fromNode.id && e.toNodeId === n.id) ||
              (e.toNodeId === fromNode.id && e.fromNodeId === n.id)
          ) &&
          Math.abs(n.depth - fromNode.depth) <= 2
      );

      if (candidates.length === 0) continue;
      const toNode = rng.choice(candidates);

      edges.push({
        id: `edge_loop_${fromNode.id}_${toNode.id}`,
        fromNodeId: fromNode.id,
        toNodeId: toNode.id,
        isMainPath: false,
        isLoop: true
      });

      fromNode.degree++;
      toNode.degree++;
    }

    // Step 5: Trim dead ends (if enabled)
    if (params.deadEndTrimming > 0) {
      this.trimDeadEnds(nodes, edges, params.deadEndTrimming, rng);
    }

    // Step 6: Assign spatial positions using force-directed layout
    this.assignGraphPositions(nodes, edges, rng);

    // Step 7: Mark critical path (start → boss)
    const bossNode = nodes.find(n => n.type === 'boss');
    if (bossNode) {
      this.markCriticalPath(nodes, edges, startNode.id, bossNode.id);
    }

    return {
      nodes,
      edges,
      startNodeId: startNode.id,
      bossNodeId: bossNode?.id,
      treasureNodeIds: nodes.filter(n => n.type === 'treasure').map(n => n.id),
      secretNodeIds: nodes.filter(n => n.type === 'secret').map(n => n.id)
    };
  }

  private assignRoomTypes(
    count: number,
    params: GenerationParams,
    rng: SeededRandom
  ): RoomType[] {
    const types: RoomType[] = [];

    // Required types
    types.push('start');
    if (params.bossRoom) types.push('boss');

    for (let i = 0; i < params.treasureRooms; i++) types.push('treasure');
    for (let i = 0; i < params.secretRooms; i++) types.push('secret');
    for (let i = 0; i < params.restRooms; i++) types.push('rest');
    for (let i = 0; i < params.puzzleRooms; i++) types.push('puzzle');
    for (let i = 0; i < params.loreRooms; i++) types.push('lore');

    // Fill remaining with connectors and ambush rooms
    const remaining = count - types.length;
    const ambushCount = Math.floor(remaining * 0.3); // 30% ambush
    for (let i = 0; i < ambushCount; i++) types.push('ambush');

    // Rest are connectors
    while (types.length < count) types.push('connector');

    // Shuffle (except start stays first, boss stays near end)
    const start = types.shift()!;
    const boss = params.bossRoom
      ? types.splice(types.indexOf('boss'), 1)[0]
      : null;

    rng.shuffle(types);

    types.unshift(start);
    if (boss) {
      // Place boss in last 20% of rooms
      const bossIndex =
        Math.floor(types.length * 0.8) +
        rng.nextInt(0, Math.floor(types.length * 0.2));
      types.splice(bossIndex, 0, boss);
    }

    return types;
  }

  private selectNodeForExpansion(
    frontier: RoomNode[],
    branchingFactor: number,
    rng: SeededRandom
  ): RoomNode {
    // Higher branching factor = prefer nodes with fewer connections
    const weights = frontier.map(n => Math.pow(1 / (n.degree + 1), branchingFactor));
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);

    let r = rng.next() * totalWeight;
    for (let i = 0; i < frontier.length; i++) {
      r -= weights[i];
      if (r <= 0) return frontier[i];
    }

    return frontier[frontier.length - 1];
  }

  private trimDeadEnds(
    nodes: RoomNode[],
    edges: RoomEdge[],
    aggressiveness: number,
    rng: SeededRandom
  ): void {
    const specialTypes: RoomType[] = ['start', 'boss', 'treasure', 'secret'];

    for (let iteration = 0; iteration < 5; iteration++) {
      const deadEnds = nodes.filter(
        n =>
          n.degree === 1 &&
          !specialTypes.includes(n.type) &&
          rng.chance(aggressiveness)
      );

      for (const node of deadEnds) {
        const edgeIndex = edges.findIndex(
          e => e.fromNodeId === node.id || e.toNodeId === node.id
        );
        if (edgeIndex === -1) continue;

        const edge = edges[edgeIndex];
        const otherNodeId =
          edge.fromNodeId === node.id ? edge.toNodeId : edge.fromNodeId;
        const otherNode = nodes.find(n => n.id === otherNodeId)!;

        // Remove edge
        edges.splice(edgeIndex, 1);
        node.degree--;
        otherNode.degree--;

        // Remove node if isolated
        if (node.degree === 0) {
          const nodeIndex = nodes.indexOf(node);
          nodes.splice(nodeIndex, 1);
        }
      }
    }
  }

  private assignGraphPositions(
    nodes: RoomNode[],
    edges: RoomEdge[],
    rng: SeededRandom
  ): void {
    // Initialize random positions
    const SPREAD = 100;
    for (const node of nodes) {
      node.position = {
        x: rng.nextFloat(-SPREAD, SPREAD),
        y: rng.nextFloat(-SPREAD, SPREAD)
      };
    }

    // Simulate forces (simplified Fruchterman-Reingold)
    const ITERATIONS = 50;
    const K = 10; // Ideal edge length
    const REPULSION = 5;

    for (let iter = 0; iter < ITERATIONS; iter++) {
      const forces: Record<string, Vector2> = {};
      for (const node of nodes) {
        forces[node.id] = { x: 0, y: 0 };
      }

      // Repulsion between all nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const n1 = nodes[i],
            n2 = nodes[j];
          const dx = n2.position.x - n1.position.x;
          const dy = n2.position.y - n1.position.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;

          const force = REPULSION / (dist * dist);
          forces[n1.id].x -= (dx / dist) * force;
          forces[n1.id].y -= (dy / dist) * force;
          forces[n2.id].x += (dx / dist) * force;
          forces[n2.id].y += (dy / dist) * force;
        }
      }

      // Attraction along edges
      for (const edge of edges) {
        const n1 = nodes.find(n => n.id === edge.fromNodeId)!;
        const n2 = nodes.find(n => n.id === edge.toNodeId)!;
        const dx = n2.position.x - n1.position.x;
        const dy = n2.position.y - n1.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;

        const force = (dist - K) * 0.1;
        forces[n1.id].x += (dx / dist) * force;
        forces[n1.id].y += (dy / dist) * force;
        forces[n2.id].x -= (dx / dist) * force;
        forces[n2.id].y -= (dy / dist) * force;
      }

      // Apply forces with cooling
      const cooling = 1 - iter / ITERATIONS;
      for (const node of nodes) {
        node.position.x += forces[node.id].x * cooling;
        node.position.y += forces[node.id].y * cooling;
      }
    }
  }

  private markCriticalPath(
    nodes: RoomNode[],
    edges: RoomEdge[],
    startId: string,
    endId: string
  ): void {
    // BFS to find shortest path
    const queue: string[] = [startId];
    const parent: Record<string, string> = {};
    const visited = new Set<string>([startId]);

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (currentId === endId) break;

      // Find neighbors
      const neighbors = edges
        .filter(e => e.fromNodeId === currentId || e.toNodeId === currentId)
        .map(e => (e.fromNodeId === currentId ? e.toNodeId : e.fromNodeId));

      for (const neighborId of neighbors) {
        if (visited.has(neighborId)) continue;
        visited.add(neighborId);
        parent[neighborId] = currentId;
        queue.push(neighborId);
      }
    }

    // Trace back path and mark edges
    let currentId: string | undefined = endId;
    while (currentId && parent[currentId]) {
      const prevId: string = parent[currentId];
      const edge = edges.find(
        e =>
          (e.fromNodeId === prevId && e.toNodeId === currentId) ||
          (e.toNodeId === prevId && e.fromNodeId === currentId)
      );
      if (edge) edge.isMainPath = true;

      // Mark node as on critical path
      const node = nodes.find(n => n.id === currentId)!;
      node.onCriticalPath = true;

      currentId = prevId;
    }

    // Mark start node
    const startNode = nodes.find(n => n.id === startId)!;
    startNode.onCriticalPath = true;
  }
}
