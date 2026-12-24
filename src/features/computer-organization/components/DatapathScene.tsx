import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { useT } from '@/hooks/useT';
import type { DatapathStep } from '../engine/datapath';
import {
  COMPONENTS,
  DATAPATH_HEIGHT,
  DATAPATH_WIDTH,
  WIRES,
  type ComponentNode,
} from '../utils/datapathGeometry';
import {
  CO_COMPONENT_HIT_CLASS,
  CO_DATAPATH_FADE_CLASS,
  CO_DATAPATH_HINT_CLASS,
  CO_DATAPATH_SCROLL_CLASS,
  CO_LABEL_ACTIVE_CLASS,
  CO_LABEL_IDLE_CLASS,
  CO_NODE_ACTIVE_CLASS,
  CO_NODE_IDLE_CLASS,
  CO_NODE_SELECTED_CLASS,
  CO_NODE_SELECTED_HALO_CLASS,
  CO_VALUE_CHIP_CLASS,
  CO_WIRE_ACTIVE_CLASS,
  CO_WIRE_IDLE_CLASS,
} from '../computerOrganizationStyles';

/** Which step value rides each wire (wires without an entry carry no label). */
const WIRE_VALUE: Record<string, string> = {
  pcToImem: 'pc',
  adderToPcMux: 'pcPlus4',
  imemToControl: 'opcode',
  imemToRs: 'rs',
  imemToRt: 'rt',
  imemToRd: 'rd',
  imemToImm: 'immediate',
  imemToTarget: 'target',
  targetToShift: 'jumpAddress',
  regsToAlu: 'operandA',
  rtToAluSrc: 'operandB',
  signExtendToAluSrc: 'immediate',
  aluSrcToAlu: 'operandB',
  aluOut: 'aluResult',
  aluToDmem: 'address',
  aluToMemToReg: 'aluResult',
  dmemToMemToReg: 'readData',
  memToRegToRegs: 'writeData',
  zeroToAnd: 'zero',
  branchToAnd: 'taken',
  aluControlToAlu: 'aluControl',
};

/** Text sizes are set in SVG units, and one unit is one CSS pixel. */
const LABEL_SIZE = 13;
const PIN_SIZE = 11;
const CHIP_SIZE = 11;
const LINE_GAP = 15;

interface NodeShapeProps {
  node: ComponentNode;
  className: string;
  strokeWidth: number;
}

function NodeShape({ node, className, strokeWidth }: NodeShapeProps) {
  const { x, y, w, h } = node;

  if (node.shape === 'mux') {
    return <rect x={x} y={y} width={w} height={h} rx={w / 2} className={className} strokeWidth={strokeWidth} />;
  }
  if (node.shape === 'alu') {
    const points = `${x},${y} ${x + w},${y + h * 0.28} ${x + w},${y + h * 0.72} ${x},${y + h} ${x},${y + h * 0.66} ${x + 16},${y + h / 2} ${x},${y + h * 0.34}`;
    return <polygon points={points} className={className} strokeWidth={strokeWidth} />;
  }
  if (node.shape === 'adder') {
    const points = `${x},${y} ${x + w},${y} ${x + w - 14},${y + h / 2} ${x + w},${y + h} ${x},${y + h} ${x + 14},${y + h / 2}`;
    return <polygon points={points} className={className} strokeWidth={strokeWidth} />;
  }
  if (node.shape === 'control') {
    return (
      <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} className={className} strokeWidth={strokeWidth} />
    );
  }
  return <rect x={x} y={y} width={w} height={h} rx={6} className={className} strokeWidth={strokeWidth} />;
}

/**
 * Whether the drawing is wider than its frame, and whether it is scrolled away
 * from either edge, so the frame can show a cue instead of hiding the rest.
 */
function useOverflowFrame(): [RefObject<HTMLDivElement | null>, { overflows: boolean; atStart: boolean; atEnd: boolean }] {
  const ref = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState({ overflows: false, atStart: true, atEnd: true });

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const measure = () => {
      const max = node.scrollWidth - node.clientWidth;
      setState({
        overflows: max > 2,
        atStart: node.scrollLeft <= 2,
        atEnd: node.scrollLeft >= max - 2,
      });
    };
    measure();
    node.addEventListener('scroll', measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      node.removeEventListener('scroll', measure);
      observer.disconnect();
    };
  }, []);

  return [ref, state];
}

interface SceneProps {
  step: DatapathStep;
  speed: number;
  ariaLabel: string;
  /** Id of the block the reader clicked, or null. */
  selected: string | null;
  /** Called with the clicked block id; the page toggles the selection. */
  onSelect: (id: string) => void;
}

export default function DatapathScene({ step, ariaLabel, selected, onSelect }: SceneProps) {
  const t = useT('computerOrganization');
  const markerId = useId();
  const [hovered, setHovered] = useState<string | null>(null);
  const [frameRef, frame] = useOverflowFrame();
  const activeComponents = new Set(step.activeComponents);
  const activeWires = new Set(step.activeWires);

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className={CO_DATAPATH_SCROLL_CLASS} ref={frameRef} tabIndex={0}>
        {/* The drawing keeps its own width: labels are never scaled down to fit. */}
        <svg
          viewBox={`0 0 ${DATAPATH_WIDTH} ${DATAPATH_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label={ariaLabel}
          className="block h-auto w-full min-w-[1240px] [direction:ltr]"
        >
          <defs>
            <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 0 L 8 4 L 0 8 Z" className="fill-accent" />
            </marker>
          </defs>

          {WIRES.map((wire) => {
            const active = activeWires.has(wire.id);
            const valueKey = WIRE_VALUE[wire.id];
            const value = valueKey ? step.values[valueKey] : undefined;
            const chipWidth = value ? Math.max(20, value.length * CHIP_SIZE * 0.62 + 10) : 0;
            return (
              <g key={wire.id}>
                <path
                  d={wire.d}
                  fill="none"
                  strokeWidth={active ? 2.4 : 1.4}
                  className={active ? CO_WIRE_ACTIVE_CLASS : CO_WIRE_IDLE_CLASS}
                  markerEnd={active ? `url(#${markerId})` : undefined}
                />
                {active && value !== undefined && (
                  <g>
                    <rect
                      x={wire.labelX - chipWidth / 2}
                      y={wire.labelY - 12}
                      width={chipWidth}
                      height={18}
                      rx={4}
                      strokeWidth={0.9}
                      className={CO_VALUE_CHIP_CLASS}
                    />
                    <text
                      x={wire.labelX}
                      y={wire.labelY + 1}
                      textAnchor="middle"
                      className={`font-mono font-semibold ${CO_LABEL_ACTIVE_CLASS}`}
                      fontSize={CHIP_SIZE}
                    >
                      {value}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {COMPONENTS.map((node) => {
            const active = activeComponents.has(node.id);
            const isSelected = selected === node.id;
            const isHovered = hovered === node.id;
            const lit = active || isSelected || isHovered;
            const cx = node.x + node.w / 2;
            const labelY = node.labelBelow ? node.y + node.h + LINE_GAP + 4 : node.y + node.h / 2 + 4;
            const firstLine =
              node.y + node.h / 2 + 4 - ((node.lines.length - 1) * LINE_GAP) / 2;
            const labelClass = lit ? CO_LABEL_ACTIVE_CLASS : CO_LABEL_IDLE_CLASS;
            const shapeClass = isSelected
              ? CO_NODE_SELECTED_CLASS
              : active
                ? CO_NODE_ACTIVE_CLASS
                : CO_NODE_IDLE_CLASS;
            const strokeWidth = isSelected ? 2.8 : active ? 2.4 : 1.6;
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={t(`components.${node.id}.title`)}
                className={CO_COMPONENT_HIT_CLASS}
                onClick={() => onSelect(node.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect(node.id);
                  }
                }}
                onMouseEnter={() => setHovered(node.id)}
                onMouseLeave={() => setHovered((value) => (value === node.id ? null : value))}
              >
                {isSelected && (
                  <g strokeOpacity={0.25}>
                    <NodeShape node={node} className={CO_NODE_SELECTED_HALO_CLASS} strokeWidth={10} />
                  </g>
                )}
                <NodeShape node={node} className={shapeClass} strokeWidth={strokeWidth} />
                {node.lines.map((line, index) => (
                  <text
                    key={line}
                    x={cx}
                    y={node.labelBelow ? labelY + index * LINE_GAP : firstLine + index * LINE_GAP}
                    textAnchor="middle"
                    fontSize={LABEL_SIZE}
                    className={labelClass}
                  >
                    {line}
                  </text>
                ))}
                {node.pins?.map((pin) => (
                  <text
                    key={`${pin.text}-${pin.y}`}
                    x={pin.x}
                    y={pin.y}
                    textAnchor={pin.anchor ?? 'start'}
                    fontSize={PIN_SIZE}
                    className={labelClass}
                  >
                    {pin.text}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>

        {frame.overflows && !frame.atStart && (
          <div className={`${CO_DATAPATH_FADE_CLASS} start-0 bg-gradient-to-r`} aria-hidden="true" />
        )}
        {frame.overflows && !frame.atEnd && (
          <div className={`${CO_DATAPATH_FADE_CLASS} end-0 bg-gradient-to-l`} aria-hidden="true" />
        )}
      </div>

      {frame.overflows && (
        <p className={CO_DATAPATH_HINT_CLASS}>
          <span aria-hidden="true">←</span>
          {t('datapath.scrollHint')}
          <span aria-hidden="true">→</span>
        </p>
      )}
    </div>
  );
}
