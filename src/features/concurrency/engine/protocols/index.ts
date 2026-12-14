import type { Protocol, ProtocolId } from '../types';
import { basic2pl } from './basic2pl';
import { cautiousWait } from './cautiousWait';
import { conservative2pl } from './conservative2pl';
import { dataItemOrdering } from './dataItemOrdering';
import { noWait } from './noWait';
import { rigorous2pl } from './rigorous2pl';
import { strict2pl } from './strict2pl';
import { thomasWrite } from './thomasWrite';
import { timestampBasic } from './timestampBasic';
import { timestampStrict } from './timestampStrict';
import { waitDie } from './waitDie';
import { woundWait } from './woundWait';

/**
 * Every protocol the engine can run, in teaching order: the 2PL family first,
 * then the deadlock policies, then timestamp ordering. The runner never switches
 * on a protocol id — it only asks the policy object questions.
 */
export const PROTOCOLS: Partial<Record<ProtocolId, Protocol>> = {
  'basic-2pl': basic2pl,
  'conservative-2pl': conservative2pl,
  'strict-2pl': strict2pl,
  'rigorous-2pl': rigorous2pl,
  'data-item-ordering': dataItemOrdering,
  'wait-die': waitDie,
  'wound-wait': woundWait,
  'no-wait': noWait,
  'cautious-wait': cautiousWait,
  'basic-to': timestampBasic,
  'strict-to': timestampStrict,
  'thomas-write': thomasWrite,
};

export function getProtocol(id: ProtocolId): Protocol {
  const protocol = PROTOCOLS[id];
  if (!protocol) throw new Error(`Protocol "${id}" is not implemented yet.`);
  return protocol;
}

export const PROTOCOL_LIST: readonly Protocol[] = Object.values(PROTOCOLS).filter(
  (protocol): protocol is Protocol => protocol !== undefined,
);
