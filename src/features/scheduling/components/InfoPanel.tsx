// @ts-check

import { BarChart3, BookOpen } from 'lucide-react';
import CodePanel from '../../../components/shared/CodePanel';
import ComplexityPanel from '../../../components/shared/ComplexityPanel';
import DeterministicEvalPanel from '../../../components/scheduling/DeterministicEvalPanel';
import type { AlgorithmComplexity, AlgorithmExplanation } from '../../../domain/algorithms/Algorithm';
import { useT } from '../../../hooks/useT';
import type { ProcessInput } from '../engine/index';
import type { InfoTab } from '../schedulingStore';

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
    <aside className="sched-side-col">
      <div className="sched-code-card">
        <CodePanel
          codeByLang={codeByLang ?? undefined}
          codeSnippet={codeByLang?.[lang] || ''}
          activeLine={activeLine}
          lang={lang}
          setLang={onLangChange}
        />
      </div>

      <section className="sched-card sched-info-card">
        <div className="sched-info-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={infoTab === 'overview'}
            className={`sched-info-tab${infoTab === 'overview' ? ' is-active' : ''}`}
            onClick={() => onInfoTab('overview')}
          >
            <BookOpen size={14} />
            <span>{t('panel.overviewTab')}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={infoTab === 'compare'}
            className={`sched-info-tab${infoTab === 'compare' ? ' is-active' : ''}`}
            onClick={() => onInfoTab('compare')}
          >
            <BarChart3 size={14} />
            <span>{t('panel.compareTab')}</span>
          </button>
        </div>

        {infoTab === 'overview' ? (
          <div className="sched-overview-body">
            {exp && (
              <>
                <p className="sched-overview-summary">{exp.summary}</p>

                {exp.formulas && exp.formulas.length > 0 && (
                  <div className="sched-overview-block">
                    <h4>{t('panel.formulas')}</h4>
                    <div className="sched-formula-list ltr-keep">
                      {exp.formulas.map((formula) => (
                        <code key={formula} className="sched-formula-item">{formula}</code>
                      ))}
                    </div>
                  </div>
                )}

                {exp.keyPoints && exp.keyPoints.length > 0 && (
                  <div className="sched-overview-block">
                    <h4>{t('panel.keyPoints')}</h4>
                    <ul className="sched-overview-list">
                      {exp.keyPoints.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  </div>
                )}

                {((exp.pros && exp.pros.length > 0) || (exp.cons && exp.cons.length > 0)) && (
                  <div className="sched-procon-grid">
                    {exp.pros && exp.pros.length > 0 && (
                      <div className="sched-procon-col sched-procon-col--pro">
                        <h4>{t('panel.pros')}</h4>
                        <ul>
                          {exp.pros.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      </div>
                    )}
                    {exp.cons && exp.cons.length > 0 && (
                      <div className="sched-procon-col sched-procon-col--con">
                        <h4>{t('panel.cons')}</h4>
                        <ul>
                          {exp.cons.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            <div className="sched-complexity-wrap">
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
