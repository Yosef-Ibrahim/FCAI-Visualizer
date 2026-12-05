// @ts-check

const FIRST_BARS = [28, 44, 35, 58, 48, 73];
const SECOND_BARS = [38, 31, 56, 42, 68, 51];

/** Decorative header visual; hidden from assistive technology. */
export default function CompareHero() {
  return (
    <div className="cmp-hero-visual" aria-hidden="true">
      <div className="cmp-demo-chart cmp-demo-chart--first">
        <div className="cmp-demo-chart-head"><span>A</span><i /><i /><i /></div>
        <div className="cmp-demo-bars">
          {FIRST_BARS.map((height, index) => (
            <span key={height} style={{ '--bar-height': `${height}%`, animationDelay: `${index * 90}ms` }} />
          ))}
        </div>
        <div className="cmp-demo-meter"><span /></div>
        <div className="cmp-demo-metric"><i /> <span /></div>
      </div>
      <span className="cmp-demo-vs">VS</span>
      <div className="cmp-demo-chart cmp-demo-chart--second">
        <div className="cmp-demo-chart-head"><span>B</span><i /><i /><i /></div>
        <div className="cmp-demo-bars">
          {SECOND_BARS.map((height, index) => (
            <span key={height} style={{ '--bar-height': `${height}%`, animationDelay: `${index * 90}ms` }} />
          ))}
        </div>
        <div className="cmp-demo-meter"><span /></div>
        <div className="cmp-demo-metric"><i /> <span /></div>
      </div>
    </div>
  );
}
