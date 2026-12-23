import { useId } from 'react';
import { useT } from '@/hooks/useT';
import { CLOCK_EDGES, LOGIC_ELEMENTS, type ClockStep } from '../engine/logic';
import {
  CO_BADGE_COMBO_CLASS,
  CO_BADGE_STATE_CLASS,
  CO_ELEMENT_CARD_CLASS,
  CO_ELEMENT_GRID_CLASS,
  CO_ELEMENT_HEAD_CLASS,
  CO_ELEMENT_NAME_CLASS,
  CO_ELEMENT_TEXT_CLASS,
  CO_LABEL_ACTIVE_CLASS,
  CO_LABEL_IDLE_CLASS,
  CO_NODE_ACTIVE_CLASS,
  CO_PANEL_TEXT_CLASS,
  CO_SECTION_CLASS,
  CO_VALUE_CHIP_CLASS,
  CO_WIRE_ACTIVE_CLASS,
  CO_WIRE_IDLE_CLASS,
} from '../computerOrganizationStyles';

const VIEW_W = 760;
const VIEW_H = 320;
const CYCLE_START = 70;
const CYCLE_W = 160;

interface LogicViewProps {
  step: ClockStep;
  edges?: number;
  ariaLabel: string;
}

/** Figure 4.4: register → +4 combinational block → register, written on clock edges. */
export default function LogicView({ step, edges = CLOCK_EDGES, ariaLabel }: LogicViewProps) {
  const t = useT('computerOrganization');
  const markerId = useId();
  const cycleCount = Math.max(edges, step.cycle);
  const cycles = Array.from({ length: cycleCount }, (_, index) => index + 1);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="min-w-0 overflow-x-auto">
        {/* Plain viewBox SVG: the clock loop and the two elements share one canvas. */}
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={ariaLabel}
          className="mx-auto block h-auto w-full min-w-[620px] max-w-[980px] [direction:ltr]"
        >
          <defs>
            <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 0 L 8 4 L 0 8 Z" className="fill-accent" />
            </marker>
          </defs>

          {/* State element (register). */}
          <rect x={70} y={75} width={150} height={92} rx={8} className={CO_NODE_ACTIVE_CLASS} strokeWidth={2} />
          <text x={145} y={99} textAnchor="middle" className={`text-[11px] ${CO_LABEL_ACTIVE_CLASS}`}>
            State element
          </text>
          <text x={145} y={115} textAnchor="middle" className={`text-[11px] ${CO_LABEL_ACTIVE_CLASS}`}>
            Register
          </text>
          <text
            x={145}
            y={143}
            textAnchor="middle"
            className={`font-mono text-[13px] font-semibold ${CO_LABEL_ACTIVE_CLASS}`}
          >
            Q = {step.q}
          </text>
          <text x={78} y={92} className={`text-[10px] ${CO_LABEL_IDLE_CLASS}`}>
            D
          </text>
          <text x={212} y={92} textAnchor="end" className={`text-[10px] ${CO_LABEL_IDLE_CLASS}`}>
            Q
          </text>

          {/* Combinational block: +4. */}
          <rect x={360} y={75} width={150} height={92} rx={8} className={CO_NODE_ACTIVE_CLASS} strokeWidth={2} />
          <text x={435} y={107} textAnchor="middle" className={`text-[11px] ${CO_LABEL_ACTIVE_CLASS}`}>
            Combinational logic
          </text>
          <text
            x={435}
            y={135}
            textAnchor="middle"
            className={`font-mono text-[13px] font-semibold ${CO_LABEL_ACTIVE_CLASS}`}
          >
            + 4
          </text>

          {/* Q feeds the block; the block's result comes back to D. */}
          <path
            d="M 220 105 H 360"
            fill="none"
            strokeWidth={2}
            className={CO_WIRE_ACTIVE_CLASS}
            markerEnd={`url(#${markerId})`}
          />
          <path
            d="M 510 105 H 590 V 200 H 40 V 105 H 70"
            fill="none"
            strokeWidth={2}
            className={CO_WIRE_ACTIVE_CLASS}
            markerEnd={`url(#${markerId})`}
          />
          <rect x={272} y={188} width={66} height={22} rx={5} strokeWidth={0.9} className={CO_VALUE_CHIP_CLASS} />
          <text
            x={305}
            y={203}
            textAnchor="middle"
            className={`font-mono text-[11px] font-semibold ${CO_LABEL_ACTIVE_CLASS}`}
          >
            D = {step.d}
          </text>

          {/* Clock waveform: one pulse per rising edge. */}
          <text x={18} y={294} className={`text-[10px] ${CO_LABEL_IDLE_CLASS}`}>
            Clock
          </text>
          {cycles.map((cycle) => {
            const x = CYCLE_START + (cycle - 1) * CYCLE_W;
            const active = cycle === step.cycle;
            return (
              <g key={cycle}>
                <path
                  d={`M ${x} 292 H ${x + 40} V 270 H ${x + 120} V 292 H ${x + 160}`}
                  fill="none"
                  strokeWidth={active ? 2.4 : 1.2}
                  className={active ? CO_WIRE_ACTIVE_CLASS : CO_WIRE_IDLE_CLASS}
                />
                {active && (
                  <polygon
                    points={`${x + 34},264 ${x + 46},264 ${x + 40},254`}
                    className="fill-accent"
                  />
                )}
                <text
                  x={x + 80}
                  y={310}
                  textAnchor="middle"
                  className={`text-[10px] ${active ? CO_LABEL_ACTIVE_CLASS : CO_LABEL_IDLE_CLASS}`}
                >
                  {cycle}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <span className={CO_SECTION_CLASS}>{t('logic.figure')}</span>
      <ul className={CO_ELEMENT_GRID_CLASS}>
        {LOGIC_ELEMENTS.map((element) => (
          <li key={element.id} className={CO_ELEMENT_CARD_CLASS}>
            <div className={CO_ELEMENT_HEAD_CLASS}>
              <span className={CO_ELEMENT_NAME_CLASS} dir="ltr">
                {t(`logic.elements.${element.id}.name`)}
              </span>
              <span className={element.kind === 'state' ? CO_BADGE_STATE_CLASS : CO_BADGE_COMBO_CLASS}>
                {t(`logic.kind.${element.kind}`)}
              </span>
            </div>
            <p className={CO_ELEMENT_TEXT_CLASS}>{t(`logic.elements.${element.id}.what`)}</p>
          </li>
        ))}
      </ul>
      <p className={CO_PANEL_TEXT_CLASS}>{t('logic.note')}</p>
    </div>
  );
}
