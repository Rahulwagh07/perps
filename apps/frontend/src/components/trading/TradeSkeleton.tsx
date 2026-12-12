import { Skeleton } from '../ui/skeleton'

export function TradeSkeleton() {
  return (
    <div
      className="desk"
      data-view="Chart"
      role="status"
      aria-label="Loading terminal"
    >
      {['markets', 'plot', 'ladder', 'execution', 'activity'].map(panel => (
        <Skeleton key={panel} className={'pane ' + panel} />
      ))}
    </div>
  )
}
