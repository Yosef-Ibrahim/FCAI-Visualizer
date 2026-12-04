// @ts-check

import { BarChart3, BookOpen } from 'lucide-react';
import CodePanel from '../../../components/shared/CodePanel';
import ComplexityPanel from '../../../components/sorting/ComplexityPanel';
import DeterministicEvalPanel from '../../../components/scheduling/DeterministicEvalPanel';
import { useT } from '../../../hooks/useT';

/**
 * Right-hand column: the code walkthrough and the overview/compare tabs.
 *
 * @param {{
 *   codeByLang: Record<string, string> | null,
 *   activeLine: number,
 *   lang: string,
 *   onLangChange: (lang: string) => void,
 *   explanation: any,
 *   complexity: any,
 *   algoId: string,
 *   infoTab: 'overview' | 'compare',
 *   onInfoTab: (tab: 'overview' | 'compare') => void,
 *   processes: Array<any>,
 *   quantum: number,
 *   preemptive: boolean,
 *   onSelectAlgo: (id: string) => void,
 * }} props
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
}) {
  const t = useT('scheduling');

  return (
    <aside className="sched-side-col">
      <div className="sched-code-card">
        <CodePanel
          codeByLang={codeByLang}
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
            {explanation && (
              <>
                <p className="sched-overview-summary">{explanation.summary}</p>

                {explanation.formulas?.length > 0 && (
                  <div className="sched-overview-block">
                    <h4>{t('panel.formulas')}</h4>
                    <div className="sched-formula-list ltr-keep">
                      {explanation.formulas.map((formula) => (
                        <code key={formula} className="sched-formula-item">{formula}</code>
                      ))}
                    </div>
                  </div>
                )}

                {explanation.keyPoints?.length > 0 && (
                  <div className="sched-overview-block">
                    <h4>{t('panel.keyPoints')}</h4>
                    <ul className="sched-overview-list">
                      {explanation.keyPoints.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  </div>
                )}

                {(explanation.pros?.length > 0 || explanation.cons?.length > 0) && (
                  <div className="sched-procon-grid">
                    {explanation.pros?.length > 0 && (
                      <div className="sched-procon-col sched-procon-col--pro">
                        <h4>{t('panel.pros')}</h4>
                        <ul>
                          {explanation.pros.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      </div>
                    )}
                    {explanation.cons?.length > 0 && (
                      <div className="sched-procon-col sched-procon-col--con">
                        <h4>{t('panel.cons')}</h4>
                        <ul>
                          {explanation.cons.map((item) => <li key={item}>{item}</li>)}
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
