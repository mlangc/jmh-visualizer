import RowClickArea, { rowLabelClickHandler } from 'components/lib/RowClickArea.tsx';
import { createDataSetFromBenchmarks } from 'components/single/BarDataSet.ts';
import BarLabel from 'components/single/BarLabel.tsx';
import SingleRunChartTooltip from 'components/single/SingleRunChartTooltip.tsx';
import { tickFormatter } from 'functions/charts.ts';
import { barColors, blue, green, lightBlack, tooltipBackground } from 'functions/colors.ts';
import type BenchmarkBundle from 'models/BenchmarkBundle.ts';
import type MetricExtractor from 'models/MetricExtractor.ts';
import React from 'react';
import { Bar, BarChart, CartesianGrid, ErrorBar, LabelList, Legend, Tooltip, XAxis, YAxis } from 'recharts';
import type { ChartConfig } from 'store/store.ts';

interface BarChartViewProps {
  benchmarkBundle: BenchmarkBundle;
  metricExtractor: MetricExtractor;
  dataMax?: number;
  chartConfig: ChartConfig;
}

// Gathered report for one benchmark class
export default class BarChartView extends React.Component<BarChartViewProps> {
  render() {
    const { benchmarkBundle, metricExtractor, dataMax, chartConfig } = this.props;
    const { logScale, sort } = chartConfig;
    const dataSet = createDataSetFromBenchmarks(benchmarkBundle, metricExtractor, sort);

    const domainMax = dataMax && dataMax > 0 ? Math.round(dataMax) : 'auto';
    let scale: 'log' | 'linear', domainMin: number | 'auto', chartMarginRight: number;
    if (logScale) {
      scale = 'log';
      domainMin = dataMax && dataMax > 0 ? 0.1 : 'auto';
      chartMarginRight = 90;
    } else {
      scale = 'linear';
      domainMin = 0;
      chartMarginRight = 45;
    }

    const { paramNames } = dataSet;
    const chartHeight = 100 + dataSet.data.length * dataSet.barGroups.length * 36;
    const maxMethodNameLength = dataSet.data
      .map((element) => element.name.length)
      .reduce((previous, current) => Math.max(previous, current), 32);
    const singleBar = dataSet.barGroups.length === 1;
    const bars = dataSet.barGroups.map((barGroup, i) => {
      const barColor = singleBar ? blue : barColors[i];
      return (
        <Bar
          key={barGroup}
          dataKey={barGroup}
          stroke={barColor}
          fill={barColor}
          unit={` ${dataSet.scoreUnit}`}
          isAnimationActive={true}
          animationDuration={540}
        >
          <LabelList dataKey={`${barGroup}Label`} content={(props) => <BarLabel {...props} barColor={barColor} />} />
          <ErrorBar dataKey={`${barGroup}ErrorBarInterval`} width={4} strokeWidth={2} stroke={lightBlack} />
        </Bar>
      );
    });

    return (
      <div>
        {/* responsive rather than a ResponsiveContainer, whose size would override the tooltip's own charts' */}
        <BarChart
          responsive
          className="rows-scroll-sidebar"
          layout="vertical"
          width="100%"
          height={chartHeight}
          data={dataSet.data}
          margin={{ top: 20, right: chartMarginRight, left: maxMethodNameLength * 4, bottom: 5 }}
        >
          <XAxis
            type="number"
            domain={[domainMin, domainMax]}
            scale={scale}
            niceTicks="none"
            allowDataOverflow
            tickFormatter={tickFormatter}
          />
          <YAxis
            dataKey="name"
            type="category"
            onClick={rowLabelClickHandler(benchmarkBundle.fullyQualifiedClassName, dataSet.data)}
          />
          <CartesianGrid strokeDasharray="3 3" />
          <Legend itemSorter={null} labelStyle={{ color: 'inherit' }} />
          <Tooltip
            content={
              <SingleRunChartTooltip
                scoreUnit={dataSet.scoreUnit}
                roundScores={dataSet.roundScores}
                paramNames={paramNames}
              />
            }
            cursor={{ stroke: green, strokeWidth: 2 }}
            wrapperStyle={{ backgroundColor: tooltipBackground, opacity: 0.95 }}
          />
          {bars}
          <RowClickArea fullyQualifiedClassName={benchmarkBundle.fullyQualifiedClassName} rows={dataSet.data} />
        </BarChart>
        {paramNames.length > 0 && (
          <div>
            <div>
              <b>Parameter Names:</b> {paramNames.join(':')}
            </div>
            <br />
          </div>
        )}
      </div>
    );
  }
}
