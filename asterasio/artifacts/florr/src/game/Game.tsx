import { useEffect, useRef, useCallback, useState } from "react";
import type { GameState, InputState } from "./types";
import { createInitialGameState, spawnMob, resizePetalSlots, makePetal, generateInventory, makeInventoryItem } from "./gameState";
import { renderGame, bakeFlowerFrame } from "./renderer";
import { preloadAssets } from "./assets";
import { MOB_DEFS, MOB_NAMES, RARITY_LIST, RARITY_COLOR, TILE_SIZE } from "./constants";
import { BIOME_SPAWN } from "./biome";
import type { Rarity, Biome } from "./constants";
import { MOB_PARTS } from "./mobParts";
import type { SlotItem, DragInfo, DragSource } from "./slotTypes";
import HUD from "../components/HUD";
import Chat from "../components/Chat";
import InventoryPanel from "../components/InventoryPanel";
import { BottomLeftButtons } from "../components/BottomLeftButtons";
import { petalUiSrc } from "../game/assets";
import { petalFrameStyle } from "../game/petalFrame";
import GameOverScreen from "../components/GameOverScreen";
import { updateGame, revivePlayer, getSummon } from "./update";
import { TileRenderer } from "./TileRenderer";
import { buildGardenWallTileData } from "./tileData";
import { wallImg, bgImg } from "./assets";
import { MobRenderer } from "./MobRenderer";
import { ensureGardenWallShape } from "./wallCollision";
import { spawnBots, botBrains } from "./bots";
import "./botBrainsQwen";
import { clusterSize, pieceCount, clusterScale } from "./orbitCopies";
import TouchControls from "./TouchControls";
import { BASE_ZOOM, ZOOM_OUT_SLACK, ZOOM_IN_MAX, ZOOM_FLOOR } from "./constants";
import { antennaeInfo,discInfo,cutterInfo,thirdEyeInfo } from "./view";
let chatIdCounter = 0;
const SWAP_IN_RELOADS = true; // 入れ替えて出したペタルも、リロードしてから出る(falseだと、すぐ出る)
// ── ドラッグ演出の調整 ──
const DRAG_GHOST_SIZE = 56; // 運んでいるペタルの基準サイズ(px)
const DRAG_CARRY_SCALE = 1.10; // 運んでいる間、少しだけ大きく
const DRAG_SWAY_DEG = 6; // 左右揺れ(コサイン)の角度
const DRAG_SWAY_PX = 3; // 左右揺れの幅(px)
const DRAG_SWAY_HZ = 1.25; // 揺れの速さ(1秒あたりの往復)
const DRAG_SETTLE_MS = 170; // スロットに滑らかに収まる時間
const TOUCH_DRAG_HOLD_MS = 200; // タッチ: この長さ押したら持ち上げ
const TOUCH_DRAG_CANCEL_PX = 12; // 持ち上がる前にこれだけ動いたらスクロール扱い
function cid() { return `c${++chatIdCounter}`; }

interface GameProps {
  selectedMap?: Biome;
  onBack: () => void;
  onRetry: () => void;
}

interface DebugStats {
  fps: number; objCount: number; tickMs: number; collisionChecks: number;
  frameTimeMs: number; renderTimeMs: number; collisionTimeMs: number; targetingTimeMs: number;
  mobCount: number; normalMobCount: number; largeMobCount: number;
  visibleMobCount: number; culledMobCount: number; sections: string;
}

// Default starting petals — mirrors gameState DEFAULT_PETAL_TEMPLATES
const INITIAL_PRIMARY: (SlotItem | null)[] = [
{ name: 'basic', file: 'basic.svg', damage: 10, heal: 0, health: 10, reload: 2.5, radius: 80, rarity: 'common', rendererId: 0 },
{ name: 'basic', file: 'basic.svg', damage: 10, heal: 0, health: 10, reload: 2.5, radius: 80, rarity: 'common', rendererId: 0 },
{ name: 'basic', file: 'basic.svg', damage: 10, heal: 0, health: 10, reload: 2.5, radius: 80, rarity: 'common', rendererId: 0 },
  { name: 'leaf',  file: 'leaf.svg',  damage: 8,  heal: 0, health: 20, reload: 2.5, radius: 88, rarity: 'common', rendererId: 22, specialStats: { healPerSecond: 1.0 } },
  { name: 'leaf',  file: 'leaf.svg',  damage: 8,  heal: 0, health: 20, reload: 2.5, radius: 88, rarity: 'common', rendererId: 22, specialStats: { healPerSecond: 1.0 } },
];

  export default function Game({ selectedMap = "garden", onBack, onRetry }: GameProps) {

   
  const stateRef     = useRef<GameState | null>(null);
    const slotFxRef = useRef<({ reload: number; hp: number; stacks?: number } | null)[]>([]);
    const deadRef = useRef(false);
    const [isDead, setIsDead] = useState(false);
    const [deathClosed, setDeathClosed] = useState(false);  
    const canvasRef    = useRef<HTMLCanvasElement>(null);
    const glCanvasRef = useRef<HTMLCanvasElement>(null);
    const tileRef = useRef<TileRenderer | null>(null);
    const mobGlCanvasRef = useRef<HTMLCanvasElement>(null);
    const topCanvasRef = useRef<HTMLCanvasElement>(null);
    const mobRef = useRef<MobRenderer | null>(null);
  const inputRef     = useRef<InputState>({ up: false, down: false, left: false, right: false, attack: false, defend: false });
    const zoomRef = useRef<number>(BASE_ZOOM);
    const viewZoomRef = useRef<number>(BASE_ZOOM);  // 実際に描画に使うズーム(なめらかに、目標へ近づく)
    const zoomMinRef = useRef<number>(BASE_ZOOM);   // いまの、引く側の限界
    const zoomFracRef = useRef<number>(0); // ズームの位置の割合(0=最大視野、1=寄る側の上限。対数)。触覚で限界が動いても、割合は保つ
    const lastVisionRef = useRef<number>(1);
    // const zoomRef      = useRef<number>(0.125); // TILE_SIZE=512; 0.125×512=64 screen-px/tile
  const rafRef       = useRef<number>(0);
 const lastTsRef    = useRef<number>(0);
const closeChatRef = useRef<(() => void) | null>(null);
  const hudAccum = useRef(0);
  const [debugVisible, setDebugVisible] = useState(false);
  const debugVisibleRef = useRef(false);
  useEffect(() => { debugVisibleRef.current = debugVisible; }, [debugVisible]);
  const [entryRadius, setEntryRadius] = useState(0) ;
  const showHitboxesRef = useRef(false);
  const showGridRef     = useRef(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [debugStats, setDebugStats] = useState<DebugStats>({
    fps: 0, objCount: 0, tickMs: 0, collisionChecks: 0,
    frameTimeMs: 0, renderTimeMs: 0, collisionTimeMs: 0, targetingTimeMs: 0,
    mobCount: 0, normalMobCount: 0, largeMobCount: 0,visibleMobCount: 0,culledMobCount: 0, sections: "" // ← 追加 にする
  });
  const debugFrameCount = useRef(0);
  const debugAccumMs    = useRef(0);
  const debugFrameTimeAccumMs     = useRef(0);
  const debugCollisionTimeAccumMs = useRef(0);
  const debugTargetingTimeAccumMs = useRef(0);
  const debugRenderTimeAccumMs    = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  // ── HUD core data ──────────────────────────────────────────────────────────
  const [hudCore, setHudCore] = useState({
    health: 200, maxHealth: 200, shield: 0, xp: 0, xpNeeded: 50,
    level: 1, score: 0, kills: 0, muteki: false, attacking: false,
  });

  // ── Petal slot state ───────────────────────────────────────────────────────
  const [primarySlots,   setPrimarySlots]   = useState<(SlotItem | null)[]>([...INITIAL_PRIMARY]);
  const [secondarySlots, setSecondarySlots] = useState<(SlotItem | null)[]>(Array(5).fill(null));
  const [inventoryItems, setInventoryItems] = useState<SlotItem[]>(() => generateInventory());

  // Stable refs to always get current state in callbacks without stale closures
  const primarySlotsRef   = useRef(primarySlots);
  const secondarySlotsRef = useRef(secondarySlots);
  const inventoryItemsRef = useRef(inventoryItems);
  const dragRef           = useRef<DragInfo | null>(null);

  useEffect(() => { primarySlotsRef.current   = primarySlots;   }, [primarySlots]);
  useEffect(() => { secondarySlotsRef.current = secondarySlots; }, [secondarySlots]);
  useEffect(() => { inventoryItemsRef.current = inventoryItems; }, [inventoryItems]);

  // ── Drag state ─────────────────────────────────────────────────────────────
    const [drag, setDrag] = useState<DragInfo | null>(null);
    // 位置は毎フレームrefから直接transformへ(再レンダーを起こさない)
    const dragPointerRef = useRef({ x: 0, y: 0 });
    const dragGhostRef = useRef<HTMLDivElement>(null);
    const dragStartAtRef = useRef(0);
    const activePointerIdRef = useRef<number | null>(null);
    const settlingRef = useRef(false); // 収まりアニメーション中
    const settleRafRef = useRef(0);
    const lastDragEndRef = useRef(0); // 直後のクリック(装備)を誤爆させない
    const pendingTouchRef = useRef<{
    pointerId: number; index: number; item: SlotItem;
    x: number; y: number; timer: number;
    } | null>(null);
    const pendingMouseRef = useRef<{
    pointerId: number; index: number; item: SlotItem; x: number; y: number;
    } | null>(null);
    useEffect(() => { dragRef.current = drag; }, [drag]);
  
  useEffect(() => {
  const maxRadius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 40;
  const duration = 1200; // 550 → 900(お好みで調整可)
  const start = performance.now();
  function step(now: number) {
  const t = Math.min(1, (now - start) / duration);
  const eased = t * t * t; // ease-in(最初ゆっくり→だんだん加速)
  setEntryRadius(maxRadius * eased);
  if (t < 1) requestAnimationFrame(step);
  else setEntryRadius(maxRadius);
  }
  requestAnimationFrame(step);
  }, []);

  
  // Cursor style while dragging
  useEffect(() => {
    if (drag) {
      document.body.style.cursor    = "grabbing";
      document.body.style.userSelect = "none";
    } else {
      document.body.style.cursor    = "";
      document.body.style.userSelect = "";
    }
  }, [drag]);

  const [chatMsgs, setChatMsgs] = useState<{ id: string; text: string; color: string; time?: number }[]>([]);
  function pushChat(text: string, color = "#ffffff") {
  setChatMsgs(prev => [...prev.slice(-20), { id: cid(), text, color, time: Date.now() }]);
  }

  const resizeCanvas = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width  = window.innerWidth;
    c.height = window.innerHeight;
  }, []);

  // ── Touch device detection ─────────────────────────────────────────────────
  useEffect(() => {
    const mql = window.matchMedia("(pointer: coarse)");
    setIsTouchDevice(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  // ── Asset preload ──────────────────────────────────────────────────────────
  useEffect(() => {
    const mobFiles   = [...new Set(Object.values(MOB_DEFS).map(d => d.file))];
    const petalFiles = ["basic.svg","leaf.svg","rock.svg","stinger.svg","rose.svg","cactus.svg","lightning.svg"];
    preloadAssets(mobFiles, petalFiles, MOB_PARTS, (progress) => setLoadProgress(progress.percent)).then(() => {
      setLoadProgress(100);
      setLoaded(true);
    });
  }, []);

  // ── Sync primarySlots → game engine (skip first render) ───────────────────
  const firstSyncDone = useRef(false);
  useEffect(() => {
    if (!firstSyncDone.current) { firstSyncDone.current = true; return; }
    const state = stateRef.current;
    if (!state) return;
    const templates = primarySlotsRef.current.filter(Boolean) as SlotItem[];
    const old = state.player.petals;
    // Shared angle = first surviving petal's angle so all petals stay in sync
    const sharedAngle = old.length > 0 ? old[0].angle : 0;
    // スロットの番号で、前のペタルと見比べる(1つ出し入れしても、ほかのペタルは作り直さない)
    const oldByKey = new Map<string, (typeof old)[number]>();
    old.forEach((pt, i) => oldByKey.set(`${pt.slot ?? i}:${pt.sub ?? 0}`, pt));
    const total = templates.reduce((sum, t) => sum + pieceCount(t.name, t.rarity), 0);
    const list: typeof old = [];
    let n = 0;
    primarySlotsRef.current.forEach((t, s) => {
      if (!t) return;
        const cl = clusterSize(t.name, t.rarity);
        const copies = pieceCount(t.name, t.rarity);
        for (let k = 0; k < copies; k++) {
          const cf = cl > 1
            ? { cluster: cl, clusterIndex: k, radius: t.radius * clusterScale(cl) }
            : { cluster: undefined, clusterIndex: undefined, radius: t.radius };
        const ex = oldByKey.get(`${s}:${k}`);
        if (ex && ex.name === t.name && ex.rarity === t.rarity) {
                      list.push({ ...ex, slot: s, sub: k, ...cf, damage: t.damage, heal: t.heal,
            maxHealth: t.health, reload: t.reload, rendererId: t.rendererId,
            specialStats: t.specialStats });
        } else {
          const reloading = SWAP_IN_RELOADS && t.reload > 0;
          list.push({
            ...makePetal(t, n, total), slot: s, sub: k, ...cf, angle: sharedAngle,
            ...(reloading ? { active: false, retractTimer: t.reload, spawnAnim: 0 } : {}),
          });
        }
        n++;
      }
    });
    state.player.petals = list;
  }, [primarySlots]);

  // ── Drop logic ─────────────────────────────────────────────────────────────
  const executeDrop = useCallback((
    dragInfo: DragInfo,
    targetSrc: DragSource | 'outside',
    targetIdx: number,
  ) => {
    const pSlots = [...primarySlotsRef.current];
    const sSlots = [...secondarySlotsRef.current];
    let   inv    = [...inventoryItemsRef.current];

    // A drag equips/moves one physical item from a stack, never the whole stack.
    const dragItem = { ...dragInfo.item, count: 1 };

    const addToInventory = (item: SlotItem) => {
      const key = `${item.name}::${item.rarity}`;
      const existing = inv.find(i => `${i.name}::${i.rarity}` === key);
      if (existing) existing.count = (existing.count ?? 1) + (item.count ?? 1);
      else inv.push({ ...item, count: item.count ?? 1 });
    };

    // 1. Remove from source
    if      (dragInfo.source === 'primary')   { pSlots[dragInfo.index] = null; }
    else if (dragInfo.source === 'secondary') { sSlots[dragInfo.index] = null; }
    else {
      const sourceItem = inv[dragInfo.index];
      if (sourceItem) {
        sourceItem.count = (sourceItem.count ?? 1) - 1;
        if (sourceItem.count <= 0) inv.splice(dragInfo.index, 1);
      }
    }

    // 2. Place at target
    if (targetSrc === 'primary' || targetSrc === 'secondary') {
      const slots    = targetSrc === 'primary' ? pSlots : sSlots;
      const displaced = slots[targetIdx] ?? null;
      slots[targetIdx] = dragItem;
      if (displaced) {
        if      (dragInfo.source === 'primary')   pSlots[dragInfo.index] = displaced;
        else if (dragInfo.source === 'secondary') sSlots[dragInfo.index] = displaced;
        else    addToInventory(displaced);
      }
    } else {
      // outside or inventory panel → item goes to inventory
      addToInventory(dragItem);
    }

    setPrimarySlots(pSlots);
    setSecondarySlots(sSlots);
    setInventoryItems(inv);
  }, []);
    // ── Drag helpers(Pointer Events: マウス+タッチ共通) ─────────────────────
    const cancelPendingTouch = useCallback(() => {
    const p = pendingTouchRef.current;
    if (p) { window.clearTimeout(p.timer); pendingTouchRef.current = null; }
    }, []);

    const startDrag = useCallback((info: DragInfo, pointerId: number, x: number, y: number) => {
    if (settlingRef.current) return;
    cancelPendingTouch();
    activePointerIdRef.current = pointerId;
    dragPointerRef.current = { x, y };
    dragStartAtRef.current = performance.now();
    dragRef.current = info;
    setDrag(info);
    }, [cancelPendingTouch]);

    const endDrag = useCallback(() => {
    activePointerIdRef.current = null;
    dragRef.current = null;
    lastDragEndRef.current = performance.now();
    setDrag(null);
    }, []);

    /** 落とした先がスロットなら、ゴーストをその中心へ滑らかに収めてから確定 */
    const settleIntoSlot = useCallback((
    d: DragInfo, targetEl: HTMLElement, targetSrc: DragSource, targetIdx: number,
    ) => {
    const ghost = dragGhostRef.current;
    if (!ghost) { executeDrop(d, targetSrc, targetIdx); endDrag(); return; }
    settlingRef.current = true;
    dragRef.current = null;
    activePointerIdRef.current = null;
    const rect = targetEl.getBoundingClientRect();
    const sx = dragPointerRef.current.x, sy = dragPointerRef.current.y;
    const tx = rect.left + rect.width / 2, ty = rect.top + rect.height / 2;
    const fromScale = DRAG_CARRY_SCALE, toScale = rect.width / DRAG_GHOST_SIZE;
    const t0 = performance.now();
    const step = (now: number) => {
    const t = Math.min(1, (now - t0) / DRAG_SETTLE_MS);
    const e = 1 - Math.pow(1 - t, 3); // ease-out
    const x = sx + (tx - sx) * e - DRAG_GHOST_SIZE / 2;
    const y = sy + (ty - sy) * e - DRAG_GHOST_SIZE / 2;
    const sc = fromScale + (toScale - fromScale) * e;
    ghost.style.transform = `translate(${x}px, ${y}px) rotate(0deg) scale(${sc})`;
    if (t < 1) { settleRafRef.current = requestAnimationFrame(step); return; }
    settlingRef.current = false;
    executeDrop(d, targetSrc, targetIdx);
    endDrag();
    };
    settleRafRef.current = requestAnimationFrame(step);
    }, [executeDrop, endDrag]);

    // 持ち運び中の揺れ(コサイン)。setStateせずDOMを直接動かす
    useEffect(() => {
    if (!drag) return;
    let raf = 0;
    const loop = (now: number) => {
    const g = dragGhostRef.current;
    if (g && !settlingRef.current) {
    const t = (now - dragStartAtRef.current) / 1000;
    const ramp = Math.min(1, t / 0.15); // 持ち上げた直後は揺れを立ち上げる
    const c = Math.cos(t * Math.PI * 2 * DRAG_SWAY_HZ) * ramp;
    const x = dragPointerRef.current.x + c * DRAG_SWAY_PX - DRAG_GHOST_SIZE / 2;
    const y = dragPointerRef.current.y - DRAG_GHOST_SIZE / 2;
    g.style.transform = `translate(${x}px, ${y}px) rotate(${c * DRAG_SWAY_DEG}deg) scale(${DRAG_CARRY_SCALE})`;
    }
    raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    }, [drag]);

    // アンマウント時の後片付け
    useEffect(() => () => {
    if (pendingTouchRef.current) window.clearTimeout(pendingTouchRef.current.timer);
    cancelAnimationFrame(settleRafRef.current);
    }, []);
    
  // ── Global drag mouse listeners (added once) ───────────────────────────────
    useEffect(() => {
    const findDropTarget = (x: number, y: number) => {
    let node: Element | null = document.elementFromPoint(x, y);
    while (node) {
    const src = node.getAttribute("data-slot-source") as DragSource | null;
    const idx = node.getAttribute("data-slot-index");
    if ((src === "primary" || src === "secondary") && idx !== null) {
    return { src, idx: parseInt(idx, 10), el: node as HTMLElement };
    }
    if (node.getAttribute("data-inventory-panel")) {
    return { src: "inventory" as const, idx: 0, el: node as HTMLElement };
    }
    node = node.parentElement;
    }
    return { src: "outside" as const, idx: 0, el: null };
    };

      const onMove = (e: PointerEvent) => {
      const pm = pendingMouseRef.current;
      if (pm && e.pointerId === pm.pointerId) {
      if (Math.hypot(e.clientX - pm.x, e.clientY - pm.y) > 6) {
      pendingMouseRef.current = null;
      startDrag({ source: 'inventory', index: pm.index, item: pm.item }, pm.pointerId, e.clientX, e.clientY);
      }
      }
      const pend = pendingTouchRef.current;
    if (pend && e.pointerId === pend.pointerId) {
    dragPointerRef.current = { x: e.clientX, y: e.clientY };
    if (Math.hypot(e.clientX - pend.x, e.clientY - pend.y) > TOUCH_DRAG_CANCEL_PX) {
    cancelPendingTouch(); // 長押し前に動いた = スクロール
    }
    }
    if (!dragRef.current || e.pointerId !== activePointerIdRef.current) return;
    dragPointerRef.current = { x: e.clientX, y: e.clientY };
    if (e.cancelable) e.preventDefault();
    };

      const onUp = (e: PointerEvent) => {
      if (pendingMouseRef.current?.pointerId === e.pointerId) pendingMouseRef.current = null;
      if (pendingTouchRef.current?.pointerId === e.pointerId) cancelPendingTouch();
    const d = dragRef.current;
    if (!d || e.pointerId !== activePointerIdRef.current || settlingRef.current) return;
    const hit = findDropTarget(e.clientX, e.clientY);
    if ((hit.src === "primary" || hit.src === "secondary") && hit.el) {
    settleIntoSlot(d, hit.el, hit.src, hit.idx);
    } else {
    executeDrop(d, hit.src, hit.idx);
    endDrag();
    }
    };

    // ブラウザにジェスチャを奪われた等: 何も確定せず持ち上げを取り消す
      const onCancel = (e: PointerEvent) => {
      if (pendingMouseRef.current?.pointerId === e.pointerId) pendingMouseRef.current = null;
      if (pendingTouchRef.current?.pointerId === e.pointerId) cancelPendingTouch();
    if (dragRef.current && e.pointerId === activePointerIdRef.current && !settlingRef.current) endDrag();
    };

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onCancel);
    };
    }, [executeDrop, endDrag, settleIntoSlot, cancelPendingTouch]);

  // ── Slot drag start handlers ───────────────────────────────────────────────
    const handleSlotPointerDown = useCallback((
    source: 'primary' | 'secondary', idx: number, item: SlotItem, e: React.PointerEvent
    ) => {
    if (settlingRef.current) return;
    e.stopPropagation();
    if (e.pointerType === "mouse") e.preventDefault();
    startDrag({ source, index: idx, item }, e.pointerId, e.clientX, e.clientY);
    }, [startDrag]);

    const handleSlotShiftClick = useCallback((source: 'primary' | 'secondary', idx: number) => {
    if (settlingRef.current) return;
    const slots = source === 'primary' ? primarySlotsRef.current : secondarySlotsRef.current;
    const item  = slots[idx];
    if (!item) return;
    if (source === 'primary') {
      setPrimarySlots(prev => { const n = [...prev]; n[idx] = null; return n; });
    } else {
      setSecondarySlots(prev => { const n = [...prev]; n[idx] = null; return n; });
    }
    setInventoryItems(prev => {
      const next = [...prev];
      const existing = next.find(i => i.name === item.name && i.rarity === item.rarity);
      if (existing) existing.count = (existing.count ?? 1) + 1;
      else next.push({ ...item, count: 1 });
      return next;
    });
  }, []);

  // ── Inventory handlers ─────────────────────────────────────────────────────
    const handleInventoryClick = useCallback((idx: number) => {
    if (settlingRef.current || performance.now() - lastDragEndRef.current < 300) return;
    const item = inventoryItemsRef.current[idx];
    if (!item) return;
    const pSlots = [...primarySlotsRef.current];
    const firstP  = pSlots.findIndex(s => s === null);
    if (firstP !== -1) {
      pSlots[firstP] = item;
      setPrimarySlots(pSlots);
       setInventoryItems(prev => {
         const next = [...prev];
         const current = next[idx];
         if (!current) return next;
         current.count = (current.count ?? 1) - 1;
         return current.count > 0 ? next : next.filter((_, i) => i !== idx);
       });
      return;
    }
    const sSlots = [...secondarySlotsRef.current];
    const firstS = sSlots.findIndex(s => s === null);
    if (firstS !== -1) {
      sSlots[firstS] = item;
      setSecondarySlots(sSlots);
       setInventoryItems(prev => {
         const next = [...prev];
         const current = next[idx];
         if (!current) return next;
         current.count = (current.count ?? 1) - 1;
         return current.count > 0 ? next : next.filter((_, i) => i !== idx);
       });
      return;
    }
    pushChat("", "#ff6666");
  }, []);

    const handleInventoryPointerDown = useCallback((
    idx: number, item: SlotItem, e: React.PointerEvent
    ) => {
    if (settlingRef.current) return;
    e.stopPropagation();
      if (e.pointerType === "mouse") {
      e.preventDefault();
      // ただのクリックではドラッグゴーストを出さない(6px動いて初めてドラッグ)
pendingMouseRef.current=null;
  pendingMouseRef.current = { pointerId: e.pointerId, index: idx, item, x: e.clientX, y: e.clientY };
      return;
      }
    // タッチ: 短く押して離す=タップ装備、少し長押し=ドラッグ、先に動いたらスクロール
    cancelPendingTouch();
    dragPointerRef.current = { x: e.clientX, y: e.clientY };
    const timer = window.setTimeout(() => {
    const p = pendingTouchRef.current;
    if (!p || p.pointerId !== e.pointerId) return;
    pendingTouchRef.current = null;
    startDrag(
    { source: 'inventory', index: idx, item },
    p.pointerId, dragPointerRef.current.x, dragPointerRef.current.y,
    );
    try { navigator.vibrate?.(8); } catch { /* 非対応端末では無視 */ }
    }, TOUCH_DRAG_HOLD_MS);
    pendingTouchRef.current = {
    pointerId: e.pointerId, index: idx, item, x: e.clientX, y: e.clientY, timer,
    };
    }, [startDrag, cancelPendingTouch, ]);
    

    
  // ── Game loop ──────────────────────────────────────────────────────────────
  const gameLoop = useCallback((ts: number) => {
    const state  = stateRef.current;
    const canvas = canvasRef.current;
    if (!state || !canvas) return;

    const rawFrameTimeMs = ts - lastTsRef.current; // キャップ前の素の間隔(表示専用)
    const dt = Math.max(0, Math.min(rawFrameTimeMs / 1000, 0.05)); // マイナスにならないように、下限を0にする
    lastTsRef.current = ts;
    // 触覚(antennae): 視野の倍率と、見た目のレアリティ
    
    const ant = antennaeInfo(primarySlotsRef.current);
    state.antennae = ant.rarity as typeof state.antennae;
    
    const dsc = discInfo(primarySlotsRef.current);
    state.disc = dsc.rarity as typeof state.disc;
    state.discReduce = dsc.reduce;
    
    const cut = cutterInfo(primarySlotsRef.current);
    state.cutter = cut.rarity as typeof state.cutter;
    state.cutterDamage = cut.damage;

    const te = thirdEyeInfo(primarySlotsRef.current);
    state.thirdEye = te.rarity as typeof state.thirdEye;
    state.thirdEyeRange = te.range;
    
    const vm = ant.mult;
    const newZoomMin = Math.max(ZOOM_FLOOR, (BASE_ZOOM / vm) * ZOOM_OUT_SLACK);
    zoomMinRef.current = newZoomMin;
    // 割合を保ったまま、限界の間に置く(触覚を付けると、割合のまま、視野が広がる)
    const lnMin = Math.log(newZoomMin), lnMax = Math.log(Math.max(newZoomMin, ZOOM_IN_MAX));
    zoomRef.current = Math.exp(lnMin + Math.max(0, Math.min(1, zoomFracRef.current)) * (lnMax - lnMin));
    
    // 実際の描画ズームは、なめらかに(対数で近づける)
    const kz = 1 - Math.exp(-6 * dt);
    viewZoomRef.current = Math.exp(Math.log(viewZoomRef.current) + (Math.log(zoomRef.current) - Math.log(viewZoomRef.current)) * kz);
    const zoom = viewZoomRef.current;
    
    
    const t0           = performance.now();
    const updateResult = updateGame(
      state, inputRef.current, dt,
      canvas.width, canvas.height, zoom,
      debugVisibleRef.current,
    );

    if (state.player.dead !== deadRef.current) {
      deadRef.current = state.player.dead;
      setIsDead(state.player.dead);
      if (state.player.dead) pushChat("You died.  /revive to come back", "#ff6666");
      else setDeathClosed(false);
    }
    
    // スロットの表示用: リロードの進み(0→1)とペタルのHP(0〜1)。1スロットに複数枚あるときは、平均を出す
    {
      const bySlot = new Map<number, typeof state.player.petals>();
     // let mobById: Map<string, (typeof state.mobs)[number]> | null = null;
      state.player.petals.forEach((pt, i) => {
        const si = pt.slot ?? i;
        const arr = bySlot.get(si);
        if (arr) arr.push(pt); else bySlot.set(si, [pt]);
      });
      const fx: ({ reload: number; hp: number; stacks: number } | null)[] = [];
      primarySlotsRef.current.forEach((s, si) => {
        const group = s ? bySlot.get(si) : undefined;
        if (!s || !group || group.length === 0) { fx.push(null); return; }
        let reload = 0, hp = 0;
        const multi = group.length > 1;
        for (const pt of group) {
          const ready = pt.active || !!pt.summonId; // 出ている、または召喚物が居る間は、完了扱い
          reload += ready ? 1 : (pt.reload > 0 ? 1 - Math.max(0, Math.min(1, pt.retractTimer / pt.reload)) : 1);

          if (pt.name === "stick" && pt.active) {   // stick: 砂嵐の体力(最大2体、出ていない分は0)
            let sum = 0;
            for (const id of pt.summonIds ?? []) {
              const m = getSummon(id);
              if (m && !m.dead) sum += Math.max(0, Math.min(1, m.health / m.maxHealth));
            }
            hp += sum / 2;
          } else if (pt.summonId) {                 // 卵: 召喚物の体力
            const m = getSummon(pt.summonId);
            hp += m && !m.dead ? Math.max(0, Math.min(1, m.health / m.maxHealth)) : 0;
          } else if (pt.active) {                   // 出ているペタル: 自分の体力
            hp += Math.max(0, Math.min(1, pt.currentHealth / pt.maxHealth));
          } else {                                  // リロード中: 複数枚のスロットでは0、1枚だけなら満タン
            hp += multi ? 0 : 1;
          }
        }
      fx.push({ reload: reload / group.length, hp: hp / group.length, stacks: group[0].name === "totem" ? state.totemStacks.length : group[0].name === "root" ? (state.rootStacks ?? 0) : 0 });
      });
      slotFxRef.current = fx;
    }
    
    if (state.pendingPickups.length > 0) {
    const pickups = state.pendingPickups.splice(0, state.pendingPickups.length);
    setInventoryItems(prev => {
    const next = [...prev];
    for (const pu of pickups) {
    const item = makeInventoryItem(pu.key, pu.rarity, 1);
    if (!item) continue;
    const existing = next.find(i => i.name === item.name && i.rarity === item.rarity);
    if (existing) existing.count = (existing.count ?? 1) + 1;
    else next.push(item);
    }
    return next;
    });
    }

    const ctx = canvas.getContext("2d");
    const top = topCanvasRef.current;
    if (top && (top.width !== canvas.width || top.height !== canvas.height)) { top.width = canvas.width; top.height = canvas.height; }
    const ctxHigh = top ? top.getContext("2d") : null;
    const tRenderStart   = debugVisibleRef.current ? performance.now() : 0;
    const tiles = tileRef.current;
    const glOk = !!tiles && tiles.ready;
    if (tiles && glOk) { tiles.resize(canvas.width, canvas.height); tiles.render(state.camera.x, state.camera.y, zoom,); }
    const renderResult = ctx
      ? renderGame(ctx, state, canvas.width, canvas.height, zoom, showHitboxesRef.current, showGridRef.current, glOk, mobRef.current, ctxHigh)


    : { visibleMobCount: 0, culledMobCount: 0 };
    const renderTimeMs  = debugVisibleRef.current ? performance.now() - tRenderStart : 0;
    const tickMs = performance.now() - t0;

    debugAccumMs.current             += tickMs;
    debugFrameTimeAccumMs.current    += rawFrameTimeMs;
    debugCollisionTimeAccumMs.current += updateResult.collisionTimeMs;
    debugTargetingTimeAccumMs.current += updateResult.targetingTimeMs;
    debugRenderTimeAccumMs.current    += renderTimeMs;
    debugFrameCount.current++;
    if (debugFrameCount.current >= 30) {
      const avgTick       = debugAccumMs.current / debugFrameCount.current;
      const avgFrameTime  = debugFrameTimeAccumMs.current / debugFrameCount.current;
      const avgCollision  = debugCollisionTimeAccumMs.current / debugFrameCount.current;
      const avgTargeting  = debugTargetingTimeAccumMs.current / debugFrameCount.current;
      const avgRender     = debugRenderTimeAccumMs.current / debugFrameCount.current;
      const fps = debugFrameCount.current / (debugFrameTimeAccumMs.current / 1000);
      setDebugStats({
        fps: Math.round(fps),
        objCount: state.mobs.filter(m => !m.dead).length + state.player.petals.length + state.particles.length,
        tickMs: Math.round(avgTick * 100) / 100,
        collisionChecks: updateResult.collisionChecks,
        frameTimeMs: Math.round(avgFrameTime * 100) / 100,
        renderTimeMs: Math.round(avgRender * 100) / 100,
        collisionTimeMs: Math.round(avgCollision * 100) / 100,
        targetingTimeMs: Math.round(avgTargeting * 100) / 100,
        
        mobCount: updateResult.mobCount,
        normalMobCount: updateResult.normalMobCount,
        largeMobCount: updateResult.largeMobCount,
       
        visibleMobCount: renderResult.visibleMobCount, // ← 追加
        culledMobCount: renderResult.culledMobCount, // ← 追加
      sections: (updateResult.sections ?? "") + "\n" + (renderResult.sections ?? ""),
      });
      
      debugAccumMs.current              = 0;
      debugFrameTimeAccumMs.current     = 0;
      debugCollisionTimeAccumMs.current = 0;
      debugTargetingTimeAccumMs.current = 0;
      debugRenderTimeAccumMs.current    = 0;
      debugFrameCount.current           = 0;
    }

    const { player: p } = state;
    hudAccum.current += dt * 1000;
    if (hudAccum.current >= 100) {
      hudAccum.current %= 100;
      setHudCore({
        health: p.health, maxHealth: p.maxHealth, shield: p.shield,
        xp: p.xp, xpNeeded: Math.floor(50 * Math.pow(1.4, p.level - 1)),
        level: p.level, score: p.score, kills: state.kills,
        muteki: state.muteki, attacking: inputRef.current.attack,
      });
    }
    

    rafRef.current = requestAnimationFrame(gameLoop);
  }, []);

  // ── Main setup effect ──────────────────────────────────────────────────────
 
    
    useEffect(() => {
    if (!loaded) return;

    const spawn = BIOME_SPAWN[selectedMap];
    stateRef.current = createInitialGameState(spawn?.x, spawn?.y, selectedMap);tileRef.current?.dispose();
   // mobRef.current?.dispose();
   // mobRef.current = null;
    tileRef.current = null;
      
      ensureGardenWallShape();

      
    const glc = glCanvasRef.current;
    if (glc && selectedMap === "garden" && new URLSearchParams(window.location.search).get("render") !== "canvas") {
      const tr = TileRenderer.create(glc, {
        tileSize: TILE_SIZE,
        wallColor: [0x69 / 255, 0x46 / 255, 0x2e / 255],
        bgColor: [0x5d / 255, 0xac / 255, 0x44 / 255],
      });
      if (tr) {
        tr.setTileData(buildGardenWallTileData());
        tr.setWallImages({ c: wallImg("dirt_c"), l: wallImg("dirt_l"), tl: wallImg("dirt_tl"), tri: wallImg("dirt_tri") });
        const bg = bgImg("garden");
        if (bg && bg.naturalWidth > 0) tr.setBackground(bg, bg.naturalWidth, bg.naturalHeight);
        tileRef.current = tr;
      }
    }

    mobRef.current?.dispose();
    mobRef.current = null;
    const mgc = mobGlCanvasRef.current;
    if (mgc && new URLSearchParams(window.location.search).get("mobgl") !== "0") {
      const mr = MobRenderer.create(mgc, 64);
      if (mr) {
        mr.setFlowerBaker(bakeFlowerFrame);
        mr.preload(
          Object.entries(MOB_DEFS)
          .filter(([name, d]) => (d.biome as readonly string[]).includes(selectedMap) )
            .map(([name, d]) => ({ name, file: d.file })),
        );
        mobRef.current = mr;
      }
    }
    
  
    
    
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // ── Slot swap helpers ──
    const SWAP_COOLDOWN_MS = 0;      // 同じスロットを入れ替えられる間隔(ミリ秒)。大きいほど連打しにくい
    const lastSwapAt: number[] = [];   // スロットごとの前回の入れ替え時刻
    let lastSwapAllAt = 0;

    const swapSlot = (idx: number) => {
      const now = performance.now();
      if (now - (lastSwapAt[idx] ?? -1e9) < SWAP_COOLDOWN_MS) return;
      const pSlots = [...primarySlotsRef.current];
      const sSlots = [...secondarySlotsRef.current];
      if (idx >= pSlots.length) return;
      lastSwapAt[idx] = now;
      const tmp  = pSlots[idx];
      pSlots[idx] = sSlots[idx] ?? null;
      sSlots[idx] = tmp ?? null;
      setPrimarySlots(pSlots);
      setSecondarySlots(sSlots);
    };

    const swapAllSlots = () => {
      const now = performance.now();
      if (now - lastSwapAllAt < SWAP_COOLDOWN_MS) return;
      const pSlots = [...primarySlotsRef.current];
      const sSlots = [...secondarySlotsRef.current];
      let changed = false;
      for (let i = 0; i < pSlots.length; i++) {
        const s = sSlots[i];
        if (!s) continue;                      // secondary empty → skip
        if (s.file === pSlots[i]?.file) continue; // same petal type → skip
        const tmp = pSlots[i];
        pSlots[i] = s;
        sSlots[i] = tmp ?? null;
        changed = true;
      }
      if (changed) {
        lastSwapAllAt = now;
        setPrimarySlots(pSlots);
        setSecondarySlots(sSlots);
      }
    };

    let shiftHeld = false, rightHeld = false;
    const syncDefend = () => { inputRef.current.defend = shiftHeld || rightHeld; };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ";") { e.preventDefault(); setDebugVisible(v => !v); return; }
      if (e.key === "f" || e.key === "F") { showHitboxesRef.current = !showHitboxesRef.current; return; }
      if (e.key === "g" || e.key === "G") { showGridRef.current     = !showGridRef.current;     return; }
      if (e.key === "z" || e.key === "Z") {
        const el = document.activeElement as HTMLElement;
        if (el?.tagName !== "INPUT") { e.preventDefault(); setInventoryOpen(v => !v); return; }
      }
      if (document.activeElement && (document.activeElement as HTMLElement).tagName === "INPUT") return;

      // 1–9 and 0 keys: swap primary↔secondary for that slot
      // Shift(防御)中は e.key が記号("!"等)になるので、物理キーの e.code で判定
      const digit = /^(?:Digit|Numpad)([0-9])$/.exec(e.code);
      if (digit) {
        if (e.repeat) return; // 長押しの自動連打は入れ替えに使わない
        const n = parseInt(digit[1], 10);
        swapSlot(n === 0 ? 9 : n - 1);
        return;
      }

      // R: swap all slots (conditions enforced inside swapAllSlots)
      if (e.key === "r" || e.key === "R") { if (e.repeat) return; swapAllSlots(); return; }

      const inp = inputRef.current;
      switch (e.key.toLowerCase()) {
        case "w": case "arrowup":    inp.up    = true; break;
        case "s": case "arrowdown":  inp.down  = true; break;
        case "a": case "arrowleft":  inp.left  = true; break;
        case "d": case "arrowright": inp.right = true; break;
        case " ": e.preventDefault(); inp.attack = true; break;
      }
      if (e.key === "Shift") { e.preventDefault(); shiftHeld = true; syncDefend(); }
      if (["arrowup","arrowdown","arrowleft","arrowright"].includes(e.key.toLowerCase())) e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const inp = inputRef.current;
      switch (e.key.toLowerCase()) {
        case "w": case "arrowup":    inp.up    = false; break;
        case "s": case "arrowdown":  inp.down  = false; break;
        case "a": case "arrowleft":  inp.left  = false; break;
        case "d": case "arrowright": inp.right = false; break;
        case " ": inp.attack = false; break;
      }
    if (e.key === "Shift") { shiftHeld = false; syncDefend(); }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (e.target !== canvasRef.current) return;
      if (e.button === 0) inputRef.current.attack = true;
      if (e.button === 2) { rightHeld = true; syncDefend(); }
    };
    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) inputRef.current.attack = false;
      if (e.button === 2) { rightHeld = false; syncDefend(); }
    };
    const onContextMenu = (e: MouseEvent) => {
      if (e.target === canvasRef.current) e.preventDefault(); // 右クリックメニューを出さない
    };
    const onWheel = (e: WheelEvent) => {
      // Inventory owns its wheel events. Do not zoom the game while the
      // pointer is over the inventory's scroll viewport.
      if ((e.target as Element | null)?.closest?.("[data-inventory-scroll], [data-scroll-area]")) return;
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.92 : 1.09;
    zoomRef.current = Math.max(zoomMinRef.current, Math.min(ZOOM_IN_MAX, zoomRef.current * factor));
      {
      const lnMin = Math.log(zoomMinRef.current), lnMax = Math.log(Math.max(zoomMinRef.current, ZOOM_IN_MAX));
      zoomFracRef.current = lnMax > lnMin ? (Math.log(zoomRef.current) - lnMin) / (lnMax - lnMin) : 0;
    }};

    window.addEventListener("keydown",   onKeyDown);
    window.addEventListener("keyup",     onKeyUp);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup",   onMouseUp);
    window.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("wheel",     onWheel, { passive: false });

    lastTsRef.current = performance.now();
    rafRef.current    = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener("resize",    resizeCanvas);
      window.removeEventListener("keydown",   onKeyDown);
      window.removeEventListener("keyup",     onKeyUp);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup",   onMouseUp);
      window.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("wheel",     onWheel);
      cancelAnimationFrame(rafRef.current);
      tileRef.current?.dispose();
      tileRef.current = null;
      mobRef.current?.dispose();
      mobRef.current = null;
            
    
    };
  }, [loaded, gameLoop, resizeCanvas, selectedMap]);

  // ── Command handler ────────────────────────────────────────────────────────
  const handleCommand = useCallback((cmd: string) => {
    const state = stateRef.current;
    if (!state) return;
    const raw = cmd.trim();
    pushChat(`> ${raw}`, "rgba(200,200,200,0.7)");
    if (raw.toLowerCase() === "/revive") {
          if (revivePlayer(state)) pushChat("revived (2s invincible)", "#7cff7c");
          else pushChat("you are not dead", "#aaaaaa");
          closeChatRef.current?.(); return;
        }
    if (raw.toLowerCase() === "/muteki") {
      state.muteki = !state.muteki;
      pushChat(state.muteki ? "muteking" : "○ muteki off",
               state.muteki ? "#00ffff" : "#aaaaaa");
      closeChatRef.current?.(); return;
    }
    if (raw.toLowerCase() === "/ghost") {
      state.ghost = !state.ghost;
      pushChat(state.ghost ? "ghosting" : "○ ghost off",
               state.ghost ? "#aaddff" : "#aaaaaa");
      closeChatRef.current?.(); return;
    }

    const speedMatch = raw.match(/^\/speed\s+([\d.]+)$/i);
    if (speedMatch) {
      const mult = parseFloat(speedMatch[1]);
      if (isNaN(mult) || mult <= 0) { pushChat("unkonow number", "#ff6666"); return; }
      state.speedMult = mult;
      pushChat(`speed ×${mult}`, "#ffff55");
      closeChatRef.current?.(); return;
    }

    const healthMatch = raw.match(/^\/flower\s+health\s+(\d+)$/i);
    if (healthMatch) {
      const hp = parseInt(healthMatch[1], 10);
      if (isNaN(hp) || hp <= 0) { pushChat("unkonow numberrr", "#ff6666"); return; }
      state.player.maxHealth = hp;
      state.player.health    = hp;
      pushChat(`hp → ${hp} / ${hp}`, "#55ff88");
      closeChatRef.current?.(); return;
    }

    const bossMatch = raw.match(/^\/boss\s+hp\s+(\w+)$/i);
    if (bossMatch) {
      const rar = bossMatch[1].toLowerCase();
      if (rar === "off" || rar === "none") {
        state.bossHpRarity = null;
        pushChat("not hyouzi hpbar", "#aaaaaa");
        closeChatRef.current?.(); return;
      }
      if (!(RARITY_LIST as string[]).includes(rar)) {
        pushChat(`✗ unkonau rarity: "${rar}"`, "#ff6666");
        pushChat(`有効: ${RARITY_LIST.join(", ")}`, "rgba(255,255,255,0.35)");
        return;
      }
      state.bossHpRarity = rar as Rarity;
      pushChat(`boss hp bar: ${rar} +`, RARITY_COLOR[rar as Rarity]);
      closeChatRef.current?.(); return;
    }

    const slotMatch = raw.match(/^\/slot\s+(\d+)$/i);
    if (slotMatch) {
      const n = parseInt(slotMatch[1], 10);
      if (isNaN(n) || n < 1 || n > 10) {
        pushChat("pls slot 1-10", "#ff6666"); return;
      }
      const oldP    = primarySlotsRef.current;
      const removed = oldP.slice(n).filter(Boolean) as SlotItem[];
      setPrimarySlots(Array(n).fill(null).map((_, i) => oldP[i] ?? null));
      setSecondarySlots(Array(n).fill(null).map((_, i) => secondarySlotsRef.current[i] ?? null));
      setInventoryItems(prev => [...prev, ...removed]);
      state.player.petals = resizePetalSlots(state.player.petals, n);
      pushChat(`petal slot → ${n}`, "#ff88ff");
      closeChatRef.current?.(); return;
    }

    const spawnAllMobs = (rar: Rarity) => {
      let spawned = 0;
      for (let i = 0; i < MOB_NAMES.length; i++) {
        const mob = spawnMob(MOB_NAMES[i], rar, state.player.x, state.player.y, true);
        if (mob) {
          state.mobs.push(mob);
          spawned++;
        }
      }
      return spawned;
    };

    if (raw.toLowerCase() === "/spawn all") {
      const spawned = spawnAllMobs("common");
      pushChat(`✓ spawned all mobs [common] ×${spawned}`, RARITY_COLOR.common);
      closeChatRef.current?.(); return;
    }
    
    const botMatch = raw.match(/^\/spawn\s+bot\s+(\d+)(?:\s+(\w+))?\s*$/i);
    if (botMatch) {
      const n = parseInt(botMatch[1], 10);
      if (n < 1 || n > 300) { pushChat("/spawn bot <1〜300> [brain]", "#ff6666"); return; }
      const brain = botMatch[2]?.toLowerCase() ?? "wander";
      const made = spawnBots(state, n, brain);
      pushChat(`✓ spawned bot ×${made} (brain: ${botBrains[brain] ? brain : "wander"})`, "#7cff7c");
      closeChatRef.current?.(); return;
    }
    if (/^\/bots\s+clear\s*$/i.test(raw)) {
      const c = state.bots.length; state.bots.length = 0;
      pushChat(`✓ removed ${c} bots`, "#7cff7c");
      closeChatRef.current?.(); return;
    }
    
    const spawnMatch = raw.match(/^\/spawn\s+(\w+)\s+(.+?)(?:\s+(\d+))?$/i);
    if (spawnMatch) {
      const rar  = spawnMatch[1].toLowerCase() as Rarity;
      const name = spawnMatch[2].trim().toLowerCase();
      const count = spawnMatch[3] ? parseInt(spawnMatch[3], 10) : 1;
      if (!RARITY_LIST.includes(rar)) {
        pushChat(`unkonau rarity: "${rar}"`, "#ff6666");
        pushChat(`有効: ${RARITY_LIST.join(", ")}`, "rgba(255,255,255,0.35)");
        return;
      }
      if (!Number.isInteger(count) || count < 1 || count > 100) {
        pushChat("dont more 100", "#ff6666");
        return;
      }
      if (name === "all") {
        if (spawnMatch[3] !== undefined && count !== 1) {
          pushChat("all mob は個数指定不要です", "#ff6666");
          return;
        }
        const spawned = spawnAllMobs(rar);
        pushChat(`✓ spawned all mobs [${rar}] ×${spawned}`, RARITY_COLOR[rar]);
        closeChatRef.current?.(); return;
      }
      if (!MOB_DEFS[name]) {
        const similar = Object.keys(MOB_DEFS).filter(k => k.includes(name.split(" ")[0])).slice(0, 5);
        pushChat(`✗ unkonau mob: "${name}"`, "#ff6666");
        if (similar.length) pushChat(`kouho: ${similar.join(", ")}`, "rgba(255,255,255,0.35)");
        return;
      }
      let spawned = 0;
      for (let i = 0; i < count; i++) {
        const mob = spawnMob(name, rar, state.player.x, state.player.y, true);
        if (mob) {
          state.mobs.push(mob);
          spawned++;
        }
      }
      if (spawned > 0) {
        pushChat(`✓ spawned: ${name} [${rar}] ×${spawned}`, RARITY_COLOR[rar]);
      }
      closeChatRef.current?.(); return;
    }

    const spawnAllMatch = raw.match(/^\/spawn_(\w+)_all$/i);
    if (spawnAllMatch) {
      const rar = spawnAllMatch[1].toLowerCase() as Rarity;
      if (!RARITY_LIST.includes(rar)) {
        pushChat(`unkonau rarity: "${rar}"`, "#ff6666");
        pushChat(`有効: ${RARITY_LIST.join(", ")}`, "rgba(255,255,255,0.35)");
        return;
      }

      const spawned = spawnAllMobs(rar);
      pushChat(`✓ spawned all mobs [${rar}] ×${spawned}`, RARITY_COLOR[rar]);
      closeChatRef.current?.(); return;
    }

    if (raw.toLowerCase() === "/help") {
      pushChat("─── commands ───", "#ffff88");
      [
        "/spawn <rarity> <mob name> [個数]",
        "/spawn <rarity> all   summon every mob for testing",
        "/spawn all            summon all common mobs at center",
        "/spawn_<rarity>_all   summon every mob for testing",
        "/muteki              undead mode",
        "/ghost               ghost mode",
        "/speed <number>        movement speed",
        "/flower health <number>  change your health",
        "/boss hp <rarity> boss hp bar rarity",
        "/slot <1-10>         petal slot number",
        "[Z] Inventory  [;] debug  [Space] kougeki  [Shift] bougyo",
        "/revive              revive when dead",
      ].forEach(l => pushChat("  " + l, "#dddd88"));
      closeChatRef.current?.(); return;
    }

    pushChat(`✗ unkonow command : "${raw}"  (/help)`, "#ff8888");
    closeChatRef.current?.();
  }, []);



        // ── Render ─────────────────────────────────────────────────────────────────
        return (
        <>
        {!loaded ? (
        <div className="fixed inset-0 overflow-hidden bg-[#1a3d0f] flex flex-col items-center justify-center">
        <div className="absolute inset-0 opacity-40">
        <div className="absolute left-[18%] top-[20%] h-3 w-3 rounded-full bg-lime-300 animate-ping" />
        <div className="absolute right-[22%] top-[32%] h-2 w-2 rounded-full bg-yellow-200 animate-pulse" />
        <div className="absolute bottom-[22%] left-[30%] h-4 w-4 rounded-full bg-green-300 animate-pulse" />
        </div>
        <div className="relative flex w-72 flex-col items-center gap-4 rounded-2xl border border-white/15 bg-black/20 px-8 py-7 shadow-2xl backdrop-blur-sm">
        <div className="text-5xl animate-bounce">🌸</div>
        <div className="text-white text-lg font-bold" style={{ fontFamily: "'Ubuntu', sans-serif" }}>
        アセット読み込み中…
        </div>
        <div className="text-xs tracking-widest text-lime-100/70">FIELD PREPARATION</div>
        <div className="text-3xl font-black tabular-nums text-white">{loadProgress}%</div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/45 ring-1 ring-white/10">
        <div
        className="h-full rounded-full bg-gradient-to-r from-lime-300 via-green-300 to-yellow-200 transition-[width] duration-200"
        style={{ width: `${loadProgress}%` }}
        />
        </div>
        <div className="text-xs text-white/55">モブ・ペタル・地形を準備しています</div>
        </div>
        </div>
        ) : (
        <div className="fixed inset-0 overflow-hidden bg-black select-none">
          <canvas ref={glCanvasRef} className="absolute left-0 top-0" style={{ pointerEvents: "none" }} />
          <canvas ref={canvasRef} className="absolute left-0 top-0" style={{ touchAction: "none", cursor: drag ? "grabbing" : "crosshair" }} />
          <canvas ref={mobGlCanvasRef} className="absolute left-0 top-0" style={{ pointerEvents: "none" }} />
          <canvas ref={topCanvasRef} className="absolute left-0 top-0" style={{ pointerEvents: "none" }} />
    {entryRadius > 0.5 && (
    <div
    className="fixed inset-0 z-[100] pointer-events-none"
    style={{
    background: "#000",
    WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent 0px, transparent ${entryRadius}px, black ${entryRadius + 2}px, black 100%)`,
    maskImage: `radial-gradient(circle at 50% 50%, transparent 0px, transparent ${entryRadius}px, black ${entryRadius + 2}px, black 100%)`,
    }}
    />
    )}

    <HUD
        {...hudCore}
      slotFxRef={slotFxRef}
        primarySlots={primarySlots}
        secondarySlots={secondarySlots}
      onSlotPointerDown={handleSlotPointerDown}
      onSlotShiftClick={handleSlotShiftClick}
      />

      <Chat
        messages={chatMsgs}
        onCommand={handleCommand}
        registerClose={(fn) => { closeChatRef.current = fn; }}
      />
          
          {isDead && !deathClosed && <GameOverScreen onClose={() => setDeathClosed(true)} onContinue={onBack} />}

          {/* ── Bottom-left menu buttons ── */}
          <BottomLeftButtons
          inventoryOpen={inventoryOpen}
          onInventoryToggle={() => setInventoryOpen(v => !v)}
          />

          {/* ── Inventory panel (Z toggle or button click) ── */}
          <InventoryPanel
            open={inventoryOpen}
            items={inventoryItems}
            onItemClick={handleInventoryClick}
            onItemPointerDown={handleInventoryPointerDown}
            dragging={!!drag}
          />

      {/* ── Drag visual layer ── */}
          {drag && (
          <div
          ref={dragGhostRef}
          style={{
          position: "fixed",
          left: 0, top: 0,
          width: DRAG_GHOST_SIZE, height: DRAG_GHOST_SIZE,
          borderRadius: 4,
          ...petalFrameStyle(RARITY_COLOR[drag.item.rarity]), // レアリティ背景+通常枠(光らせない)
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 200,
          boxShadow: "0 6px 14px rgba(0,0,0,0.35)", // 浮かび感だけの薄い影
          willChange: "transform",
          transform: `translate(${dragPointerRef.current.x - DRAG_GHOST_SIZE / 2}px, ${dragPointerRef.current.y - DRAG_GHOST_SIZE / 2}px) scale(${DRAG_CARRY_SCALE})`,
          }}
          >
          <img
          src={petalUiSrc(drag.item.file, drag.item.rarity)}
          onError={(e) => { const el = e.currentTarget; if (el.dataset.fb !== drag.item.file) { el.dataset.fb = drag.item.file; el.src = `/game-assets/petals/${encodeURIComponent(drag.item.file)}`; } }}
          style={{ width: "86%", height: "86%", objectFit: "contain", pointerEvents: "none" }}
          alt={drag.item.file}
          draggable={false}
          />
          </div>
          )}

              {/* ── Debug text (右下、白文字+黒枠線) ── */}
              {debugVisible && (
                <div
                  className="absolute bottom-4 right-4 z-30 pointer-events-none select-none"
                  style={{
                    fontFamily: "'Ubuntu',",
                    fontSize: 12, lineHeight: 1.6, color: "#ffffff",
                    textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
                  }}
                >
              <div>DEBUG [; to close]</div>
              <div>FPS: {debugStats.fps}</div>
              <div>Frame Time: {debugStats.frameTimeMs} ms</div>
              <div>Client Tick Time: {debugStats.tickMs} ms</div>
              <div>Render Time: {debugStats.renderTimeMs} ms</div>
              <div>Mob Count: {debugStats.mobCount} (N: {debugStats.normalMobCount} / L: {debugStats.largeMobCount})</div>
              <div>Collision Pair Checks: {debugStats.collisionChecks} / frame</div>
              <div>CollisionProcessingtime: {debugStats.collisionTimeMs} ms</div>
              <div>Targeting / LOS Time: {debugStats.targetingTimeMs} ms</div>
                  <div style={{ whiteSpace: "pre" }}>{debugStats.sections}</div>
              <div>Attack Mult: ×{stateRef.current?.attackOrbitMult.toFixed(2) ?? "1.00"}</div>
              <div>Ghost: {stateRef.current?.ghost ? "ON" : "OFF"}</div>
              <div>Slots: {stateRef.current?.player.petals.length ?? 0}</div>
                  <div style={{ padding: "4px 10px", color: "rgba(255,255,255,0.4)", fontSize: 10 }}>
                  Visible: {debugStats.visibleMobCount} &nbsp;|&nbsp; Culled: {debugStats.culledMobCount}
                  </div>
            </div>
          )}

      {/* ── Key hints ── */}
      <div
        className="absolute top-2 right-2 text-[10px] pointer-events-none select-none"
        style={{ color: "rgba(255,255,255,0.22)", fontFamily: "'Ubuntu Mono', monospace", textAlign: "right" }}
      >
        [Z] Inventory &nbsp;[;] Debug &nbsp;[F] Hitbox
      </div>

      <button
        onClick={onBack}
        className="absolute top-2 right-[155px] px-3 py-1 rounded-lg bg-black/50 border border-white/20 text-white/60 text-xs hover:bg-black/70 transition-colors pointer-events-auto"
        style={{ fontFamily: "'Ubuntu', sans-serif" }}
      >
        ← Exit
      </button>

      {/* Mobile D-pad — only on touch devices */}
          {isTouchDevice && <TouchControls inputRef={inputRef} />}
          </div>
          )}
          </>
          );
          }