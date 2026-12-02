"use client"

import {
  DEFAULT_ECHARTS_RENDERER,
  buildChartCss,
  getColorsCount,
  resolveColors,
  withAlpha,
  type ChartConfig,
  type EChartsRenderer,
  type ResolvedColors,
} from "@/components/evilcharts/ui/echarts-chart"
import {
  tooltipRow,
  tooltipShell,
  type TooltipPosition,
  type TooltipRoundness,
  type TooltipVariant,
} from "@/components/evilcharts/ui/echarts-tooltip"
import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  type FC,
  type ReactNode,
} from "react"
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  type GridComponentOption,
  type LegendComponentOption,
  type TooltipComponentOption,
} from "echarts/components"
import { BarChart, type BarSeriesOption } from "echarts/charts"
import { motion, useReducedMotion } from "motion/react"
import type { ComposeOption } from "echarts/core"
import * as echarts from "echarts/core"

export type {
  ChartConfig,
  EChartsRenderer,
  TooltipPosition,
  TooltipRoundness,
  TooltipVariant,
}

echarts.use([BarChart, GridComponent, TooltipComponent, LegendComponent])

type EChartsInstance = ReturnType<typeof echarts.init>

type EChartsOption = ComposeOption<
  | BarSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | LegendComponentOption
>

const MIN_BAR_WIDTH = 8
const MAX_BAR_WIDTH = 40
const DEFAULT_BAR_GAP = "20%"
const DEFAULT_CATEGORY_GAP = "10%"
const INTRO_DURATION = 500
const INTRO_EASING = "cubicOut"
export type BarChartData = Record<string, unknown>[]

export interface EChartsBarChartProps {
  data: BarChartData
  config: ChartConfig
  xDataKey: string
  children: ReactNode
  className?: string
  renderer?: EChartsRenderer
  barGap?: string
  categoryGap?: string
  minBarWidth?: number
  maxBarWidth?: number
  enableHoverHighlight?: boolean
  isLoading?: boolean
  animation?: boolean
  chartOptions?: Record<string, unknown>
}

export interface BarProps {
  dataKey: string
  variant?: "solid" | "gradient"
  strokeVariant?: "solid" | "dashed"
  radius?: number | number[]
}

const Bar: FC<BarProps> = () => null

export interface XAxisProps {
  dataKey: string
  type?: "category" | "value"
  show?: boolean
  axisLine?: boolean
  axisTick?: boolean
  axisLabel?: Record<string, unknown>
}

const XAxis: FC<XAxisProps> = () => null

export interface YAxisProps {
  show?: boolean
  type?: "value"
  axisLine?: boolean
  axisTick?: boolean
  splitLine?: Record<string, unknown>
  axisLabel?: Record<string, unknown>
}

const YAxis: FC<YAxisProps> = () => null

export interface GridProps {
  left?: number | string
  right?: number | string
  top?: number | string
  bottom?: number | string
  containLabel?: boolean
}

const Grid: FC<GridProps> = () => null

export interface TooltipProps {
  variant?: TooltipVariant
  roundness?: TooltipRoundness
  position?: TooltipPosition
  valueFormatter?: (value: number | string) => string
}

const Tooltip: FC<TooltipProps> = () => null

export interface LegendProps {
  align?: "left" | "center" | "right"
  orient?: "horizontal" | "vertical"
}

const Legend: FC<LegendProps> = () => null

type BarSlot = {
  dataKey: string
  variant: "solid" | "gradient"
  strokeVariant: "solid" | "dashed"
  radius: number | number[]
}
type XAxisSlot = {
  dataKey: string
  type: "category" | "value"
  show: boolean
  axisLine: boolean
  axisTick: boolean
  axisLabel: Record<string, unknown>
}
type YAxisSlot = {
  show: boolean
  type: "value"
  axisLine: boolean
  axisTick: boolean
  splitLine: Record<string, unknown>
  axisLabel: Record<string, unknown>
}
type GridSlot = {
  left: number | string
  right: number | string
  top: number | string
  bottom: number | string
  containLabel: boolean
}
type TooltipSlot = {
  present: boolean
  variant: TooltipVariant
  roundness: TooltipRoundness
  position: TooltipPosition
  valueFormatter: (value: number | string) => string
}
type LegendSlot = {
  align: "left" | "center" | "right"
  orient: "horizontal" | "vertical"
}

type CollectedConfig = {
  bars: BarSlot[]
  xAxis: XAxisSlot | null
  yAxis: YAxisSlot | null
  grid: GridSlot | null
  tooltip: TooltipSlot
  legend: LegendSlot | null
}

function collectConfig(children: ReactNode): CollectedConfig {
  const bars: BarSlot[] = []
  let xAxis: XAxisSlot | null = null
  let yAxis: YAxisSlot | null = null
  let grid: GridSlot | null = null
  let tooltip: TooltipSlot = {
    present: false,
    variant: "default",
    roundness: "lg",
    position: "variable",
    valueFormatter: (value) => value.toLocaleString(),
  }
  let legend: LegendSlot | null = null

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    const type = child.type

    if (type === Bar) {
      const props = child.props as BarProps
      bars.push({
        dataKey: props.dataKey,
        variant: props.variant ?? "gradient",
        strokeVariant: props.strokeVariant ?? "solid",
        radius: props.radius ?? [4, 4, 0, 0],
      })
    } else if (type === XAxis) {
      const props = child.props as XAxisProps
      xAxis = {
        dataKey: props.dataKey,
        type: props.type ?? "category",
        show: props.show ?? true,
        axisLine: props.axisLine ?? false,
        axisTick: props.axisTick ?? false,
        axisLabel: props.axisLabel ?? {
          color: "var(--color-muted-foreground)",
          fontSize: 11,
        },
      }
    } else if (type === YAxis) {
      const props = child.props as YAxisProps
      yAxis = {
        show: props.show ?? true,
        type: props.type ?? "value",
        axisLine: props.axisLine ?? false,
        axisTick: props.axisTick ?? false,
        splitLine: props.splitLine ?? {
          lineStyle: { color: "var(--color-border)", type: "dashed" },
        },
        axisLabel: props.axisLabel ?? {
          color: "var(--color-muted-foreground)",
          fontSize: 11,
        },
      }
    } else if (type === Grid) {
      const props = child.props as GridProps
      grid = {
        left: props.left ?? "auto",
        right: props.right ?? "auto",
        top: props.top ?? "auto",
        bottom: props.bottom ?? "auto",
        containLabel: props.containLabel ?? true,
      }
    } else if (type === Tooltip) {
      const props = child.props as TooltipProps
      tooltip = {
        present: true,
        variant: props.variant ?? "default",
        roundness: props.roundness ?? "lg",
        position: props.position ?? "variable",
        valueFormatter:
          props.valueFormatter ?? ((value) => value.toLocaleString()),
      }
    } else if (type === Legend) {
      const props = child.props as LegendProps
      legend = {
        align: props.align ?? "left",
        orient: props.orient ?? "horizontal",
      }
    }
  })

  return { bars, xAxis, yAxis, grid, tooltip, legend }
}

type OptionBuildContext = {
  config: ChartConfig
  data: BarChartData
  xDataKey: string
  bars: BarSlot[]
  xAxis: XAxisSlot | null
  yAxis: YAxisSlot | null
  grid: GridSlot | null
  tooltipSlot: TooltipSlot
  legend: LegendSlot | null
  barGap: string
  categoryGap: string
  minBarWidth: number
  maxBarWidth: number
  enableHoverHighlight: boolean
  isLoading: boolean
  resolved: ResolvedColors
}

function buildXAxisOption(ctx: OptionBuildContext) {
  const { xAxis, data, xDataKey, resolved } = ctx
  if (!xAxis) return {}
  const { tokens } = resolved
  return {
    type: xAxis.type,
    data: data.map((d) => d[xDataKey]),
    show: xAxis.show,
    axisLine: xAxis.axisLine
      ? { lineStyle: { color: tokens.border } }
      : { show: false },
    axisTick: xAxis.axisTick
      ? { show: true, lineStyle: { color: tokens.border } }
      : { show: false },
    axisLabel: {
      ...xAxis.axisLabel,
      color: tokens.mutedForeground,
    },
    boundaryGap: true,
  }
}

function buildYAxisOption(ctx: OptionBuildContext) {
  const { yAxis, resolved } = ctx
  if (!yAxis) return {}
  const { tokens } = resolved
  return {
    type: yAxis.type,
    show: yAxis.show,
    axisLine: yAxis.axisLine
      ? { lineStyle: { color: tokens.border } }
      : { show: false },
    axisTick: yAxis.axisTick
      ? { show: true, lineStyle: { color: tokens.border } }
      : { show: false },
    splitLine: {
      ...yAxis.splitLine,
      lineStyle: {
        ...(yAxis.splitLine.lineStyle as Record<string, unknown> | undefined),
        color: tokens.border,
      },
    },
    axisLabel: {
      ...yAxis.axisLabel,
      color: tokens.mutedForeground,
    },
  }
}

function buildGridOption(ctx: OptionBuildContext) {
  const { grid } = ctx
  if (!grid) return {}
  return {
    left: grid.left,
    right: grid.right,
    top: grid.top,
    bottom: grid.bottom,
    containLabel: grid.containLabel,
  }
}

function buildLegendOption(ctx: OptionBuildContext) {
  const { legend, bars, config, resolved } = ctx
  if (!legend) return {}
  const { tokens } = resolved

  return {
    show: true,
    orient: legend.orient,
    left:
      legend.align === "left"
        ? "0"
        : legend.align === "right"
          ? "auto"
          : "center",
    right: legend.align === "right" ? "0" : "auto",
    top: "0",
    itemWidth: 16,
    itemHeight: 8,
    itemGap: 16,
    textStyle: { color: tokens.mutedForeground, fontSize: 12 },
    icon: "roundRect",
    data: bars.map((bar) => ({
      name: config[bar.dataKey]?.label ?? bar.dataKey,
      itemStyle: {
        color: `var(--color-${bar.dataKey}-0)`,
      },
    })),
  }
}

function buildTooltipOption(ctx: OptionBuildContext): TooltipComponentOption {
  const { tooltipSlot, isLoading, data, xDataKey, bars, config, resolved } = ctx
  const { tokens } = resolved

  const formatters = bars.map((bar) => {
    const label = String(config[bar.dataKey]?.label ?? bar.dataKey)
    const colorsCount = config[bar.dataKey]
      ? getColorsCount(config[bar.dataKey])
      : 1
    const slots = resolved.series[bar.dataKey] ?? []
    return (value: number | string) => {
      const numValue = typeof value === "number" ? value : Number(value)
      return tooltipRow({
        indicatorHtml: `<div class="h-2.5 w-2.5 shrink-0 rounded-xs" style="background:var(--color-${bar.dataKey}-0)"></div>`,
        labelText: label,
        valueText: tooltipSlot.valueFormatter(numValue),
        dimmed: "",
      })
    }
  })

  return {
    show: tooltipSlot.present && !isLoading,
    trigger: "axis",
    axisPointer: {
      type: "shadow",
      shadowStyle: { color: withAlpha(tokens.foreground, 0.08) },
    },
    confine: true,
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    extraCssText: "box-shadow:none;",
    displayTransition: false,
    formatter: (params: unknown) => {
      const items = Array.isArray(params) ? params : [params]
      const item = items[0]
      if (!item) return ""
      const name = item.name
      const value = item.value
      const idx = item.dataIndex ?? 0
      return tooltipShell({
        label: name as string,
        body: formatters.map((fn, i) => fn(items[i]?.value ?? value)).join(""),
        roundness: tooltipSlot.roundness,
        variant: tooltipSlot.variant,
      })
    },
    position: tooltipSlot.position === "fixed" ? undefined : undefined,
  }
}

function buildSeriesOptions(ctx: OptionBuildContext): BarSeriesOption[] {
  const {
    data,
    xDataKey,
    bars,
    config,
    resolved,
    barGap,
    categoryGap,
    minBarWidth,
    maxBarWidth,
    enableHoverHighlight,
    isLoading,
  } = ctx
  const { series } = resolved

  return bars.map((bar, index) => {
    const slots = series[bar.dataKey] ?? []
    const colorsCount = config[bar.dataKey]
      ? getColorsCount(config[bar.dataKey])
      : 1
    const label = String(config[bar.dataKey]?.label ?? bar.dataKey)

    return {
      id: `__bar-${bar.dataKey}`,
      name: label,
      type: "bar",
      data: data.map((d) => d[bar.dataKey] ?? 0),
      barGap: index === 0 ? categoryGap : barGap,
      barCategoryGap: "0%",
      barMinWidth: minBarWidth,
      barMaxWidth: maxBarWidth,
      barWidth: undefined,
      z: 10,
      itemStyle: {
        borderRadius: bar.radius,
      },
      emphasis: enableHoverHighlight
        ? {
            focus: "series",
            scale: true,
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: withAlpha(tokens.foreground, 0.15),
            },
          }
        : undefined,
      ...(isLoading
        ? { animation: false }
        : {
            animation: true,
            animationDuration: INTRO_DURATION,
            animationEasing: INTRO_EASING,
            animationDelay: (idx: number) => idx * 30,
          }),
      ...(bar.variant === "gradient"
        ? {
            itemStyle: {
              borderRadius: bar.radius,
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: slots[0] ?? tokens.primary },
                  {
                    offset: 1,
                    color: withAlpha(
                      slots[colorsCount - 1] ?? tokens.primary,
                      0.6
                    ),
                  },
                ],
              },
            },
          }
        : {
            itemStyle: {
              borderRadius: bar.radius,
              color: slots[0] ?? tokens.primary,
            },
          }),
    }
  })
}

export function EChartsBarChart({
  data,
  config,
  xDataKey,
  children,
  className,
  renderer = DEFAULT_ECHARTS_RENDERER,
  barGap = DEFAULT_BAR_GAP,
  categoryGap = DEFAULT_CATEGORY_GAP,
  minBarWidth = MIN_BAR_WIDTH,
  maxBarWidth = MAX_BAR_WIDTH,
  enableHoverHighlight = true,
  isLoading = false,
  animation = true,
  chartOptions,
}: EChartsBarChartProps) {
  const rawId = useId()
  const chartId = `chart-${rawId.replace(/:/g, "")}`

  const containerRef = useRef<HTMLDivElement>(null)
  const mountRef = useRef<HTMLDivElement>(null)
  const echartsRef = useRef<EChartsInstance | null>(null)

  const liveRef = useRef<{
    resolved: ResolvedColors | null
    hasRevealed: boolean
    repush: () => void
  }>({
    resolved: null,
    hasRevealed: false,
    repush: () => {},
  })

  const shouldReduceMotion = useReducedMotion()

  const collected = useMemo(() => collectConfig(children), [children])
  const { bars, xAxis, yAxis, grid, tooltip: tooltipSlot, legend } = collected

  const css = useMemo(() => buildChartCss(chartId, config), [chartId, config])

  const seriesKeys = useMemo(() => bars.map((b) => b.dataKey), [bars])

  useEffect(() => {
    const live = liveRef.current
    const mount = mountRef.current
    const container = containerRef.current
    if (!mount || !container) return

    const chart = echarts.init(mount, null, { renderer })
    echartsRef.current = chart

    const resizeObserver = new ResizeObserver(() => {
      if (
        mount.clientWidth === chart.getWidth() &&
        mount.clientHeight === chart.getHeight()
      ) {
        return
      }
      chart.resize()
      live.repush()
    })
    resizeObserver.observe(mount)

    const themeObserver = new MutationObserver(() => {
      live.repush()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => {
      resizeObserver.disconnect()
      themeObserver.disconnect()
      chart.dispose()
      echartsRef.current = null
      live.hasRevealed = false
    }
  }, [renderer])

  useEffect(() => {
    const live = liveRef.current
    const chart = echartsRef.current
    const container = containerRef.current
    if (!chart || !container) return

    const buildOption = (): EChartsOption => {
      const resolved = live.resolved
      if (!resolved) return {}

      const ctx: OptionBuildContext = {
        config,
        data,
        xDataKey,
        bars,
        xAxis,
        yAxis,
        grid,
        tooltipSlot,
        legend,
        barGap,
        categoryGap,
        minBarWidth,
        maxBarWidth,
        enableHoverHighlight,
        isLoading,
        resolved,
      }

      return {
        animation: !isLoading,
        grid: buildGridOption(ctx),
        xAxis: buildXAxisOption(ctx),
        yAxis: buildYAxisOption(ctx),
        tooltip: buildTooltipOption(ctx),
        legend: buildLegendOption(ctx),
        series: buildSeriesOptions(ctx),
      }
    }

    live.resolved = resolveColors(container, config, seriesKeys)

    const shouldReveal =
      !live.hasRevealed && !isLoading && animation && !shouldReduceMotion
    if (shouldReveal) live.hasRevealed = true

    const push = () => {
      const option = buildOption()
      const merged = chartOptions ? { ...option, ...chartOptions } : option
      chart.setOption(merged as EChartsOption, { notMerge: true })
    }

    push()
    live.repush = () => {
      live.resolved = resolveColors(container, config, seriesKeys)
      push()
    }
  }, [
    bars,
    xAxis,
    yAxis,
    grid,
    tooltipSlot,
    legend,
    barGap,
    categoryGap,
    minBarWidth,
    maxBarWidth,
    enableHoverHighlight,
    isLoading,
    animation,
    chartOptions,
    config,
    data,
    xDataKey,
    seriesKeys,
    shouldReduceMotion,
  ])

  return (
    <div
      ref={containerRef}
      data-chart={chartId}
      className={`relative ${className ?? ""}`}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="relative min-h-0 w-full" style={{ height: "100%" }}>
        <div ref={mountRef} className="absolute inset-0 h-full w-full" />
      </div>

      {isLoading && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="flex items-center justify-center gap-2 rounded-md border bg-background px-2 py-0.5 text-sm text-primary"
          >
            <div className="h-3 w-3 animate-spin rounded-full border border-border border-t-primary" />
            <span>Loading</span>
          </motion.div>
        </div>
      )}
    </div>
  )
}

EChartsBarChart.Bar = Bar
EChartsBarChart.XAxis = XAxis
EChartsBarChart.YAxis = YAxis
EChartsBarChart.Grid = Grid
EChartsBarChart.Tooltip = Tooltip
EChartsBarChart.Legend = Legend
