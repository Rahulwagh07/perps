import { createContext, useContext } from 'react'
import type { Market } from '../../store/market'
import type { Depth } from '../../store/wsStore'
import type { CandlestickData } from 'lightweight-charts'
import type { ChartInterval } from '../../lib/constants'

export interface Instrument {
  activeMarket: Market
  depth: Depth
  sampleCandles?: (interval: ChartInterval) => CandlestickData[]
}

export const InstrumentContext = createContext<Instrument | null>(null)

export function useInstrument() {
  const instrument = useContext(InstrumentContext)
  if (!instrument) throw new Error('Missing terminal instrument')
  return instrument
}
