/**
 * React Bits CardSwap — Copyright (c) 2026 David Haz.
 * Source: github.com/DavidHDev/react-bits (f586a29d6b90a9bf8027b76e978a82230160b8c6).
 * Adapted for local image children, SSR, accessibility and live motion preferences.
 * License and permission notice: ./CardSwap.LICENSE.md
 */
'use client';

import {
  Children,
  forwardRef,
  isValidElement,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode
} from 'react';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface CardSwapItem {
  title?: string;
  image?: string;
  icon?: ReactNode;
  alt?: string;
}

export interface CardSwapHandle {
  next: () => void;
  prev: () => void;
}

export interface CardSwapProps {
  ready?: boolean;
  items?: CardSwapItem[];
  width?: number;
  height?: number;
  cardDistance?: number;
  verticalDistance?: number;
  depth?: number;
  skewAmount?: number;
  visibleCards?: number;
  delay?: number;
  autoplay?: boolean;
  pauseOnHover?: boolean;
  draggable?: boolean;
  speed?: number;
  bounce?: number;
  parallax?: number;
  hoverSpread?: number;
  dim?: number;
  cardRadius?: number;
  intro?: boolean;
  theme?: 'dark' | 'light';
  onCardClick?: (index: number) => void;
  onChange?: (index: number) => void;
  onDragActiveChange?: (active: boolean) => void;
  className?: string;
  children?: ReactNode;
  label?: string;
}

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  customClass?: string;
}

type Axis = 'x' | 'y' | 'z' | 'r' | 'p';
type Vec = { x: number; y: number };
type Pose = Record<Axis, number>;

interface Bounds {
  width: number;
  height: number;
  originX: number;
  originY: number;
}

interface BoundsInput {
  width: number;
  height: number;
  cardDistance: number;
  verticalDistance: number;
  depth: number;
  skewAmount: number;
  visible: number;
  hoverSpread: number;
}

interface Settings {
  ready: boolean;
  width: number;
  height: number;
  dx: number;
  dy: number;
  dz: number;
  skew: number;
  visible: number;
  delay: number;
  autoplay: boolean;
  pauseOnHover: boolean;
  draggable: boolean;
  speed: number;
  bounce: number;
  parallax: number;
  hoverSpread: number;
  dim: number;
  bounds: Bounds;
  onCardClick?: (index: number) => void;
  onChange?: (index: number) => void;
  onDragActiveChange?: (active: boolean) => void;
}

interface DeckCard extends Pose {
  el: HTMLDivElement | null;
  shade: HTMLSpanElement | null;
  index: number;
  pos: number;
  from: number;
  hold: number;
  nudge: number;
  phase: 'rest' | 'exit' | 'enter' | 'drag';
  dir: Vec;
  tilt: number;
  top: number;
  under: boolean;
  v: Pose;
}

interface DragState {
  id: number;
  index: number;
  startX: number;
  startY: number;
  active: boolean;
  base: Pose | null;
  samples: { x: number; y: number; t: number }[];
}

interface EngineState {
  ready: boolean;
  order: number[];
  raf: number;
  last: number;
  timer: number;
  queue: number[];
  layers: number;
  scale: number;
  hovered: boolean;
  overCard: boolean;
  inView: boolean;
  drag: DragState | null;
  spread: number;
  spreadV: number;
  px: number;
  py: number;
  pvx: number;
  pvy: number;
  tx: number;
  ty: number;
  dragged: boolean;
  autoplay: boolean;
  delay: number;
}

interface ShiftOptions {
  dir?: Vec;
  tilt?: number;
  velocity?: Vec;
}

interface SwapApi {
  next: () => void;
  prev: () => void;
  refresh: () => void;
}

const THEMES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--swap-tile': 'linear-gradient(180deg, #3a3644 0%, #27242f 100%)',
    '--swap-tile-edge': 'rgba(255, 255, 255, 0.07)',
    '--swap-tile-highlight': 'rgba(255, 255, 255, 0.12)',
    '--swap-shadow': '0 30px 60px -24px rgba(0, 0, 0, 0.8), 0 10px 24px -12px rgba(0, 0, 0, 0.55)',
    '--swap-media-edge': 'rgba(255, 255, 255, 0.06)',
    '--swap-ink': '#f4f4f5',
    '--swap-badge': 'rgba(255, 255, 255, 0.08)',
    '--swap-shade': '#100e15'
  },
  light: {
    '--swap-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f6f8 100%)',
    '--swap-tile-edge': 'rgba(24, 24, 27, 0.08)',
    '--swap-tile-highlight': 'rgba(255, 255, 255, 1)',
    '--swap-shadow': '0 30px 60px -28px rgba(24, 24, 27, 0.35), 0 10px 24px -14px rgba(24, 24, 27, 0.2)',
    '--swap-media-edge': 'rgba(24, 24, 27, 0.06)',
    '--swap-ink': '#27272a',
    '--swap-badge': 'rgba(24, 24, 27, 0.05)',
    '--swap-shade': '#ffffff'
  }
};

const PERSPECTIVE = 900;
const TAU = Math.PI * 2;
const STEP = 1 / 240;
const PAD = 32;
const AXES: Axis[] = ['x', 'y', 'z', 'r', 'p'];
const DOWN: Vec = { x: 0, y: 1 };

const SIZER_STYLE: CSSProperties = { maxWidth: 'var(--swap-stage-w)', aspectRatio: 'var(--swap-ratio)' };
const STAGE_STYLE: CSSProperties = {
  width: '100%',
  height: '100%',
  perspective: '900px',
  transform: 'translate(-50%, -50%)'
};
const SLOT_STYLE: CSSProperties = {
  top: 'var(--swap-oy)',
  left: 'var(--swap-ox)',
  width: 'var(--swap-w)',
  height: 'var(--swap-h)',
  margin: 'calc(var(--swap-h) / -2) 0 0 calc(var(--swap-w) / -2)',
  borderRadius: 'var(--swap-radius)',
  boxShadow: 'var(--swap-shadow)',
  WebkitBackfaceVisibility: 'hidden',
  backfaceVisibility: 'hidden'
};
const SLOT_CLASS =
  'pointer-events-auto absolute isolate touch-pan-y overflow-hidden select-none group-focus-visible/swap:data-front:outline-2 group-focus-visible/swap:data-front:outline-offset-[3px] group-focus-visible/swap:data-front:outline-solid group-focus-visible/swap:data-front:[outline-color:var(--swap-ink)]';
const TILE_RIM = 'inset 0 0 0 1px var(--swap-tile-edge), inset 0 1px 0 var(--swap-tile-highlight)';
const MEDIA_RIM = 'inset 0 0 0 1px var(--swap-media-edge)';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const stackBounds = ({
  width,
  height,
  cardDistance,
  verticalDistance,
  depth,
  skewAmount,
  visible,
  hoverSpread
}: BoundsInput): Bounds => {
  const slope = Math.tan((skewAmount * Math.PI) / 180);
  const spread = 1 + Math.max(0, hoverSpread);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < visible; i++) {
    const scale = PERSPECTIVE / (PERSPECTIVE + i * depth);
    for (const u of [-width / 2, width / 2]) {
      for (const v of [-height / 2, height / 2]) {
        const x = (i * cardDistance * spread + u) * scale;
        const y = (-i * verticalDistance * spread + v + u * slope) * scale;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  return {
    width: Math.ceil(maxX - minX + PAD * 2),
    height: Math.ceil(maxY - minY + PAD * 2),
    originX: PAD - minX,
    originY: PAD - minY
  };
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ customClass, className, children, style, ...rest }, ref) => (
    <div
      ref={ref}
      {...rest}
      className={['relative isolate box-border h-full w-full overflow-hidden rounded-[inherit]', customClass, className]
        .filter(Boolean)
        .join(' ')}
      style={{ background: className ? undefined : 'var(--swap-tile)', color: 'var(--swap-ink)', ...style }}
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit]"
        style={{ boxShadow: TILE_RIM }}
      />
    </div>
  )
);
Card.displayName = 'Card';

const ItemCard = ({ item }: { item: CardSwapItem }) => (
  <Card>
    <div className="box-border flex h-full flex-col gap-1.5 p-1.5">
      {(item.icon || item.title) && (
        <div className="flex h-[30px] min-w-0 flex-none items-center gap-2.5 px-1.5">
          {item.icon && (
            <span
              className="grid h-6 w-6 flex-none place-items-center rounded-full"
              style={{ background: 'var(--swap-badge)' }}
            >
              {item.icon}
            </span>
          )}
          {item.title && (
            <span className="overflow-hidden text-[14px] leading-[1.2] font-medium tracking-[-0.01em] text-ellipsis whitespace-nowrap">
              {item.title}
            </span>
          )}
        </div>
      )}
      {item.image && (
        <div
          className="relative min-h-0 flex-1 overflow-hidden"
          style={{ borderRadius: 'max(0px, calc(var(--swap-radius) - 6px))', background: 'var(--swap-badge)' }}
        >
          <img
            src={item.image}
            alt={item.alt ?? item.title ?? ''}
            draggable={false}
            className="pointer-events-none absolute inset-0 block h-full w-full object-cover select-none [-webkit-user-drag:none]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{ boxShadow: MEDIA_RIM }}
          />
        </div>
      )}
    </div>
  </Card>
);

const CardSwap = forwardRef<CardSwapHandle, CardSwapProps>(
  (
    {
      ready = true,
      items,
      width = 460,
      height = 340,
      cardDistance = 60,
      verticalDistance = 70,
      depth = 90,
      skewAmount = 6,
      visibleCards = 4,
      delay = 4000,
      autoplay = true,
      pauseOnHover = true,
      draggable = true,
      speed = 1,
      bounce = 0.35,
      parallax = 0.5,
      hoverSpread = 0.12,
      dim = 0.5,
      cardRadius = 18,
      intro = true,
      theme = 'dark',
      onCardClick,
      onChange,
      onDragActiveChange,
      className = '',
      children,
      label = 'Card stack'
    },
    ref
  ) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
    const shadeRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const apiRef = useRef<SwapApi | null>(null);
    const settingsRef = useRef<Settings>(null as unknown as Settings);

    const cards = useMemo<ReactElement[]>(() => {
      const custom = Children.toArray(children).filter(isValidElement);
      if (custom.length) return custom;
      return (items?.length ? items : []).map((item, index) => (
        <ItemCard key={`${item.title ?? 'card'}-${index}`} item={item} />
      ));
    }, [children, items]);
    const count = cards.length;
    const cardWidth = Math.max(40, Number(width) || 460);
    const cardHeight = Math.max(40, Number(height) || 340);
    const visible = clamp(Math.round(visibleCards), 1, Math.max(1, count));

    const bounds = useMemo(
      () =>
        stackBounds({
          width: cardWidth,
          height: cardHeight,
          cardDistance,
          verticalDistance,
          depth: Math.max(0, depth),
          skewAmount,
          visible,
          hoverSpread
        }),
      [cardWidth, cardHeight, cardDistance, verticalDistance, depth, skewAmount, visible, hoverSpread]
    );

    settingsRef.current = {
      ready,
      width: cardWidth,
      height: cardHeight,
      dx: cardDistance,
      dy: verticalDistance,
      dz: Math.max(0, depth),
      skew: skewAmount,
      visible,
      delay,
      autoplay,
      pauseOnHover,
      draggable,
      speed: clamp(speed, 0.1, 4),
      bounce: clamp(bounce, 0, 1),
      parallax: clamp(parallax, 0, 1),
      hoverSpread: Math.max(0, hoverSpread),
      dim: clamp(dim, 0, 1),
      bounds,
      onCardClick,
      onChange,
      onDragActiveChange
    };

    useImperativeHandle(
      ref,
      () => ({
        next: () => apiRef.current?.next(),
        prev: () => apiRef.current?.prev()
      }),
      []
    );

    useIsomorphicLayoutEffect(() => {
      const root = rootRef.current;
      const stage = stageRef.current;
      if (!root || !stage || !count) return undefined;
      const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      let reduce = motionQuery?.matches ?? false;
      const now = performance.now();
      const s0 = settingsRef.current;

      const deck = Array.from(
        { length: count },
        (_, index): DeckCard => ({
          el: slotRefs.current[index],
          shade: shadeRefs.current[index],
          index,
          pos: index,
          from: index,
          hold: 0,
          nudge: 0,
          phase: 'rest',
          dir: { x: 0, y: 1 },
          tilt: 0,
          top: 0,
          under: false,
          x: 0,
          y: 0,
          z: 0,
          r: 0,
          p: 0,
          v: { x: 0, y: 0, z: 0, r: 0, p: 0 }
        })
      );
      const state: EngineState = {
        order: deck.map(card => card.index),
        raf: 0,
        last: 0,
        timer: 0,
        queue: [],
        layers: 0,
        scale: 1,
        hovered: false,
        overCard: false,
        inView: typeof IntersectionObserver === 'undefined',
        drag: null,
        spread: 0,
        spreadV: 0,
        px: 0,
        py: 0,
        pvx: 0,
        pvy: 0,
        tx: 0,
        ty: 0,
        dragged: false,
        autoplay: s0.autoplay,
        ready: s0.ready,
        delay: s0.delay
      };
      let dragElevated = false;
      let disposed = false;
      let pressedCardIndex: number | null = null;
      const setDragActive = (active: boolean) => {
        if (dragElevated === active) return;
        dragElevated = active;
        root.toggleAttribute('data-drag-active', active);
        settingsRef.current.onDragActiveChange?.(active);
      };
      const releaseCapture = (id: number) => {
        if (root.hasPointerCapture?.(id)) root.releasePointerCapture(id);
      };

      const slot = (position: number, s: Settings): Pose => {
        const q = Math.min(position, s.visible);
        const spread = 1 + state.spread;
        return { x: q * s.dx * spread, y: -q * s.dy * spread, z: -q * s.dz, r: 0, p: q };
      };

      const clearance = (s: Settings, dir: Vec) => Math.abs(dir.x) * s.width + Math.abs(dir.y) * s.height + 12;

      const targetOf = (card: DeckCard, s: Settings, time: number): Pose => {
        if (card.phase === 'exit') {
          const base = slot(0, s);
          const reach = clearance(s, card.dir) * 1.3;
          return { x: base.x + card.dir.x * reach, y: base.y + card.dir.y * reach, z: base.z, r: card.tilt, p: 0 };
        }
        if (card.phase === 'enter') {
          const base = slot(0, s);
          return { x: base.x, y: base.y + clearance(s, DOWN) * 1.3, z: base.z, r: 0, p: card.p };
        }
        const position = (time < card.hold ? card.from : card.pos) + card.nudge;
        return slot(Math.max(0, position), s);
      };

      const layerOf = (card: DeckCard) => {
        if (card.top) return 1000 + card.top;
        if (card.under) return 1;
        return 10 + (count - card.pos) * 2;
      };

      const write = (card: DeckCard, s: Settings) => {
        const { el, shade } = card;
        if (!el) return;
        el.style.transform = `translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, ${card.z.toFixed(2)}px) rotate(${card.r.toFixed(3)}deg) skewY(${s.skew}deg)`;
        el.style.zIndex = String(layerOf(card));
        const fade = clamp(s.visible - card.p, 0, 1);
        el.style.opacity = fade < 1 ? fade.toFixed(3) : '';
        el.style.visibility = fade <= 0.001 ? 'hidden' : '';
        if (shade) {
          const depthT = clamp(card.p / Math.max(1, s.visible - 1), 0, 1);
          shade.style.opacity = (s.dim * 0.62 * depthT).toFixed(3);
        }
        el.style.cursor = card.phase === 'drag' ? 'grabbing' : card.pos > 0 ? 'pointer' : s.draggable ? 'grab' : '';
        if (card.pos === 0) el.setAttribute('data-front', '');
        else el.removeAttribute('data-front');
      };

      const writeStage = (s: Settings) => {
        const ox = s.bounds.originX + state.px;
        const oy = s.bounds.originY + state.py;
        stage.style.perspectiveOrigin = `${ox.toFixed(2)}px ${oy.toFixed(2)}px`;
      };

      const integrate = (card: DeckCard, target: Pose, omega: number, zeta: number, dt: number) => {
        const k = omega * omega;
        const d = 2 * zeta * omega;
        const steps = Math.max(1, Math.ceil(dt / STEP));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          for (const axis of AXES) {
            const velocity = card.v[axis] + (k * (target[axis] - card[axis]) - d * card.v[axis]) * h;
            card.v[axis] = velocity;
            card[axis] += velocity * h;
          }
        }
      };

      const scalar = (
        value: number,
        velocity: number,
        target: number,
        omega: number,
        zeta: number,
        dt: number
      ): [number, number] => {
        const k = omega * omega;
        const d = 2 * zeta * omega;
        const steps = Math.max(1, Math.ceil(dt / STEP));
        const h = dt / steps;
        let x = value;
        let v = velocity;
        for (let i = 0; i < steps; i++) {
          v += (k * (target - x) - d * v) * h;
          x += v * h;
        }
        return [x, v];
      };

      const frame = (time: number) => {
        if (disposed) return;
        state.raf = 0;
        const s = settingsRef.current;
        const dt = state.last ? Math.min(0.05, (time - state.last) / 1000) : 1 / 60;
        state.last = time;
        const speed = s.speed;
        const restOmega = TAU * 1.7 * speed;
        const restZeta = reduce ? 1 : 1 - 0.72 * s.bounce;
        const exitOmega = TAU * 1.9 * speed;
        let deckBusy = false;

        const spreadTarget = state.hovered && !reduce ? s.hoverSpread : 0;
        const parallaxTargetX = reduce ? 0 : state.tx;
        const parallaxTargetY = reduce ? 0 : state.ty;
        [state.spread, state.spreadV] = scalar(state.spread, state.spreadV, spreadTarget, TAU * 1.4, 0.9, dt);
        [state.px, state.pvx] = scalar(state.px, state.pvx, parallaxTargetX, TAU * 1.1, 1, dt);
        [state.py, state.pvy] = scalar(state.py, state.pvy, parallaxTargetY, TAU * 1.1, 1, dt);
        const decorativeBusy =
          Math.abs(state.spread - spreadTarget) > 0.0005 ||
          Math.abs(state.spreadV) > 0.0005 ||
          Math.abs(state.px - parallaxTargetX) > 0.05 ||
          Math.abs(state.py - parallaxTargetY) > 0.05 ||
          Math.abs(state.pvx) + Math.abs(state.pvy) > 0.05;
        writeStage(s);

        for (const card of deck) {
          if (card.phase === 'drag') {
            deckBusy = true;
            write(card, s);
            continue;
          }
          const target = targetOf(card, s, time);
          const moving = card.phase === 'exit' || card.phase === 'enter';
          integrate(card, target, moving ? exitOmega : restOmega, moving ? 1 : restZeta, dt);
          if (card.phase === 'exit') {
            const base = slot(0, s);
            const travelled = (card.x - base.x) * card.dir.x + (card.y - base.y) * card.dir.y;
            if (travelled >= clearance(s, card.dir)) {
              card.phase = 'rest';
              card.top = 0;
              card.hold = 0;
            }
          } else if (card.phase === 'enter') {
            const base = slot(0, s);
            if (card.y - base.y >= clearance(s, DOWN)) {
              card.phase = 'rest';
              card.under = false;
              card.hold = 0;
            }
          }
          if (card.hold > time || card.phase !== 'rest') deckBusy = true;
          for (const axis of AXES) {
            const limit = axis === 'p' ? 0.001 : 0.02;
            if (Math.abs(target[axis] - card[axis]) > limit || Math.abs(card.v[axis]) > limit) deckBusy = true;
          }
          write(card, s);
        }

        // Pointer parallax may keep animating after the deck has settled.
        // It must not retain drag elevation or block the next interaction.
        if (!state.drag && !deckBusy && dragElevated) {
          setDragActive(false);
          schedule();
        }

        if (deckBusy || decorativeBusy) {
          state.raf = requestAnimationFrame(frame);
        } else {
          state.last = 0;
          for (const card of deck) {
            if (card.top && card.phase === 'rest') card.top = 0;
          }
        }
      };

      const wake = () => {
        if (disposed) return;
        if (!state.raf) state.raf = requestAnimationFrame(frame);
      };

      const paused = () => {
        const s = settingsRef.current;
        return (
          !s.ready ||
          reduce ||
          root.contains(document.activeElement) ||
          !s.autoplay ||
          count < 2 ||
          (s.pauseOnHover && state.hovered) ||
          state.drag ||
          dragElevated ||
          !state.inView ||
          document.visibilityState === 'hidden'
        );
      };

      const schedule = () => {
        clearTimeout(state.timer);
        state.timer = 0;
        if (disposed) return;
        if (paused()) return;
        state.timer = window.setTimeout(
          () => {
            state.timer = 0;
            shift(1);
          },
          Math.max(400, settingsRef.current.delay)
        );
      };

      const settleOrder = (time: number, stagger: number) => {
        state.order.forEach((index, position) => {
          const card = deck[index];
          if (card.pos === position) return;
          card.from = card.pos;
          card.pos = position;
          card.hold = time + Math.max(0, position) * stagger;
        });
      };

      const shift = (direction: number, options: ShiftOptions = {}) => {
        if (count < 2 || state.drag || !settingsRef.current.ready) return;
        const s = settingsRef.current;
        const time = performance.now();
        const stagger = 0.05 / s.speed;
        if (direction > 0) {
          const front = deck[state.order[0]];
          state.order = [...state.order.slice(1), front.index];
          settleOrder(time, stagger * 1000);
          front.phase = 'exit';
          front.dir = options.dir ?? DOWN;
          front.tilt = options.tilt ?? 0;
          front.top = ++state.layers;
          front.under = false;
          front.nudge = 0;
          front.hold = 0;
          if (options.velocity) {
            front.v.x = options.velocity.x;
            front.v.y = options.velocity.y;
          }
        } else {
          const back = deck[state.order[count - 1]];
          state.order = [back.index, ...state.order.slice(0, count - 1)];
          settleOrder(time, stagger * 1000);
          back.phase = 'enter';
          back.top = 0;
          back.under = true;
          back.nudge = 0;
          back.hold = 0;
        }
        deck.forEach(card => {
          if (card.phase === 'rest') card.nudge = 0;
        });
        if (reduce) {
          deck.forEach(card => {
            card.phase = 'rest';
            card.top = 0;
            card.under = false;
            card.hold = 0;
            card.v = { x: 0, y: 0, z: 0, r: 0, p: 0 };
            Object.assign(card, slot(card.pos, s));
            write(card, s);
          });
          s.onChange?.(state.order[0]);
          schedule();
          return;
        }
        s.onChange?.(state.order[0]);
        wake();
        schedule();
      };

      const goTo = (position: number) => {
        state.queue.forEach(clearTimeout);
        state.queue = [];
        const gap = 110 / settingsRef.current.speed;
        for (let i = 0; i < position; i++) {
          state.queue.push(window.setTimeout(() => shift(1), i * gap));
        }
      };

      const fit = () => {
        const s = settingsRef.current;
        const w = root.clientWidth;
        const h = root.clientHeight;
        const scale = Math.min(1, w / s.bounds.width, h > 0 ? h / s.bounds.height : 1);
        if (Math.abs(state.scale - scale) > 0.0001 && (state.drag || dragElevated)) resetInteraction();
        stage.style.width = s.bounds.width + 'px';
        stage.style.height = s.bounds.height + 'px';
        deck.forEach(card => {
          if (card.el) Object.assign(card.el.style, SLOT_STYLE);
        });
        state.scale = scale > 0 ? scale : 1;
        stage.style.transform = `translate(-50%, -50%) scale(${state.scale.toFixed(4)})`;
      };

      const local = (event: PointerEvent) => {
        const box = root.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top, w: box.width, h: box.height };
      };

      const onMove = (event: PointerEvent) => {
        const s = settingsRef.current;
        if (!reduce && event.pointerType !== 'touch') {
          const point = local(event);
          const nx = clamp((point.x / Math.max(1, point.w)) * 2 - 1, -1, 1);
          const ny = clamp((point.y / Math.max(1, point.h)) * 2 - 1, -1, 1);
          state.tx = nx * s.parallax * 0.35 * s.bounds.width;
          state.ty = ny * s.parallax * 0.35 * s.bounds.height;
          state.hovered = true;
          const overCard = Boolean((event.target as Element | null)?.closest?.('[data-swap-index]'));
          if (overCard !== state.overCard) {
            state.overCard = overCard;
            schedule();
          }
          wake();
        }
        const drag = state.drag;
        if (!drag || drag.id !== event.pointerId) return;
        const dx = (event.clientX - drag.startX) / state.scale;
        const dy = (event.clientY - drag.startY) / state.scale;
        if (!drag.active) {
          if (Math.hypot(dx, dy) < 5) return;
          drag.active = true;
          state.dragged = true;
          pressedCardIndex = null;
          setDragActive(true);
          const card = deck[drag.index];
          // Take ownership from the current spring pose, including a return
          // interrupted by a new grab. A rear card is promoted only after the
          // drag threshold so an ordinary rear-card click keeps goTo behavior.
          drag.base = { x: card.x, y: card.y, z: card.z, r: card.r, p: card.p };
          const previousFront = state.order[0];
          state.order = [drag.index, ...state.order.filter(index => index !== drag.index)];
          state.order.forEach((index, position) => {
            const item = deck[index];
            item.pos = item.from = position;
            item.phase = 'rest';
            item.hold = item.nudge = item.top = 0;
            item.under = false;
            item.v = { x: 0, y: 0, z: 0, r: 0, p: 0 };
          });
          card.phase = 'drag';
          card.top = ++state.layers;
          if (previousFront !== drag.index) s.onChange?.(drag.index);
          root.style.cursor = 'grabbing';
        }
        const card = deck[drag.index];
        const base = drag.base!;
        card.x = base.x + dx;
        card.y = base.y + dy;
        card.z = base.z;
        card.r = base.r + clamp(dx * 0.035, -9, 9);
        card.p = base.p;
        const time = performance.now();
        drag.samples.push({ x: card.x, y: card.y, t: time });
        while (drag.samples.length > 2 && time - drag.samples[0].t > 90) drag.samples.shift();
        const progress = clamp(Math.hypot(dx, dy) / (Math.min(s.width, s.height) * 0.3), 0, 1);
        const next = deck[state.order[1]];
        if (next && next.phase === 'rest') next.nudge = -0.22 * progress;
        wake();
      };

      const onLeave = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        if (state.drag?.active) return;
        state.hovered = false;
        state.overCard = false;
        state.tx = 0;
        state.ty = 0;
        schedule();
        wake();
      };

      const onDown = (event: PointerEvent) => {
        if (!settingsRef.current.ready) return;
        const s = settingsRef.current;
        if (state.drag) return;
        pressedCardIndex = null;
        state.dragged = false;
        if (reduce || !s.draggable || event.button > 0 || count < 2) return;
        const target = (event.target as Element | null)?.closest?.('[data-swap-index]');
        if (!target || !root.contains(target)) return;
        const index = Number(target.getAttribute('data-swap-index'));
        if (!Number.isInteger(index) || !deck[index]) return;
        pressedCardIndex = index;
        state.drag = {
          id: event.pointerId,
          index,
          startX: event.clientX,
          startY: event.clientY,
          active: false,
          base: null,
          samples: []
        };
        state.queue.forEach(clearTimeout);
        state.queue = [];
        root.setPointerCapture?.(event.pointerId);
        schedule();
      };

      const onUp = (event: PointerEvent) => {
        const drag = state.drag;
        if (!drag || drag.id !== event.pointerId) return;
        if (event.type !== 'pointerup') pressedCardIndex = null;
        state.drag = null;
        root.style.cursor = '';
        releaseCapture(event.pointerId);
        if (!drag.active) {
          schedule();
          return;
        }
        const s = settingsRef.current;
        const card = deck[drag.index];
        const base = drag.base!;
        const first = drag.samples[0];
        const lastSample = drag.samples[drag.samples.length - 1];
        const span = first && lastSample ? Math.max(0.016, (lastSample.t - first.t) / 1000) : 1;
        const velocity =
          first && lastSample && lastSample !== first
            ? { x: (lastSample.x - first.x) / span, y: (lastSample.y - first.y) / span }
            : { x: 0, y: 0 };
        const offset = { x: card.x - base.x, y: card.y - base.y };
        const distance = Math.hypot(offset.x, offset.y);
        const fling = Math.hypot(velocity.x, velocity.y);
        const next = deck[state.order[1]];
        if (next) next.nudge = 0;
        if (event.type === 'pointerup' && (distance > Math.min(s.width, s.height) * 0.3 || fling > 700)) {
          const aim = { x: offset.x + velocity.x * 0.12, y: offset.y + velocity.y * 0.12 };
          const length = Math.hypot(aim.x, aim.y) || 1;
          card.phase = 'rest';
          shift(1, {
            dir: { x: aim.x / length, y: aim.y / length },
            tilt: card.r,
            velocity
          });
        } else {
          card.phase = 'rest';
          card.v.x = event.type === 'pointerup' ? velocity.x : 0;
          card.v.y = event.type === 'pointerup' ? velocity.y : 0;
          wake();
          schedule();
        }
      };

      const onClick = (event: MouseEvent) => {
        if (!settingsRef.current.ready) return;
        const pressedIndex = pressedCardIndex;
        pressedCardIndex = null;
        if (state.dragged) {
          state.dragged = false;
          return;
        }
        if (dragElevated) return;
        const target = (event.target as Element | null)?.closest?.('[data-swap-index]');
        // Pointer capture can retarget an ordinary click to the stack root.
        const index = target && root.contains(target) ? Number(target.getAttribute('data-swap-index')) : pressedIndex;
        if (index === null) return;
        settingsRef.current.onCardClick?.(index);
        const position = state.order.indexOf(index);
        if (position > 0) goTo(position);
        else shift(1);
      };

      const onVisibility = () => {
        if (document.hidden) resetInteraction();
        schedule();
      };
      const onFocus = () => schedule();
      const onBlur = () => queueMicrotask(schedule);
      const onEnter = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        state.hovered = true;
        schedule();
      };
      const resetInteraction = () => {
        cancelAnimationFrame(state.raf);
        state.raf = 0;
        state.last = 0;
        state.queue.forEach(clearTimeout);
        state.queue = [];
        const pointerId = state.drag?.id;
        state.drag = null;
        pressedCardIndex = null;
        root.style.cursor = '';
        state.hovered = state.overCard = false;
        if (pointerId !== undefined) releaseCapture(pointerId);
        setDragActive(false);
        state.spread = state.spreadV = 0;
        state.px = state.py = state.pvx = state.pvy = state.tx = state.ty = 0;
        const s = settingsRef.current;
        deck.forEach(card => {
          card.phase = 'rest';
          card.top = 0;
          card.under = false;
          card.hold = 0;
          card.nudge = 0;
          card.v = { x: 0, y: 0, z: 0, r: 0, p: 0 };
          Object.assign(card, slot(card.pos, s));
          write(card, s);
        });
        writeStage(s);
      };
      const onMotionChange = () => {
        reduce = motionQuery?.matches ?? false;
        resetInteraction();
        schedule();
      };
      const onWindowBlur = () => {
        resetInteraction();
        schedule();
      };
      const onResize = () => {
        resetInteraction();
        fit();
        schedule();
      };

      apiRef.current = {
        next: () => { if (!dragElevated) shift(1); },
        prev: () => { if (!dragElevated) shift(-1); },
        refresh: () => {
          const s = settingsRef.current;
          deck.forEach(card => {
            const el = slotRefs.current[card.index];
            const shade = shadeRefs.current[card.index];
            if (el === card.el && shade === card.shade) return;
            card.el = el;
            card.shade = shade;
            write(card, s);
          });
          if (s.ready !== state.ready || s.autoplay !== state.autoplay || s.delay !== state.delay) {
            state.ready = s.ready;
            state.autoplay = s.autoplay;
            state.delay = s.delay;
            schedule();
          }
          fit();
          wake();
        }
      };

      if (intro && !reduce) {
        deck.forEach(card => {
          card.from = 0;
          card.hold = now + (card.pos * 70) / s0.speed;
        });
        stage.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
      } else {
        deck.forEach(card => {
          Object.assign(card, slot(card.pos, s0));
        });
      }
      fit();
      writeStage(s0);
      deck.forEach(card => write(card, s0));
      wake();

      const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
      resizeObserver?.observe(root);
      window.addEventListener('resize', onResize);
      window.addEventListener('blur', onWindowBlur);
      const intersectionObserver = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(entries => {
        state.inView = entries[entries.length - 1]?.isIntersecting ?? true;
        schedule();
      }) : null;
      intersectionObserver?.observe(root);
      root.addEventListener('pointerenter', onEnter);
      root.addEventListener('focusin', onFocus);
      root.addEventListener('focusout', onBlur);
      motionQuery?.addEventListener('change', onMotionChange);
      root.addEventListener('pointermove', onMove);
      root.addEventListener('pointerleave', onLeave);
      root.addEventListener('pointerdown', onDown);
      root.addEventListener('pointerup', onUp);
      root.addEventListener('pointercancel', onUp);
      root.addEventListener('lostpointercapture', onUp);
      root.addEventListener('click', onClick);
      document.addEventListener('visibilitychange', onVisibility);
      schedule();

      return () => {
        disposed = true;
        resetInteraction();
        cancelAnimationFrame(state.raf);
        clearTimeout(state.timer);
        state.queue.forEach(clearTimeout);
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
        window.removeEventListener('resize', onResize);
        window.removeEventListener('blur', onWindowBlur);
        root.removeEventListener('pointerenter', onEnter);
        root.removeEventListener('focusin', onFocus);
        root.removeEventListener('focusout', onBlur);
        motionQuery?.removeEventListener('change', onMotionChange);
        root.removeEventListener('pointermove', onMove);
        root.removeEventListener('pointerleave', onLeave);
        root.removeEventListener('pointerdown', onDown);
        root.removeEventListener('pointerup', onUp);
        root.removeEventListener('pointercancel', onUp);
        root.removeEventListener('lostpointercapture', onUp);
        root.removeEventListener('click', onClick);
        document.removeEventListener('visibilitychange', onVisibility);
        apiRef.current = null;
      };
    }, [count]);

    useIsomorphicLayoutEffect(() => {
      apiRef.current?.refresh();
    });

    const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (!ready) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        apiRef.current?.next();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        apiRef.current?.prev();
      }
    };

    const rootStyle = {
      ...(THEMES[theme] ?? THEMES.dark),
      '--swap-w': `${cardWidth}px`,
      '--swap-h': `${cardHeight}px`,
      '--swap-ox': `${bounds.originX}px`,
      '--swap-oy': `${bounds.originY}px`,
      '--swap-stage-w': `${bounds.width}px`,
      '--swap-stage-h': `${bounds.height}px`,
      '--swap-ratio': `${bounds.width} / ${bounds.height}`,
      '--swap-radius': `${Math.max(0, cardRadius)}px`
    } as CSSProperties;

    return (
      <div
        ref={rootRef}
        className={`group/swap relative h-full w-full outline-none [-webkit-tap-highlight-color:transparent] ${className}`.trim()}
        style={rootStyle}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        data-images-ready={ready ? 'true' : 'false'}
        onKeyDown={onKeyDown}
      >
        <div className="pointer-events-none max-h-full overflow-hidden" aria-hidden="true">
          <span className="block w-full" style={SIZER_STYLE} />
        </div>
        <div ref={stageRef} className="pointer-events-none absolute top-1/2 left-1/2" style={STAGE_STYLE}>
          {cards.map((card, index) => (
            <div
              key={index}
              ref={node => {
                slotRefs.current[index] = node;
              }}
              className={SLOT_CLASS}
              style={{
                ...SLOT_STYLE,
                top: (bounds.originY / bounds.height) * 100 + '%',
                left: (bounds.originX / bounds.width) * 100 + '%',
                width: (cardWidth / bounds.width) * 100 + '%',
                height: (cardHeight / bounds.height) * 100 + '%',
                margin: 0,
                zIndex: 10 + count - index,
                transform: `translate(${-50 + (index * cardDistance / cardWidth) * 100}%, ${-50 - (index * verticalDistance / cardHeight) * 100}%) scale(${PERSPECTIVE / (PERSPECTIVE + index * depth)}) skewY(${skewAmount}deg)`
              }}
              data-front={index === 0 ? '' : undefined}
              data-swap-index={index}
            >
              {card}
              <span
                ref={node => {
                  shadeRefs.current[index] = node;
                }}
                className="pointer-events-none absolute inset-0 z-[3] rounded-[inherit] opacity-0"
                style={{ background: 'var(--swap-shade)' }}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }
);
CardSwap.displayName = 'CardSwap';

export default CardSwap;

