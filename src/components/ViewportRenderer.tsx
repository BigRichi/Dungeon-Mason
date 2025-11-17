import { useEffect, useRef, useState } from 'react';
import { GeneratedLevel } from '../types/GeneratedLevel';
import { Room } from '../types/Room';
import { Corridor } from '../types/Corridor';
import './ViewportRenderer.css';

interface ViewportRendererProps {
  level: GeneratedLevel;
}

export function ViewportRenderer({ level }: ViewportRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to fill container
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;

    // Calculate bounds of the level
    const bounds = calculateLevelBounds(level);

    // Calculate scale to fit level in viewport with padding
    const padding = 50;
    const scaleX = (canvas.width - padding * 2) / (bounds.max.x - bounds.min.x);
    const scaleY = (canvas.height - padding * 2) / (bounds.max.y - bounds.min.y);
    const scale = Math.min(scaleX, scaleY) * zoom;

    // Calculate offset to center level
    const offsetX = canvas.width / 2 - ((bounds.max.x + bounds.min.x) / 2) * scale + pan.x;
    const offsetY = canvas.height / 2 - ((bounds.max.y + bounds.min.y) / 2) * scale + pan.y;

    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw corridors first (so they appear behind rooms)
    level.corridors.forEach(corridor => {
      drawCorridor(ctx, corridor, scale, offsetX, offsetY);
    });

    // Draw rooms
    level.rooms.forEach(room => {
      drawRoom(ctx, room, scale, offsetX, offsetY, room === selectedRoom);
    });

    // Draw markers
    level.markers.forEach(marker => {
      const room = level.rooms.find(r => r.id === marker.parentRoomId);
      if (room) {
        drawMarker(ctx, marker.type, marker.position, scale, offsetX, offsetY);
      }
    });
  }, [level, selectedRoom, zoom, pan]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Calculate bounds and scale (same as in draw)
    const bounds = calculateLevelBounds(level);
    const padding = 50;
    const scaleX = (canvas.width - padding * 2) / (bounds.max.x - bounds.min.x);
    const scaleY = (canvas.height - padding * 2) / (bounds.max.y - bounds.min.y);
    const scale = Math.min(scaleX, scaleY) * zoom;
    const offsetX = canvas.width / 2 - ((bounds.max.x + bounds.min.x) / 2) * scale + pan.x;
    const offsetY = canvas.height / 2 - ((bounds.max.y + bounds.min.y) / 2) * scale + pan.y;

    // Convert click to world coordinates
    const worldX = (x - offsetX) / scale;
    const worldY = (y - offsetY) / scale;

    // Find clicked room
    const clickedRoom = level.rooms.find(room => {
      return (
        worldX >= room.bounds.min.x &&
        worldX <= room.bounds.max.x &&
        worldY >= room.bounds.min.y &&
        worldY <= room.bounds.max.y
      );
    });

    setSelectedRoom(clickedRoom || null);
  };

  return (
    <div className="viewport-renderer">
      <canvas
        ref={canvasRef}
        className="dungeon-canvas"
        onClick={handleCanvasClick}
      />

      <div className="viewport-controls">
        <button onClick={() => setZoom(z => Math.min(z + 0.1, 3))} title="Zoom In">
          +
        </button>
        <span>{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(z => Math.max(z - 0.1, 0.5))} title="Zoom Out">
          −
        </button>
        <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} title="Reset View">
          Reset
        </button>
      </div>

      {selectedRoom && (
        <div className="room-details">
          <h4>Room #{selectedRoom.id.replace('room_', '')}</h4>
          <p><strong>Type:</strong> {selectedRoom.type}</p>
          <p><strong>Shape:</strong> {selectedRoom.shape}</p>
          <p><strong>Dimensions:</strong> {selectedRoom.dimensions.width.toFixed(1)} × {selectedRoom.dimensions.height.toFixed(1)}</p>
          <p><strong>Distance from Start:</strong> {selectedRoom.pathDistanceFromStart} rooms</p>
          <p><strong>On Critical Path:</strong> {selectedRoom.onCriticalPath ? 'Yes' : 'No'}</p>
          <p><strong>Connections:</strong> {selectedRoom.connectedRoomIds.length}</p>
        </div>
      )}

      <div className="level-stats">
        <h4>Level Statistics</h4>
        <p><strong>Total Rooms:</strong> {level.metadata.totalRooms}</p>
        <p><strong>Total Corridors:</strong> {level.metadata.totalCorridors}</p>
        <p><strong>Critical Path:</strong> {level.metadata.criticalPathLength} rooms</p>
        <p><strong>Dead Ends:</strong> {level.metadata.deadEndCount}</p>
        <p><strong>Generation Time:</strong> {level.metadata.generationTimeMs}ms</p>
      </div>
    </div>
  );
}

function calculateLevelBounds(level: GeneratedLevel) {
  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;

  level.rooms.forEach(room => {
    minX = Math.min(minX, room.bounds.min.x);
    minY = Math.min(minY, room.bounds.min.y);
    maxX = Math.max(maxX, room.bounds.max.x);
    maxY = Math.max(maxY, room.bounds.max.y);
  });

  return { min: { x: minX, y: minY }, max: { x: maxX, y: maxY } };
}

function drawRoom(
  ctx: CanvasRenderingContext2D,
  room: Room,
  scale: number,
  offsetX: number,
  offsetY: number,
  selected: boolean
) {
  const x = room.position.x * scale + offsetX;
  const y = room.position.y * scale + offsetY;
  const w = room.dimensions.width * scale;
  const h = room.dimensions.height * scale;

  // Fill based on room type
  ctx.fillStyle = getRoomColor(room.type);
  ctx.fillRect(x - w / 2, y - h / 2, w, h);

  // Border
  ctx.strokeStyle = selected ? '#ff0000' : (room.onCriticalPath ? '#ff6b6b' : '#333');
  ctx.lineWidth = selected ? 3 : (room.onCriticalPath ? 2 : 1);
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);

  // Room label
  if (scale > 0.5) {
    ctx.fillStyle = '#000';
    ctx.font = `${Math.max(10, 12 * scale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = room.type === 'start' ? '▶' :
                  room.type === 'boss' ? '👑' :
                  room.type === 'treasure' ? '💰' :
                  room.type === 'secret' ? '🔒' : '';
    if (label) {
      ctx.fillText(label, x, y);
    }
  }
}

function drawCorridor(
  ctx: CanvasRenderingContext2D,
  corridor: Corridor,
  scale: number,
  offsetX: number,
  offsetY: number
) {
  if (corridor.path.length < 2) return;

  ctx.strokeStyle = '#999';
  ctx.lineWidth = Math.max(2, corridor.width * scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  const startX = corridor.path[0].x * scale + offsetX;
  const startY = corridor.path[0].y * scale + offsetY;
  ctx.moveTo(startX, startY);

  for (let i = 1; i < corridor.path.length; i++) {
    const x = corridor.path[i].x * scale + offsetX;
    const y = corridor.path[i].y * scale + offsetY;
    ctx.lineTo(x, y);
  }

  ctx.stroke();
}

function drawMarker(
  ctx: CanvasRenderingContext2D,
  type: string,
  position: { x: number; y: number },
  scale: number,
  offsetX: number,
  offsetY: number
) {
  const x = position.x * scale + offsetX;
  const y = position.y * scale + offsetY;
  const size = Math.max(3, 4 * scale);

  ctx.fillStyle = type === 'enemy_spawn' ? '#ff4444' :
                  type === 'loot_chest' ? '#ffaa00' :
                  '#888';

  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
}

function getRoomColor(type: string): string {
  switch (type) {
    case 'start':
      return '#4caf50';
    case 'boss':
      return '#f44336';
    case 'treasure':
      return '#ffc107';
    case 'secret':
      return '#9c27b0';
    case 'rest':
      return '#2196f3';
    case 'ambush':
      return '#ff9800';
    default:
      return '#e0e0e0';
  }
}
