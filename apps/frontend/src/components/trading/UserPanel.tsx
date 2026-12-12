import { PositionsTable } from './PositionsTable'
import { useEffect } from 'react'
import { api } from '../../lib/api'
import { useUserDataStore } from '../../store/userData'
import { useMarketStore } from '../../store/market'
import { useWebSocket } from '../../hooks/useWebSocket'
import { fromScale } from '../../lib/utils'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function UserPanel() {
  const { history, orders, positions, setHistory, setOrders, setPositions } =
    useUserDataStore()
  const { activeMarket, markets } = useMarketStore()

  const { depth, userUpdateCount } = useWebSocket()

  useEffect(() => {
    if (!activeMarket) return

    let cancelled = false
    async function fetchData() {
      try {
        const [historyRes, ordersRes, positionsRes] = await Promise.all([
          api.get(`/orders?marketId=${activeMarket?.id}`),
          api.get(`/orders/open?marketId=${activeMarket?.id}`),
          api.get(`/positions?marketId=${activeMarket?.id}`),
        ])
        if (cancelled) return
        setHistory(historyRes.data)
        setOrders(ordersRes.data)
        setPositions(positionsRes.data)
      } catch (err) {
        console.error('Failed to fetch user data', err)
      }
    }

    fetchData()
    return () => {
      cancelled = true
    }
  }, [activeMarket, setHistory, setOrders, setPositions, userUpdateCount])

  return (
    <div className="h-full w-full bg-zinc-950 flex flex-col border-t border-zinc-800 min-h-0 min-w-0 overflow-hidden">
      <Tabs
        defaultValue="positions"
        className="flex-1 flex flex-col min-h-0 min-w-0"
      >
        <div className="px-1">
          <TabsList className="bg-transparent h-12">
            <TabsTrigger
              value="positions"
              className="text-zinc-400 data-[state=active]:text-zinc-50"
            >
              Positions
            </TabsTrigger>
            <TabsTrigger
              value="orders"
              className="text-zinc-400 data-[state=active]:text-zinc-50"
            >
              Open Orders
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="text-zinc-400 data-[state=active]:text-zinc-50"
            >
              History
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-auto">
          <TabsContent value="positions" className="m-0 mt-0 p-0 outline-none">
            <PositionsTable
              rows={positions.map(position => {
                const market = markets.find(m => m.id === position.marketId)
                const price =
                  position.marketId === activeMarket?.id
                    ? depth.markPrice
                    : undefined
                const qty = fromScale(position.qty)
                const entry = fromScale(position.averagePrice)
                return {
                  market:
                    market?.slug.replace('_PERP', '').replace('_', '/') ??
                    position.marketId,
                  side: position.side,
                  size: qty * entry,
                  entry,
                  price,
                  pnl: price
                    ? (price - entry) *
                      qty *
                      (position.side === 'long' ? 1 : -1)
                    : fromScale(position.unrealizedPnl),
                  liquidation: fromScale(position.liquidationPrice),
                  collateral: fromScale(position.equity),
                }
              })}
            />
            {!positions.length && (
              <p className="activity-empty">No open positions</p>
            )}
          </TabsContent>

          <TabsContent value="orders" className="m-0 mt-0 p-0 outline-none">
            {orders.length === 0 ? (
              <div className="activity-empty">No open orders</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableHead className="text-zinc-400">Time</TableHead>
                    <TableHead className="text-zinc-400">Market</TableHead>
                    <TableHead className="text-zinc-400">Side</TableHead>
                    <TableHead className="text-zinc-400">Price</TableHead>
                    <TableHead className="text-zinc-400 text-right">
                      Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map(order => {
                    const unscaledPrice = fromScale(order.price)
                    const unscaledQty = fromScale(order.qty)
                    const unscaledMargin = fromScale(order.initialMargin)
                    return (
                      <TableRow
                        key={order.id}
                        className="border-zinc-800 hover:bg-zinc-900/50"
                      >
                        <TableCell className="font-mono text-xs">
                          <div>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                          <div className="text-zinc-500">
                            {new Date(order.createdAt).toLocaleTimeString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          {markets
                            .find(m => m.id === order.marketId)
                            ?.slug.replace('_PERP', '')
                            .replace('_', '/') ||
                            activeMarket?.slug
                              .replace('_PERP', '')
                              .replace('_', '/')}
                        </TableCell>
                        <TableCell>
                          <span
                            className={
                              order.side === 'buy' || order.side === 'BID'
                                ? 'text-emerald-500'
                                : 'text-red-500'
                            }
                          >
                            {order.side === 'buy' || order.side === 'BID'
                              ? 'LONG'
                              : 'SHORT'}
                          </span>
                          <span className="text-zinc-500 mx-1">/</span>
                          <span className="text-zinc-400 font-mono">
                            {order.initialMargin && order.qty
                              ? (
                                  (unscaledPrice * unscaledQty) /
                                  unscaledMargin
                                ).toFixed(2) + 'x'
                              : '-'}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono">
                          ${unscaledPrice.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ${(unscaledPrice * unscaledQty).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </TabsContent>

          <TabsContent value="history" className="m-0 mt-0 p-0 outline-none">
            {history.length === 0 ? (
              <div className="activity-empty">No order history</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableHead className="text-zinc-400">Time</TableHead>
                    <TableHead className="text-zinc-400">Market</TableHead>
                    <TableHead className="text-zinc-400">Side</TableHead>
                    <TableHead className="text-zinc-400">Price</TableHead>
                    <TableHead className="text-zinc-400 text-right">
                      Amount
                    </TableHead>
                    <TableHead className="text-zinc-400 text-right">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map(item => {
                    const unscaledPrice = fromScale(item.price)
                    const unscaledQty = fromScale(item.qty)
                    return (
                      <TableRow
                        key={item.id}
                        className="border-zinc-800 hover:bg-zinc-900/50"
                      >
                        <TableCell className="font-mono text-xs text-zinc-400">
                          {item.createdAt ? (
                            <>
                              <div>
                                {new Date(item.createdAt).toLocaleDateString()}
                              </div>
                              <div className="text-zinc-500">
                                {new Date(item.createdAt).toLocaleTimeString()}
                              </div>
                            </>
                          ) : (
                            <div className="text-zinc-500">-</div>
                          )}
                        </TableCell>
                        <TableCell>
                          {markets
                            .find(m => m.id === item.marketId)
                            ?.slug.replace('_PERP', '')
                            .replace('_', '/') ||
                            activeMarket?.slug
                              .replace('_PERP', '')
                              .replace('_', '/')}
                        </TableCell>
                        <TableCell
                          className={
                            item.side === 'buy' || item.side === 'BID'
                              ? 'text-emerald-500'
                              : 'text-red-500'
                          }
                        >
                          {item.side === 'buy' || item.side === 'BID'
                            ? 'LONG'
                            : 'SHORT'}
                        </TableCell>
                        <TableCell className="font-mono">
                          ${unscaledPrice.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ${(unscaledPrice * unscaledQty).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs">
                          <span
                            className={`px-2 py-1 rounded-sm bg-zinc-800 ${item.status === 'FILLED' ? 'text-emerald-400' : item.status === 'CANCELLED' ? 'text-red-400' : 'text-zinc-300'}`}
                          >
                            {item.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
