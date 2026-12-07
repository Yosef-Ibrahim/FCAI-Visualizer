// @ts-check

import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FAILING_COIN_PRESET } from '../engine/greedy/coinChange';
import { GREEDY_STRATEGIES } from '../engine/greedy/index';
import {
  ERROR_CLASS,
  FIELD_CLASS,
  FIELD_HINT_CLASS,
  FORM_ACTIONS_CLASS,
  FORM_ACTION_CLASS,
  PARAM_FORM_CLASS,
  PRESET_BTN_CLASS,
  PRESET_STACK_CLASS,
} from '../adxStyles';

/**
 * Parameter form for the active algorithm. Props-only: the shell owns state.
 *
 * @param {{
 *   algoId: string,
 *   form: Record<string, string>,
 *   error: string,
 *   t: (key: string, options?: Record<string, unknown>) => string,
 *   onChange: (field: string, value: string) => void,
 *   onApply: () => void,
 *   onResetDefaults: () => void,
 *   onLoadPreset: (preset: { coins: number[], amount: number }) => void,
 * }} props
 */
interface AlgorithmFormProps {
  algoId: string;
  form: Record<string, string>;
  error: string;
  t: (key: string, options?: Record<string, unknown>) => string;
  onChange: (field: string, value: string) => void;
  onApply: () => void;
  onResetDefaults: () => void;
  onLoadPreset: (preset: { coins: readonly number[]; amount: number }) => void;
}

export default function AlgorithmForm({
  algoId,
  form,
  error,
  t,
  onChange,
  onApply,
  onResetDefaults,
  onLoadPreset,
}: AlgorithmFormProps) {
  const canonicalCoins = GREEDY_STRATEGIES['greedy-coin-change'].defaultInput() as { coins: number[]; amount: number };

  return (
    <form
      className={PARAM_FORM_CLASS}
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
    >
      {algoId === 'fibonacci-dp' && (
        <label className={FIELD_CLASS}>
          <span>{t('controls.fibN')}</span>
          <Input
            type="number"
            min={1}
            max={12}
            step={1}
            value={form.n}
            className="font-mono"
            onChange={(e) => onChange('n', e.target.value)}
          />
        </label>
      )}

      {algoId === 'knapsack-01' && (
        <>
          <label className={FIELD_CLASS}>
            <span>{t('controls.capacity')}</span>
            <Input
              type="number"
              min={0}
              max={12}
              step={1}
              value={form.capacity}
              className="font-mono"
              onChange={(e) => onChange('capacity', e.target.value)}
            />
          </label>
          <label className={FIELD_CLASS}>
            <span>{t('controls.items')}</span>
            <Input
              type="text"
              className="ltr-keep font-mono"
              value={form.itemsText}
              onChange={(e) => onChange('itemsText', e.target.value)}
            />
            <small className={FIELD_HINT_CLASS}>{t('controls.itemsHint')}</small>
          </label>
        </>
      )}

      {algoId === 'lcs' && (
        <>
          <label className={FIELD_CLASS}>
            <span>{t('controls.stringA')}</span>
            <Input
              type="text"
              className="ltr-keep font-mono"
              maxLength={10}
              value={form.a}
              onChange={(e) => onChange('a', e.target.value.toUpperCase())}
            />
          </label>
          <label className={FIELD_CLASS}>
            <span>{t('controls.stringB')}</span>
            <Input
              type="text"
              className="ltr-keep font-mono"
              maxLength={10}
              value={form.b}
              onChange={(e) => onChange('b', e.target.value.toUpperCase())}
            />
          </label>
        </>
      )}

      {algoId === 'coin-change-dp' && (
        <>
          <label className={FIELD_CLASS}>
            <span>{t('controls.coins')}</span>
            <Input
              type="text"
              className="ltr-keep font-mono"
              value={form.coinsText}
              onChange={(e) => onChange('coinsText', e.target.value)}
            />
            <small className={FIELD_HINT_CLASS}>{t('controls.coinsHint')}</small>
          </label>
          <label className={FIELD_CLASS}>
            <span>{t('controls.targetAmount')}</span>
            <Input
              type="number"
              min={0}
              max={20}
              step={1}
              value={form.amount}
              className="font-mono"
              onChange={(e) => onChange('amount', e.target.value)}
            />
          </label>
        </>
      )}

      {algoId === 'activity-selection' && (
        <label className={FIELD_CLASS}>
          <span>{t('controls.activitiesLabel')}</span>
          <Input
            type="text"
            className="ltr-keep font-mono"
            value={form.activitiesText}
            onChange={(e) => onChange('activitiesText', e.target.value)}
          />
          <small className={FIELD_HINT_CLASS}>{t('controls.activitiesHint')}</small>
        </label>
      )}

      {algoId === 'fractional-knapsack' && (
        <>
          <label className={FIELD_CLASS}>
            <span>{t('controls.capacity')}</span>
            <Input
              type="number"
              min={1}
              step="any"
              value={form.capacity}
              className="font-mono"
              onChange={(e) => onChange('capacity', e.target.value)}
            />
          </label>
          <label className={FIELD_CLASS}>
            <span>{t('controls.itemsLabel')}</span>
            <Input
              type="text"
              className="ltr-keep font-mono"
              value={form.itemsText}
              onChange={(e) => onChange('itemsText', e.target.value)}
            />
            <small className={FIELD_HINT_CLASS}>{t('controls.itemsHint')}</small>
          </label>
        </>
      )}

      {algoId === 'greedy-coin-change' && (
        <>
          <label className={FIELD_CLASS}>
            <span>{t('controls.coinsLabel')}</span>
            <Input
              type="text"
              className="ltr-keep font-mono"
              value={form.coinsText}
              onChange={(e) => onChange('coinsText', e.target.value)}
            />
            <small className={FIELD_HINT_CLASS}>{t('controls.coinsHint')}</small>
          </label>
          <label className={FIELD_CLASS}>
            <span>{t('controls.amountLabel')}</span>
            <Input
              type="number"
              min={0}
              max={200}
              step={1}
              value={form.amount}
              className="font-mono"
              onChange={(e) => onChange('amount', e.target.value)}
            />
          </label>

          <div className={PRESET_STACK_CLASS}>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className={`${PRESET_BTN_CLASS} whitespace-normal`}
              onClick={() => onLoadPreset(FAILING_COIN_PRESET)}
            >
              <AlertTriangle size={14} />
              {t('controls.loadFailingCase')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={`${PRESET_BTN_CLASS} whitespace-normal`}
              onClick={() => onLoadPreset(canonicalCoins)}
            >
              {t('controls.loadCanonicalCase')}
            </Button>
          </div>
        </>
      )}

      {error && <p className={ERROR_CLASS} role="alert">{t(error)}</p>}

      <div className={FORM_ACTIONS_CLASS}>
        <Button type="submit" size="sm" className={`${FORM_ACTION_CLASS} whitespace-normal`}>
          {t('controls.apply')}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={`${FORM_ACTION_CLASS} whitespace-normal`}
          onClick={onResetDefaults}
        >
          <RotateCcw size={14} />
          {t('controls.resetDefaults')}
        </Button>
      </div>
    </form>
  );
}
