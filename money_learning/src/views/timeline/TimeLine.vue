<template>
  <div class="coin-comparison-app">
    <header class="app-header">
      <div class="header-content">
        <h1 class="app-title">
          <i class="coin-icon"></i>中国古代15种经典钱币多维度对比分析
        </h1>
        <p class="app-desc">
          支持15种钱币的外形尺寸、材质成分、历史年代等多维度对比，培养比较分析能力
        </p>
      </div>
    </header>

    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>正在加载钱币数据...</p>
      </div>
    </div>

    <!-- 错误提示 -->
    <div v-if="loadError" class="error-banner">
      <span class="error-icon">⚠️</span>
      <span class="error-message">{{ loadError }}</span>
      <button class="error-retry" @click="loadCoinsData">重试</button>
    </div>

    <!-- 主内容区 -->
    <main class="app-main" v-if="!isLoading">
      <section class="selection-panel">
        <div class="panel-header">
          <h2 class="panel-title">选择对比钱币（最多6种）</h2>
          <p class="panel-tip">数据来源：中国钱币博物馆权威资料</p>
        </div>
        <div class="coin-selector">
          <div
            v-for="coin in allCoins"
            :key="coin.id"
            class="coin-item"
            :class="{ 'selected': selectedCoins.includes(coin.id) }"
            @click="toggleCoinSelection(coin.id)"
          >
            <div class="coin-checkbox">
              <i class="check-icon" v-if="selectedCoins.includes(coin.id)">✓</i>
            </div>
            <div class="coin-info">
              <h3 class="coin-name">{{ coin.name }}</h3>
              <p class="coin-dynasty">{{ coin.dynasty }}</p>
            </div>
            <div class="coin-preview" :style="{ backgroundColor: coin.color }"></div>
          </div>
        </div>
        <div class="selection-actions">
          <button class="compare-btn" @click="generateComparison" :disabled="selectedCoins.length < 2">
            生成对比报告
          </button>
          <button class="reset-btn" @click="resetSelection">重置选择</button>
        </div>
      </section>

      <section class="comparison-results" v-if="showResults">
        <div class="results-overview">
          <h2 class="overview-title">
            对比结果：{{ selectedCoinsData.map(c => c.name).join(' vs ') }}
          </h2>
          <div class="key-metrics">
            <div class="metric-item">
              <span class="metric-label">年代跨度</span>
              <span class="metric-value">{{ `${minYear} - ${maxYear}` }}年</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">最大直径差异</span>
              <span class="metric-value">{{ maxDiameterDiff }}mm</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">主要材质类型</span>
              <span class="metric-value">{{ uniqueMaterials.join('、') }}</span>
            </div>
          </div>
        </div>

        <div class="charts-container">
          <div class="chart-item radar-chart">
            <h3 class="chart-title">钱币核心属性评分对比</h3>
            <p class="chart-desc">1-10分评分，越高代表该维度表现越突出</p>
            <div class="chart-wrapper" ref="radarChartRef"></div>
          </div>
          <div class="chart-item bar-chart size-chart">
            <h3 class="chart-title">外形尺寸对比（单位：mm）</h3>
            <div class="chart-wrapper" ref="sizeChartRef"></div>
          </div>
          <div class="chart-item bar-chart year-chart">
            <h3 class="chart-title">历史年代与流通时长对比</h3>
            <div class="chart-wrapper" ref="yearChartRef"></div>
          </div>
          <div class="chart-item pie-chart">
            <h3 class="chart-title">材质成分对比</h3>
            <div class="chart-wrapper" ref="materialChartRef"></div>
          </div>
        </div>

        <div class="details-table-container">
          <h3 class="table-title">详细参数对比表</h3>
          <div class="table-wrapper">
            <table class="comparison-table">
              <thead>
                <tr>
                  <th>对比维度</th>
                  <th v-for="coin in selectedCoinsData" :key="coin.id" :style="{ backgroundColor: coin.color + '20' }">
                    {{ coin.name }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="dimension">流通年代</td>
                  <td v-for="coin in selectedCoinsData" :key="coin.id + 'year'">{{ coin.dynasty }}</td>
                </tr>
                <tr>
                  <td class="dimension">外形特征</td>
                  <td v-for="coin in selectedCoinsData" :key="coin.id + 'shape'">{{ coin.shape }}</td>
                </tr>
                <tr>
                  <td class="dimension">主要材质</td>
                  <td v-for="coin in selectedCoinsData" :key="coin.id + 'material'">{{ coin.mainMaterial }}</td>
                </tr>
                <tr>
                  <td class="dimension">铸造工艺</td>
                  <td v-for="coin in selectedCoinsData" :key="coin.id + 'tech'">{{ coin.castingTech }}</td>
                </tr>
                <tr>
                  <td class="dimension">钱文书法</td>
                  <td v-for="coin in selectedCoinsData" :key="coin.id + 'calligraphy'">{{ coin.calligraphy }}</td>
                </tr>
                <tr>
                  <td class="dimension">历史意义</td>
                  <td v-for="coin in selectedCoinsData" :key="coin.id + 'significance'">{{ coin.significance }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="analysis-conclusion">
          <h3 class="conclusion-title">对比分析结论</h3>
          <div class="conclusion-content">
            <p>{{ analysisText }}</p>
          </div>
        </div>
      </section>

      <div class="empty-state" v-else>
        <div class="empty-icon">📊</div>
        <h3 class="empty-title">请至少选择2种钱币进行对比</h3>
        <p class="empty-desc">从左侧列表中选择您想对比的钱币，最多可同时对比6种</p>
      </div>
    </main>

    <footer class="app-footer">
      <p>中国古代钱币文化数字化研究项目 © 2023</p>
      <p>数据来源：中国钱币博物馆 | 考古研究所 | 历史文献整理</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { fetchAllCoins, fetchComparisonData } from '@/services/coinService';

const isLoading = ref(false);
const loadError = ref(null);
const allCoins = ref([]);

const loadCoinsData = async () => {
  try {
    isLoading.value = true;
    loadError.value = null;
    const data = await fetchAllCoins();
    allCoins.value = data;
  } catch (error) {
    loadError.value = error.message || '加载数据失败，请刷新重试';
    console.error('加载钱币数据失败:', error);
  } finally {
    isLoading.value = false;
  }
};

const selectedCoins = ref([]);
const selectedCoinsData = ref([]);
const showResults = ref(false);
const analysisText = ref('');
const minYear = ref(0);
const maxYear = ref(0);
const maxDiameterDiff = ref(0);
const uniqueMaterials = ref([]);

let radarChart = null;
let sizeChart = null;
let yearChart = null;
let materialChart = null;

const radarChartRef = ref(null);
const sizeChartRef = ref(null);
const yearChartRef = ref(null);
const materialChartRef = ref(null);

const toggleCoinSelection = (coinId) => {
  if (selectedCoins.value.includes(coinId)) {
    selectedCoins.value = selectedCoins.value.filter(id => id !== coinId);
  } else {
    if (selectedCoins.value.length < 6) selectedCoins.value.push(coinId);
  }
};

const resetSelection = () => {
  selectedCoins.value = [];
  showResults.value = false;
  destroyCharts();
};

const generateComparison = async () => {
  try {
    // 通过 mock API 获取对比数据
    const result = await fetchComparisonData(selectedCoins.value);
    selectedCoinsData.value = result.coins;

    // 使用 API 返回的统计摘要
    const { summary } = result;
    minYear.value = summary.minYear;
    maxYear.value = summary.maxYear;
    maxDiameterDiff.value = summary.maxDiameterDiff;
    uniqueMaterials.value = summary.uniqueMaterials;

    // 生成分析文本（基于 API 返回的摘要数据）
    generateAnalysisText(summary);

    showResults.value = true;
    setTimeout(() => { renderCharts(); }, 0);
  } catch (error) {
    console.error('获取对比数据失败:', error);
  }
};

// calculateKeyMetrics 已由 fetchComparisonData 的 summary 替代

// 生成分析结论文本（基于 API 返回的 summary）
const generateAnalysisText = (summary) => {
  if (selectedCoinsData.value.length < 2) return;

  let text = '';

  const earliestCoin = selectedCoinsData.value.reduce((p, c) => p.yearStart < c.yearStart ? p : c);
  const latestCoin = selectedCoinsData.value.reduce((p, c) => p.yearStart > c.yearStart ? p : c);

  const hasPaperCoins = selectedCoinsData.value.some(c => c.mainMaterial.includes('纸'));
  const hasSilverCoins = selectedCoinsData.value.some(c => c.mainMaterial.includes('银'));
  const hasBrassCoins = selectedCoinsData.value.some(c => c.mainMaterial.includes('黄铜'));
  const hasSquareHole = selectedCoinsData.value.some(c => c.shape.includes('方孔'));
  const hasPaperForm = selectedCoinsData.value.some(c => c.shape.includes('纸币'));
  const hasMachineMade = selectedCoinsData.value.some(c => c.castingTech.includes('机器'));

  text += `本次对比的${selectedCoinsData.value.length}种钱币跨越了约${summary.yearSpan}年历史，其中年代最早的是${earliestCoin.name}（${earliestCoin.dynasty}），最晚的是${latestCoin.name}（${latestCoin.dynasty}）。`;

  if (hasPaperCoins && hasSilverCoins) {
    text += ` 从材质演变来看，包含了从金属货币到纸币再到贵金属货币的完整发展脉络，体现了中国古代货币体系的多样性。`;
  } else if (hasBrassCoins) {
    text += ` 其中${selectedCoinsData.value.filter(c => c.mainMaterial.includes('黄铜')).map(c => c.name).join('、')}采用黄铜铸造，标志着中国古代冶金技术的进步。`;
  }

  if (hasSquareHole && hasPaperForm && hasMachineMade) {
    text += ` 形制上从圆形方孔钱到纸币，再到近代机制无孔币，反映了货币形态随社会发展的适应性变革。`;
  } else if (hasMachineMade) {
    text += ` 特别是${selectedCoinsData.value.filter(c => c.castingTech.includes('机器')).map(c => c.name).join('、')}采用机器冲压工艺，是中国货币近代化的重要标志。`;
  }

  const { mostImportant } = summary;
  text += ` 在历史重要性方面，${mostImportant.name}得分最高，其${mostImportant.significance}的特点对中国货币发展影响深远。`;

  analysisText.value = text;
};

const renderCharts = () => {
  renderRadarChart();
  renderSizeChart();
  renderYearChart();
  renderMaterialChart();
};

const renderRadarChart = () => {
  if (!radarChartRef.value) return;
  if (radarChart) radarChart.dispose();
  radarChart = echarts.init(radarChartRef.value);
  const indicators = Object.keys(selectedCoinsData.value[0].scores).map(key => ({ name: key, max: 10 }));
  const seriesData = selectedCoinsData.value.map(coin => ({
    name: coin.name,
    value: Object.values(coin.scores),
    itemStyle: { color: coin.color },
    lineStyle: { color: coin.color }
  }));
  radarChart.setOption({
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item' },
    legend: {
      top: 0, textStyle: { fontSize: 12 },
      formatter: (name) => { const coin = selectedCoinsData.value.find(c => c.name === name); return `${name}（${coin.dynasty}）`; }
    },
    radar: {
      indicator: indicators,
      splitArea: { areaStyle: { color: ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.2)'] } },
      axisLine: { lineStyle: { color: '#999' } },
      splitLine: { lineStyle: { color: '#ddd' } }
    },
    series: [{ type: 'radar', symbolSize: 6, lineStyle: { width: 2 }, areaStyle: { opacity: 0.2 }, data: seriesData }]
  });
};

const renderSizeChart = () => {
  if (!sizeChartRef.value) return;
  if (sizeChart) sizeChart.dispose();
  sizeChart = echarts.init(sizeChartRef.value);
  const names = selectedCoinsData.value.map(c => c.name);
  const diameters = selectedCoinsData.value.map(c => c.diameter);
  const thicknesses = selectedCoinsData.value.map(c => c.thickness);
  const colors = selectedCoinsData.value.map(c => c.color);
  sizeChart.setOption({
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['直径/长度 (mm)', '厚度 (mm)'], top: 0 },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: names, axisLabel: { rotate: 30, interval: 0 } },
    yAxis: { type: 'value', name: '尺寸 (mm)' },
    series: [
      { name: '直径/长度 (mm)', type: 'bar', data: diameters, itemStyle: { color: (p) => colors[p.dataIndex] }, emphasis: { focus: 'series' } },
      { name: '厚度 (mm)', type: 'bar', data: thicknesses, itemStyle: { color: (p) => colors[p.dataIndex] + '80' }, emphasis: { focus: 'series' } }
    ]
  });
};

const renderYearChart = () => {
  if (!yearChartRef.value) return;
  if (yearChart) yearChart.dispose();
  yearChart = echarts.init(yearChartRef.value);
  const names = selectedCoinsData.value.map(c => c.name);
  const startYears = selectedCoinsData.value.map(c => c.yearStart);
  const circulationYears = selectedCoinsData.value.map(c => c.circulationYears);
  const colors = selectedCoinsData.value.map(c => c.color);
  yearChart.setOption({
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['起始年代', '流通时长 (年)'], top: 0 },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: names, axisLabel: { rotate: 30, interval: 0 } },
    yAxis: [
      { type: 'value', name: '年代', position: 'left', axisLine: { show: true, lineStyle: { color: '#333' } } },
      { type: 'value', name: '流通时长 (年)', position: 'right', axisLine: { show: true, lineStyle: { color: '#666' } }, splitLine: { show: false } }
    ],
    series: [
      { name: '起始年代', type: 'bar', data: startYears, itemStyle: { color: (p) => colors[p.dataIndex] }, emphasis: { focus: 'series' } },
      { name: '流通时长 (年)', type: 'line', yAxisIndex: 1, data: circulationYears, symbol: 'circle', symbolSize: 8, lineStyle: { width: 3 }, itemStyle: { color: (p) => colors[p.dataIndex] }, emphasis: { focus: 'series' } }
    ]
  });
};

const renderMaterialChart = () => {
  if (!materialChartRef.value) return;
  if (materialChart) materialChart.dispose();
  materialChart = echarts.init(materialChartRef.value);
  function lightenColor(color, percent) {
    let R = Math.min(255, parseInt(color.slice(1,3),16) + (255 - parseInt(color.slice(1,3),16)) * percent / 100);
    let G = Math.min(255, parseInt(color.slice(3,5),16) + (255 - parseInt(color.slice(3,5),16)) * percent / 100);
    let B = Math.min(255, parseInt(color.slice(5,7),16) + (255 - parseInt(color.slice(5,7),16)) * percent / 100);
    return `#${Math.round(R).toString(16).padStart(2,'0')}${Math.round(G).toString(16).padStart(2,'0')}${Math.round(B).toString(16).padStart(2,'0')}`;
  }
  function darkenColor(color, percent) {
    let R = Math.max(0, parseInt(color.slice(1,3),16) * (1 - percent/100));
    let G = Math.max(0, parseInt(color.slice(3,5),16) * (1 - percent/100));
    let B = Math.max(0, parseInt(color.slice(5,7),16) * (1 - percent/100));
    return `#${Math.round(R).toString(16).padStart(2,'0')}${Math.round(G).toString(16).padStart(2,'0')}${Math.round(B).toString(16).padStart(2,'0')}`;
  }
  const series = selectedCoinsData.value.map((coin, index) => {
    const composition = coin.materialComposition;
    const variants = [coin.color, lightenColor(coin.color,20), darkenColor(coin.color,20), lightenColor(coin.color,40), darkenColor(coin.color,40)];
    return {
      name: coin.name, type: 'pie',
      radius: [`${15 + index * 13}%`, `${25 + index * 13}%`],
      center: ['50%', '50%'], avoidLabelOverlap: false,
      itemStyle: { borderRadius: 4 },
      label: { show: false }, emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
      labelLine: { show: false },
      data: Object.entries(composition).map(([name, value], i) => ({ name, value, itemStyle: { color: variants[i % variants.length] } }))
    };
  });
  materialChart.setOption({
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item' },
    legend: {
      orient: 'vertical', left: 10,
      formatter: (name) => {
        const coins = selectedCoinsData.value.filter(c => Object.keys(c.materialComposition).includes(name)).map(c => c.name);
        return `${name}（${coins.join('、')}）`;
      }
    },
    series
  });
};

const destroyCharts = () => {
  if (radarChart) { radarChart.dispose(); radarChart = null; }
  if (sizeChart) { sizeChart.dispose(); sizeChart = null; }
  if (yearChart) { yearChart.dispose(); yearChart = null; }
  if (materialChart) { materialChart.dispose(); materialChart = null; }
};

const handleResize = () => {
  if (radarChart) radarChart.resize();
  if (sizeChart) sizeChart.resize();
  if (yearChart) yearChart.resize();
  if (materialChart) materialChart.resize();
};

onMounted(() => {
  loadCoinsData();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  destroyCharts();
  window.removeEventListener('resize', handleResize);
});
</script>

<style lang="scss" scoped>
.coin-comparison-app {
  width: 100%;
  min-height: 100vh;
  background-color: #f8f9fa;
  color: #333;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  position: relative;
}

// 加载状态
.loading-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(255, 255, 255, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;

  .loading-spinner {
    text-align: center;
    .spinner {
      width: 50px; height: 50px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #3498db;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }
    p { font-size: 16px; color: #666; margin: 0; }
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

// 错误提示
.error-banner {
  background-color: #fee;
  border-bottom: 2px solid #f88;
  padding: 15px 20px;
  display: flex;
  align-items: center;
  gap: 15px;

  .error-icon { font-size: 20px; flex-shrink: 0; }
  .error-message { flex-grow: 1; color: #c33; font-size: 14px; }
  .error-retry {
    padding: 6px 15px;
    background-color: #f88;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
    &:hover { background-color: #e77; }
  }
}

.app-header {
  background: linear-gradient(135deg, #2c3e50, #34495e);
  color: white;
  padding: 30px 20px;
  box-shadow: 0 3px 10px rgba(0,0,0,0.15);
  .header-content { max-width: 1400px; margin: 0 auto; }
  .app-title {
    font-size: 28px; margin: 0 0 15px 0;
    display: flex; align-items: center;
    .coin-icon { font-size: 32px; margin-right: 12px; }
  }
  .app-desc { font-size: 16px; opacity: 0.9; margin: 0; max-width: 800px; line-height: 1.6; }
}

.app-main {
  display: flex;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  gap: 20px;
  min-height: calc(100vh - 240px);
  @media (max-width: 1024px) { flex-direction: column; }
}

.selection-panel {
  width: 320px;
  background-color: white;
  border-radius: 10px;
  box-shadow: 0 2px 15px rgba(0,0,0,0.05);
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  @media (max-width: 1024px) { width: 100%; max-height: 400px; overflow-y: auto; }

  .panel-header {
    margin-bottom: 20px;
    .panel-title { font-size: 18px; margin: 0 0 8px 0; color: #2c3e50; }
    .panel-tip { font-size: 12px; color: #7f8c8d; margin: 0; }
  }

  .coin-selector {
    display: flex; flex-direction: column; gap: 10px;
    margin-bottom: 25px; flex-grow: 1;
    overflow-y: auto; max-height: 500px; padding-right: 5px;
    &::-webkit-scrollbar { width: 6px; }
    &::-webkit-scrollbar-thumb { background-color: #ddd; border-radius: 3px; }
  }

  .coin-item {
    display: flex; align-items: center;
    padding: 12px 15px;
    border: 1px solid #eee;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s;
    &:hover { border-color: #ccc; background-color: #f9f9f9; }
    &.selected { border-color: #3498db; background-color: #f0f7ff; }
    .coin-checkbox {
      width: 20px; height: 20px;
      border: 2px solid #bdc3c7;
      border-radius: 4px;
      display: flex; align-items: center; justify-content: center;
      margin-right: 12px; flex-shrink: 0;
      .check-icon { color: #3498db; font-weight: bold; font-size: 16px; }
    }
    .coin-info {
      flex-grow: 1;
      .coin-name { font-size: 16px; margin: 0 0 3px 0; color: #2c3e50; }
      .coin-dynasty { font-size: 12px; color: #7f8c8d; margin: 0; }
    }
    .coin-preview {
      width: 24px; height: 24px; border-radius: 50%;
      margin-left: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
  }

  .selection-actions {
    display: flex; gap: 10px; margin-top: 20px;
    .compare-btn {
      flex-grow: 1; padding: 10px 15px;
      background-color: #3498db; color: white;
      border: none; border-radius: 6px; font-size: 15px; cursor: pointer;
      transition: all 0.2s;
      &:hover { background-color: #2980b9; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
      &:disabled { background-color: #bdc3c7; cursor: not-allowed; box-shadow: none; }
    }
    .reset-btn {
      padding: 10px 15px; background-color: white; color: #7f8c8d;
      border: 1px solid #ddd; border-radius: 6px; font-size: 15px; cursor: pointer;
      transition: all 0.2s;
      &:hover { border-color: #bdc3c7; background-color: #f9f9f9; }
    }
  }
}

.comparison-results {
  flex-grow: 1; display: flex; flex-direction: column; gap: 20px;

  .results-overview {
    background-color: white; border-radius: 10px;
    padding: 20px; box-shadow: 0 2px 15px rgba(0,0,0,0.05);
    .overview-title { font-size: 20px; margin: 0 0 15px 0; color: #2c3e50; padding-bottom: 10px; border-bottom: 1px solid #eee; }
    .key-metrics {
      display: flex; flex-wrap: wrap; gap: 20px;
      .metric-item {
        display: flex; flex-direction: column;
        .metric-label { font-size: 13px; color: #7f8c8d; margin-bottom: 3px; }
        .metric-value { font-size: 16px; font-weight: 600; color: #2c3e50; }
      }
    }
  }

  .charts-container {
    display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px;
    @media (max-width: 1024px) { grid-template-columns: 1fr; }
    .chart-item {
      background-color: white; border-radius: 10px;
      padding: 20px; box-shadow: 0 2px 15px rgba(0,0,0,0.05);
      display: flex; flex-direction: column;
      .chart-title { font-size: 18px; margin: 0 0 8px 0; color: #2c3e50; }
      .chart-desc { font-size: 13px; color: #7f8c8d; margin: 0 0 15px 0; }
      .chart-wrapper { flex-grow: 1; height: 300px; }
    }
  }

  .details-table-container {
    background-color: white; border-radius: 10px;
    padding: 20px; box-shadow: 0 2px 15px rgba(0,0,0,0.05); overflow-x: auto;
    .table-title { font-size: 18px; margin: 0 0 15px 0; color: #2c3e50; }
    .table-wrapper { min-width: 800px; }
    .comparison-table {
      width: 100%; border-collapse: collapse;
      thead {
        background-color: #f8f9fa;
        th {
          padding: 12px 15px; text-align: left;
          border-bottom: 2px solid #eee; font-size: 14px; color: #2c3e50;
          &:first-child { background-color: #f1f5f9; min-width: 150px; }
        }
      }
      tbody {
        tr { &:hover { background-color: #f9f9f9; } }
        td {
          padding: 12px 15px; border-bottom: 1px solid #eee;
          font-size: 14px; color: #34495e;
          &.dimension { font-weight: 600; background-color: #f8fafc; }
        }
      }
    }
  }

  .analysis-conclusion {
    background-color: white; border-radius: 10px;
    padding: 20px; box-shadow: 0 2px 15px rgba(0,0,0,0.05);
    .conclusion-title { font-size: 18px; margin: 0 0 15px 0; color: #2c3e50; }
    .conclusion-content p { font-size: 15px; line-height: 1.8; color: #34495e; margin: 0; }
  }
}

.empty-state {
  flex-grow: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  background-color: white; border-radius: 10px;
  padding: 40px 20px; box-shadow: 0 2px 15px rgba(0,0,0,0.05);
  .empty-icon { font-size: 60px; margin-bottom: 20px; opacity: 0.3; }
  .empty-title { font-size: 20px; color: #2c3e50; margin: 0 0 10px 0; text-align: center; }
  .empty-desc { font-size: 15px; color: #7f8c8d; margin: 0; text-align: center; max-width: 500px; line-height: 1.6; }
}

.app-footer {
  background-color: #2c3e50; color: white;
  padding: 20px; text-align: center; margin-top: 30px;
  p { margin: 5px 0; font-size: 13px; opacity: 0.8; }
}
</style>
