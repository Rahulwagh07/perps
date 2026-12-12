import { createChart, CandlestickSeries } from 'lightweight-charts'

export function createCandleChart(container: HTMLDivElement, preview: boolean) {
  const chart = createChart(container, {
    layout: {
      background: { color: 'transparent' },
      textColor: '#A1A1AA',
      attributionLogo: false,
    },
    grid: {
      vertLines: { color: '#242429' },
      horzLines: { color: '#242429' },
    },
    crosshair: {
      mode: 0,
    },
    timeScale: {
      timeVisible: true,
      secondsVisible: false,
      borderColor: '#242429',
    },
    rightPriceScale: {
      borderColor: '#242429',
    },
    width: container.clientWidth,
    height: container.clientHeight,
  })

  const upColor = preview ? '#eeeefa' : '#10b981'
  const downColor = preview ? '#777786' : '#ef4444'
  const candlestickSeries = chart.addSeries(CandlestickSeries, {
    upColor,
    downColor,
    borderVisible: false,
    wickUpColor: upColor,
    wickDownColor: downColor,
  })

  const observer = new ResizeObserver(() => {
    if (!container.clientWidth || !container.clientHeight) return
    chart.resize(container.clientWidth, container.clientHeight)
    if (preview) chart.timeScale().fitContent()
  })
  observer.observe(container)

  return {
    series: candlestickSeries,
    scale: chart.timeScale(),
    destroy() {
      observer.disconnect()
      chart.remove()
    },
  }
}
