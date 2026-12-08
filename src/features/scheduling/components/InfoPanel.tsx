// @ts-check

import { BarChart3, BookOpen } from 'lucide-react';
import CodePanel from '../../../components/shared/CodePanel';
import ComplexityPanel from '../../../components/shared/ComplexityPanel';
import DeterministicEvalPanel from '../../../components/scheduling/DeterministicEvalPanel';
import type { AlgorithmComplexity, AlgorithmExplanation } from '../../../domain/algorithms/Algorithm';
import { useT } from '../../../hooks/useT';
import type { ProcessInput } from '../engine/index';
import type { InfoTab } from '../schedulingStore';
import {
  SCHED_CARD_CLASS,
  SCHED_COLUMN_CLASS,
  SCHED_COMPLEXITY_WRAP_CLASS,
  SCHED_FORMULA_ITEM_CLASS,
  SCHED_FORMULA_LIST_CLASS,
  SCHED_INFO_TABS_CLASS,
  SCHED_OVERVIEW_BODY_CLASS,
  SCHED_OVERVIEW_H4_CLASS,
  SCHED_OVERVIEW_LIST_CLASS,
  SCHED_OVERVIEW_SUMMARY_CLASS,
  SCHED_PROCON_GRID_CLASS,
  schedInfoTabClass,
} from '../schedStyles';

export interface InfoPanelProps {
  codeByLang: Record<string, string> | null;
  activeLine: number;
  lang: string;
  onLangChange: (lang: string) => void;
  explanation?: AlgorithmExplanation;
  complexity?: AlgorithmComplexity | null;
  algoId: string;
  infoTab: InfoTab;
  onInfoTab: (tab: InfoTab) => void;
  processes: ProcessInput[];
  quantum: number;
  preemptive: boolean;
  onSelectAlgo: (id: string) => void;
}

/**
 * Right-hand column: the code walkthrough and the overview/compare tabs.
 */
export default function InfoPanel({
  codeByLang,
  activeLine,
  lang,
  onLangChange,
  explanation,
  complexity,
  algoId,
  infoTab,
  onInfoTab,
  processes,
  quantum,
  preemptive,
  onSelectAlgo,
}: InfoPanelProps) {
  const t = useT('scheduling');
  const exp = explanation && typeof explanation === 'object' ? explanation : null;

  return (
    <aside className={SCHED_COLUMN_CLASS}>
      <div>
        <CodePanel
          codeByLang={codeByLang ?? undefined}
          codeSnippet={codeByLang?.[lang] || ''}
          activeLine={activeLine}
          lang={lang}
          setLang={onLangChange}
        />
      </div>

      <section className={SCHED_CARD_CLASS}>
        <div className={SCHED_INFO_TABS_CLASS} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={infoTab === 'overview'}
            className={schedInfoTabClass(infoTab === 'overview')}
            onClick={() => onInfoTab('overview')}
          >
            <BookOpen size={14} />
            <span>{t('panel.overviewTab')}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={infoTab === 'compare'}
            className={schedInfoTabClass(infoTab === 'compare')}
            onClick={() => onInfoTab('compare')}
          >
            <BarChart3 size={14} />
            <span>{t('panel.compareTab')}</span>
          </button>
        </div>

        {infoTab === 'overview' ? (
          <div className={SCHED_OVERVIEW_BODY_CLASS}>
            {exp && (
              <>
                <p className={SCHED_OVERVIEW_SUMMARY_CLASS}>{exp.summary}</p>

                {exp.formulas && exp.formulas.length > 0 && (
                  <div>
                    <h4 className={SCHED_OVERVIEW_H4_CLASS}>{t('panel.formulas')}</h4>
                    <div className={`${SCHED_FORMULA_LIST_CLASS} ltr-keep`}>
                      {exp.formulas.map((formula) => (
                        <code key={formula} className={SCHED_FORMULA_ITEM_CLASS}>{formula}</code>
                      ))}
                    </div>
                  </div>
                )}

                {exp.keyPoints && exp.keyPoints.length > 0 && (
                  <div>
                    <h4 className={SCHED_OVERVIEW_H4_CLASS}>{t('panel.keyPoints')}</h4>
                    <ul className={SCHED_OVERVIEW_LIST_CLASS}>
                      {exp.keyPoints.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  </div>
                )}

                {((exp.pros && exp.pros.length > 0) || (exp.cons && exp.cons.length > 0)) && (
                  <div className={SCHED_PROCON_GRID_CLASS}>
                    {exp.pros && exp.pros.length > 0 && (
                      <div>
                        <h4 className={SCHED_OVERVIEW_H4_CLASS}>{t('panel.pros')}</h4>
                        <ul className={SCHED_OVERVIEW_LIST_CLASS}>
                          {exp.pros.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      </div>
                    )}
                    {exp.cons && exp.cons.length > 0 && (
                      <div>
                        <h4 className={SCHED_OVERVIEW_H4_CLASS}>{t('panel.cons')}</h4>
                        <ul className={SCHED_OVERVIEW_LIST_CLASS}>
                          {exp.cons.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            <div className={SCHED_COMPLEXITY_WRAP_CLASS}>
              <ComplexityPanel complexity={complexity} algoId={algoId} />
            </div>
          </div>
        ) : (
          <DeterministicEvalPanel
            processes={processes}
            quantum={quantum}
            preemptive={preemptive}
            activeAlgoId={algoId}
            onSelectAlgo={onSelectAlgo}
          />
        )}
      </section>
    </aside>
  );
}
