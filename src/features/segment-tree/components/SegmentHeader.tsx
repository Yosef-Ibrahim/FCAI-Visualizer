import { useT } from '../../../hooks/useT';
import {
  STX_EYEBROW_CLASS,
  STX_HEADER_CLASS,
  STX_HEADING_COPY_CLASS,
  STX_HEADING_TITLE_CLASS,
} from '../stxStyles';

export default function SegmentHeader() {
  const tt = useT('segmentTree');
  return (
    <header className={STX_HEADER_CLASS}>
      <div>
        <span className={STX_EYEBROW_CLASS}>{tt('visualizer.eyebrow')}</span>
        <h1 className={STX_HEADING_TITLE_CLASS}>{tt('visualizer.title')}</h1>
        <p className={STX_HEADING_COPY_CLASS}>{tt('visualizer.description')}</p>
      </div>
    </header>
  );
}
