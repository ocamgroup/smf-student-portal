import { LitElement, html } from 'lit';
import { t, formatDate, formatNumber } from '../i18n/index.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export class SmfEvolutionChart extends LitElement {
  static properties = {
    variant: { type: String }, // 'grades' | 'costs' | 'payments'
    periods: { type: Array },
    student: { type: Object },
    language: { type: String },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.variant = 'grades';
    this.periods = [];
    this.student = null;
    this.language = 'en';
    this._chart = null;
    this._resizeObserver = null;
    this._observedHost = null;
    this._containerId = `smf-hc-${Math.random().toString(36).slice(2, 10)}`;
  }

  firstUpdated() {
    this._renderChart();
  }

  updated() {
    this._renderChart();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    this._observedHost = null;
    if (this._chart) {
      this._chart.destroy();
      this._chart = null;
    }
  }

  _setupResizeObserver(host) {
    if (!host || typeof ResizeObserver === 'undefined' || this._observedHost === host) return;
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
    this._observedHost = host;
    this._resizeObserver = new ResizeObserver(() => {
      if (this._chart) {
        this._chart.reflow();
      }
    });
    this._resizeObserver.observe(host);
  }

  _getSortedPeriods() {
    return [...(this.periods || [])].sort((a, b) => a.periodNumber - b.periodNumber);
  }

  _buildGradesChartConfig(periods) {
    const lang = this.language;
    const categories = periods.map((p) => p.periodCode);
    const avgGradesData = [];
    const stGradeData = [];

    for (const p of periods) {
      const submitted = p.grade?.status && p.grade.status !== 'pending';
      if (!submitted || p.grade?.avgGrades === undefined || p.grade?.avgGrades === null) {
        avgGradesData.push(null);
        stGradeData.push(null);
      } else {
        avgGradesData.push(Number(p.grade.avgGrades));
        stGradeData.push(
          p.grade?.stGrade !== undefined && p.grade?.stGrade !== null ? Number(p.grade.stGrade) : null
        );
      }
    }

    return {
      chart: {
        type: 'line',
        backgroundColor: 'transparent',
        style: {
          fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
        spacing: [12, 10, 8, 6],
      },
      title: { text: null },
      credits: { enabled: false },
      xAxis: {
        categories,
        lineColor: '#e6e8ef',
        tickColor: '#e6e8ef',
        labels: {
          style: {
            color: '#566a7f',
            fontSize: '12px',
            fontWeight: '600',
          },
        },
      },
      yAxis: [
        {
          min: 0,
          softMax: 4,
          gridLineColor: '#eef1f5',
          gridLineDashStyle: 'Dash',
          title: {
            text: t('home.charts.avgGradesAxis'),
            style: {
              color: '#d97706',
              fontSize: '11px',
              fontWeight: '700',
            },
          },
          labels: {
            formatter: function () {
              return formatNumber(this.value, { decimals: 2, lang });
            },
            style: {
              color: '#b45309',
              fontSize: '11px',
              fontFamily: "'JetBrains Mono', monospace",
            },
          },
        },
        {
          min: 0,
          max: 100,
          tickInterval: 25,
          opposite: true,
          gridLineWidth: 0,
          title: {
            text: t('home.charts.stGradeAxis'),
            style: {
              color: '#2563eb',
              fontSize: '11px',
              fontWeight: '700',
            },
          },
          labels: {
            formatter: function () {
              return formatNumber(this.value, { decimals: 0, lang });
            },
            style: {
              color: '#2563eb',
              fontSize: '11px',
              fontFamily: "'JetBrains Mono', monospace",
            },
          },
        },
      ],
      legend: {
        align: 'left',
        verticalAlign: 'top',
        itemStyle: {
          color: '#566a7f',
          fontSize: '12px',
          fontWeight: '600',
        },
        itemHoverStyle: {
          color: '#384551',
        },
      },
      tooltip: {
        shared: true,
        useHTML: true,
        backgroundColor: '#ffffff',
        borderColor: '#e6e8ef',
        borderRadius: 8,
        shadow: {
          color: 'rgba(67, 89, 113, 0.14)',
          offsetX: 0,
          offsetY: 4,
          width: 12,
        },
        formatter: function () {
          const idx = this.points?.[0]?.point?.index ?? 0;
          const period = periods[idx];
          const isSubmitted = period?.grade?.status && period.grade.status !== 'pending';
          const rangeText = `${formatDate(period?.startDate, { lang })} – ${formatDate(period?.endDate, { lang })}`;
          const header = `<div style="font-weight:700;color:#384551;margin-bottom:4px;">${escapeHtml(this.x)} <span style="font-weight:500;color:#8592a3;font-size:11px;">(${escapeHtml(rangeText)})</span></div>`;
          if (!isSubmitted) {
            return `${header}<div style="color:#8592a3;font-size:12px;">${escapeHtml(t('home.charts.pendingValue'))}</div>`;
          }
          const avg = formatNumber(period.grade.avgGrades, { decimals: 2, lang });
          const stGrade = formatNumber(period.grade.stGrade, { decimals: 2, lang });
          const mmp = formatNumber(period.grade.percentMmp, { decimals: 2, suffix: '%', lang });
          return `${header}
            <div style="font-size:12px;color:#566a7f;line-height:1.6;">
              <div><span style="color:#d97706;">●</span> ${escapeHtml(t('home.charts.avgGradeSeries'))}: <strong style="font-family:'JetBrains Mono',monospace;color:#384551;">${avg}</strong></div>
              <div><span style="color:#2563eb;">●</span> ${escapeHtml(t('home.charts.stGradeSeries'))}: <strong style="font-family:'JetBrains Mono',monospace;color:#384551;">${stGrade}</strong></div>
              <div>${escapeHtml(t('home.charts.percentMmpLabel'))}: <strong style="font-family:'JetBrains Mono',monospace;color:#16a34a;">${mmp}</strong></div>
            </div>`;
        },
      },
      plotOptions: {
        line: {
          connectNulls: false,
        },
        series: {
          animation: { duration: 350 },
        },
      },
      series: [
        {
          name: t('home.charts.avgGradeSeries'),
          yAxis: 0,
          data: avgGradesData,
          color: '#d97706',
          lineWidth: 3,
          marker: {
            enabled: true,
            radius: 5,
            fillColor: '#ffffff',
            lineWidth: 2.5,
            lineColor: '#d97706',
          },
        },
        {
          name: t('home.charts.stGradeSeries'),
          yAxis: 1,
          data: stGradeData,
          color: '#2563eb',
          lineWidth: 2.5,
          marker: {
            enabled: true,
            symbol: 'diamond',
            radius: 5,
            fillColor: '#ffffff',
            lineWidth: 2,
            lineColor: '#2563eb',
          },
        },
      ],
    };
  }

  _buildCostsChartConfig(periods) {
    const lang = this.language;
    const categories = periods.map((p) => p.periodCode);
    const totalData = [];
    const schoolData = [];
    const otherData = [];

    for (const p of periods) {
      const submitted = p.costs?.status && p.costs.status !== 'pending';
      if (!submitted) {
        totalData.push(null);
        schoolData.push(null);
        otherData.push(null);
      } else {
        totalData.push(Number(p.costs.totalUsd || 0));
        schoolData.push(Number(p.costs.schoolCostTotal || 0));
        otherData.push(Number(p.costs.otherCostsTotal || 0));
      }
    }

    const capPerPeriod = Number(this.student?.mmpPerPeriod || 25000);
    const capData = periods.map(() => capPerPeriod);

    return {
      chart: {
        type: 'line',
        backgroundColor: 'transparent',
        style: {
          fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
        spacing: [12, 10, 8, 6],
      },
      title: { text: null },
      credits: { enabled: false },
      xAxis: {
        categories,
        lineColor: '#e6e8ef',
        tickColor: '#e6e8ef',
        labels: {
          style: {
            color: '#566a7f',
            fontSize: '12px',
            fontWeight: '600',
          },
        },
      },
      yAxis: {
        min: 0,
        gridLineColor: '#eef1f5',
        gridLineDashStyle: 'Dash',
        title: {
          text: t('home.charts.usdAxis'),
          style: {
            color: '#8592a3',
            fontSize: '11px',
            fontWeight: '600',
          },
        },
        labels: {
          formatter: function () {
            if (this.value >= 1000) {
              return formatNumber(this.value / 1000, {
                decimals: this.value % 1000 === 0 ? 0 : 1,
                prefix: '$',
                suffix: 'k',
                lang,
              });
            }
            return formatNumber(this.value, { decimals: 0, prefix: '$', lang });
          },
          style: {
            color: '#566a7f',
            fontSize: '11px',
            fontFamily: "'JetBrains Mono', monospace",
          },
        },
      },
      legend: {
        align: 'left',
        verticalAlign: 'top',
        itemStyle: {
          color: '#566a7f',
          fontSize: '12px',
          fontWeight: '600',
        },
        itemHoverStyle: {
          color: '#384551',
        },
      },
      tooltip: {
        shared: true,
        useHTML: true,
        backgroundColor: '#ffffff',
        borderColor: '#e6e8ef',
        borderRadius: 8,
        shadow: {
          color: 'rgba(67, 89, 113, 0.14)',
          offsetX: 0,
          offsetY: 4,
          width: 12,
        },
        formatter: function () {
          const idx = this.points?.[0]?.point?.index ?? 0;
          const period = periods[idx];
          const isSubmitted = period?.costs?.status && period.costs.status !== 'pending';
          const rangeText = `${formatDate(period?.startDate, { lang })} – ${formatDate(period?.endDate, { lang })}`;
          const header = `<div style="font-weight:700;color:#384551;margin-bottom:4px;">${escapeHtml(this.x)} <span style="font-weight:500;color:#8592a3;font-size:11px;">(${escapeHtml(rangeText)})</span></div>`;
          if (!isSubmitted) {
            return `${header}<div style="color:#8592a3;font-size:12px;">${escapeHtml(t('home.charts.pendingValue'))}</div>`;
          }
          const fmt = (n) => formatNumber(n || 0, { prefix: '$', lang });
          return `${header}
            <div style="font-size:12px;color:#566a7f;line-height:1.6;">
              <div><span style="color:#d97706;">●</span> ${escapeHtml(t('home.charts.totalCostSeries'))}: <strong style="font-family:'JetBrains Mono',monospace;color:#384551;">${fmt(period.costs.totalUsd)}</strong></div>
              <div><span style="color:#2563eb;">●</span> ${escapeHtml(t('home.charts.educationCostSeries'))}: <strong style="font-family:'JetBrains Mono',monospace;color:#384551;">${fmt(period.costs.schoolCostTotal)}</strong></div>
              <div><span style="color:#64748b;">●</span> ${escapeHtml(t('home.charts.otherCostSeries'))}: <strong style="font-family:'JetBrains Mono',monospace;color:#384551;">${fmt(period.costs.otherCostsTotal)}</strong></div>
            </div>`;
        },
      },
      plotOptions: {
        line: {
          connectNulls: false,
        },
        series: {
          animation: { duration: 350 },
        },
      },
      series: [
        {
          name: t('home.charts.totalCostSeries'),
          data: totalData,
          color: '#d97706',
          lineWidth: 3,
          marker: {
            enabled: true,
            radius: 5,
            fillColor: '#ffffff',
            lineWidth: 2.5,
            lineColor: '#d97706',
          },
        },
        {
          name: t('home.charts.educationCostSeries'),
          data: schoolData,
          color: '#2563eb',
          lineWidth: 2,
          marker: {
            enabled: true,
            radius: 4,
            fillColor: '#ffffff',
            lineWidth: 2,
            lineColor: '#2563eb',
          },
        },
        {
          name: t('home.charts.otherCostSeries'),
          data: otherData,
          color: '#64748b',
          lineWidth: 2,
          marker: {
            enabled: true,
            radius: 4,
            fillColor: '#ffffff',
            lineWidth: 2,
            lineColor: '#64748b',
          },
        },
        {
          name: t('home.charts.mmpCapSeries'),
          data: capData,
          color: '#dc2626',
          dashStyle: 'ShortDash',
          lineWidth: 1.5,
          marker: { enabled: false },
          enableMouseTracking: false,
        },
      ],
    };
  }

  _buildPaymentsChartConfig(periods) {
    const lang = this.language;
    const categories = periods.map((p) => p.periodCode);
    const payoutData = [];
    const awardedData = [];

    for (const p of periods) {
      const paymentDone = p.payment?.status && p.payment.status !== 'pending';
      const gradeSubmitted = p.grade?.status && p.grade.status !== 'pending';

      payoutData.push(paymentDone ? Number(p.payment.payoutUsd || 0) : null);
      awardedData.push(
        gradeSubmitted && p.grade?.scholarshipAmount !== undefined && p.grade?.scholarshipAmount !== null
          ? Number(p.grade.scholarshipAmount)
          : null
      );
    }

    const capPerPeriod = Number(this.student?.mmpPerPeriod || 25000);
    const capData = periods.map((p) => Number(p.mmpPerPeriod || capPerPeriod));

    return {
      chart: {
        type: 'line',
        backgroundColor: 'transparent',
        style: {
          fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
        spacing: [12, 10, 8, 6],
      },
      title: { text: null },
      credits: { enabled: false },
      xAxis: {
        categories,
        lineColor: '#e6e8ef',
        tickColor: '#e6e8ef',
        labels: {
          style: {
            color: '#566a7f',
            fontSize: '12px',
            fontWeight: '600',
          },
        },
      },
      yAxis: {
        min: 0,
        gridLineColor: '#eef1f5',
        gridLineDashStyle: 'Dash',
        title: {
          text: t('home.charts.usdAxis'),
          style: {
            color: '#8592a3',
            fontSize: '11px',
            fontWeight: '600',
          },
        },
        labels: {
          formatter: function () {
            if (this.value >= 1000) {
              return formatNumber(this.value / 1000, {
                decimals: this.value % 1000 === 0 ? 0 : 1,
                prefix: '$',
                suffix: 'k',
                lang,
              });
            }
            return formatNumber(this.value, { decimals: 0, prefix: '$', lang });
          },
          style: {
            color: '#566a7f',
            fontSize: '11px',
            fontFamily: "'JetBrains Mono', monospace",
          },
        },
      },
      legend: {
        align: 'left',
        verticalAlign: 'top',
        itemStyle: {
          color: '#566a7f',
          fontSize: '12px',
          fontWeight: '600',
        },
        itemHoverStyle: {
          color: '#384551',
        },
      },
      tooltip: {
        shared: true,
        useHTML: true,
        backgroundColor: '#ffffff',
        borderColor: '#e6e8ef',
        borderRadius: 8,
        shadow: {
          color: 'rgba(67, 89, 113, 0.14)',
          offsetX: 0,
          offsetY: 4,
          width: 12,
        },
        formatter: function () {
          const idx = this.points?.[0]?.point?.index ?? 0;
          const period = periods[idx];
          const paymentDone = period?.payment?.status && period.payment.status !== 'pending';
          const gradeSubmitted = period?.grade?.status && period.grade.status !== 'pending';
          const rangeText = `${formatDate(period?.startDate, { lang })} – ${formatDate(period?.endDate, { lang })}`;
          const header = `<div style="font-weight:700;color:#384551;margin-bottom:4px;">${escapeHtml(this.x)} <span style="font-weight:500;color:#8592a3;font-size:11px;">(${escapeHtml(rangeText)})</span></div>`;
          if (!paymentDone && !gradeSubmitted) {
            return `${header}<div style="color:#8592a3;font-size:12px;">${escapeHtml(t('home.charts.pendingPaymentValue'))}</div>`;
          }
          const fmt = (n) => formatNumber(n || 0, { prefix: '$', lang });
          const lines = [];
          if (paymentDone) {
            lines.push(
              `<div><span style="color:#16a34a;">●</span> ${escapeHtml(t('home.charts.payoutSeries'))}: <strong style="font-family:'JetBrains Mono',monospace;color:#384551;">${fmt(period.payment.payoutUsd)}</strong></div>`
            );
          } else {
            lines.push(
              `<div><span style="color:#16a34a;">●</span> ${escapeHtml(t('home.charts.payoutSeries'))}: <span style="color:#8592a3;">${escapeHtml(t('home.charts.pendingPaymentValue'))}</span></div>`
            );
          }
          if (gradeSubmitted && period.grade?.scholarshipAmount !== undefined) {
            lines.push(
              `<div><span style="color:#2563eb;">●</span> ${escapeHtml(t('home.charts.awardedSeries'))}: <strong style="font-family:'JetBrains Mono',monospace;color:#384551;">${fmt(period.grade.scholarshipAmount)}</strong></div>`
            );
          }
          if (paymentDone && period.payment?.date) {
            lines.push(
              `<div>${escapeHtml(t('history.fields.date'))}: <strong style="font-family:'JetBrains Mono',monospace;color:#384551;">${escapeHtml(formatDate(period.payment.date, { lang }))}</strong></div>`
            );
          }
          return `${header}<div style="font-size:12px;color:#566a7f;line-height:1.6;">${lines.join('')}</div>`;
        },
      },
      plotOptions: {
        line: {
          connectNulls: false,
        },
        series: {
          animation: { duration: 350 },
        },
      },
      series: [
        {
          name: t('home.charts.payoutSeries'),
          data: payoutData,
          color: '#16a34a',
          lineWidth: 3,
          marker: {
            enabled: true,
            radius: 5,
            fillColor: '#ffffff',
            lineWidth: 2.5,
            lineColor: '#16a34a',
          },
        },
        {
          name: t('home.charts.awardedSeries'),
          data: awardedData,
          color: '#2563eb',
          lineWidth: 2,
          marker: {
            enabled: true,
            symbol: 'diamond',
            radius: 4.5,
            fillColor: '#ffffff',
            lineWidth: 2,
            lineColor: '#2563eb',
          },
        },
        {
          name: t('home.charts.mmpCapSeries'),
          data: capData,
          color: '#dc2626',
          dashStyle: 'ShortDash',
          lineWidth: 1.5,
          marker: { enabled: false },
          enableMouseTracking: false,
        },
      ],
    };
  }

  _renderChart() {
    const container = this.querySelector(`#${this._containerId}`);
    if (!container) return;

    this._setupResizeObserver(container);

    const periods = this._getSortedPeriods();
    if (!periods.length || typeof window.Highcharts === 'undefined') {
      return;
    }

    let config;
    if (this.variant === 'costs') {
      config = this._buildCostsChartConfig(periods);
    } else if (this.variant === 'payments') {
      config = this._buildPaymentsChartConfig(periods);
    } else {
      config = this._buildGradesChartConfig(periods);
    }

    if (this._chart) {
      this._chart.destroy();
      this._chart = null;
    }
    this._chart = window.Highcharts.chart(container, config);
  }

  render() {
    const periods = this._getSortedPeriods();
    if (!periods.length) {
      return html`
        <div class="smf-chart-host d-flex align-items-center justify-content-center text-muted small">
          ${t('home.charts.noData')}
        </div>
      `;
    }
    return html`<div id="${this._containerId}" class="smf-chart-host"></div>`;
  }
}

customElements.define('smf-evolution-chart', SmfEvolutionChart);
