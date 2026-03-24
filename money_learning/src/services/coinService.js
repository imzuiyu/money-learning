import { mockCoinData } from '@/mock/coinData';

/**
 * 模拟网络延迟
 * @param {number} ms - 延迟毫秒数
 */
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 获取所有钱币数据
 * 模拟 GET /api/coins
 * @returns {Promise<Array>} 钱币数据数组
 */
export const fetchAllCoins = async () => {
  await delay(600);
  return [...mockCoinData];
};

/**
 * 根据 ID 获取单个钱币数据
 * 模拟 GET /api/coins/:id
 * @param {number} coinId - 钱币 ID
 * @returns {Promise<Object>} 钱币数据对象
 */
export const fetchCoinById = async (coinId) => {
  await delay(300);
  const coin = mockCoinData.find(c => c.id === coinId);
  if (!coin) throw new Error(`未找到 ID 为 ${coinId} 的钱币数据`);
  return { ...coin };
};

/**
 * 批量获取指定 ID 的钱币数据
 * 模拟 POST /api/coins/batch
 * @param {number[]} coinIds - 钱币 ID 数组
 * @returns {Promise<Array>} 钱币数据数组
 */
export const fetchCoinsByIds = async (coinIds) => {
  await delay(400);
  return mockCoinData.filter(c => coinIds.includes(c.id));
};

/**
 * 按朝代关键词搜索钱币
 * 模拟 GET /api/coins/search?dynasty=xxx
 * @param {string} keyword - 朝代关键词
 * @returns {Promise<Array>} 匹配的钱币数据数组
 */
export const searchCoinsByDynasty = async (keyword) => {
  await delay(300);
  if (!keyword || !keyword.trim()) return [...mockCoinData];
  return mockCoinData.filter(c => c.dynasty.includes(keyword.trim()));
};

/**
 * 按主要材质搜索钱币
 * 模拟 GET /api/coins/search?material=xxx
 * @param {string} material - 材质关键词
 * @returns {Promise<Array>} 匹配的钱币数据数组
 */
export const searchCoinsByMaterial = async (material) => {
  await delay(300);
  if (!material || !material.trim()) return [...mockCoinData];
  return mockCoinData.filter(c => c.mainMaterial.includes(material.trim()));
};

/**
 * 按年代范围筛选钱币
 * 模拟 GET /api/coins/filter?yearFrom=xxx&yearTo=xxx
 * @param {number} yearFrom - 起始年代
 * @param {number} yearTo - 结束年代
 * @returns {Promise<Array>} 筛选后的钱币数据数组
 */
export const fetchCoinsByYearRange = async (yearFrom, yearTo) => {
  await delay(350);
  return mockCoinData.filter(c => c.yearStart >= yearFrom && c.yearEnd <= yearTo);
};

/**
 * 获取钱币整体统计信息
 * 模拟 GET /api/coins/statistics
 * @returns {Promise<Object>} 统计数据
 */
export const fetchCoinStatistics = async () => {
  await delay(400);
  const materials = [...new Set(mockCoinData.map(c => c.mainMaterial))];
  const dynastySet = [...new Set(mockCoinData.map(c => c.dynasty))];
  const allYears = mockCoinData.map(c => [c.yearStart, c.yearEnd]).flat();
  return {
    totalCoins: mockCoinData.length,
    totalDynasties: dynastySet.length,
    materials,
    timeSpan: {
      earliest: Math.min(...allYears),
      latest: Math.max(...allYears)
    },
    avgCirculationYears: Math.round(
      mockCoinData.reduce((sum, c) => sum + c.circulationYears, 0) / mockCoinData.length
    ),
    longestCirculation: mockCoinData.reduce((prev, curr) =>
      prev.circulationYears > curr.circulationYears ? prev : curr
    )
  };
};

/**
 * 获取对比分析结果（多币种）
 * 模拟 POST /api/coins/compare
 * @param {number[]} coinIds - 要对比的钱币 ID 数组（2~6个）
 * @returns {Promise<Object>} 对比分析数据
 */
export const fetchComparisonData = async (coinIds) => {
  await delay(500);
  if (!coinIds || coinIds.length < 2) throw new Error('至少需要选择2种钱币进行对比');
  if (coinIds.length > 6) throw new Error('最多支持6种钱币同时对比');

  const coins = mockCoinData.filter(c => coinIds.includes(c.id));
  const allYears = coins.map(c => [c.yearStart, c.yearEnd]).flat();
  const diameters = coins.map(c => c.diameter);

  return {
    coins,
    summary: {
      minYear: Math.min(...allYears),
      maxYear: Math.max(...allYears),
      yearSpan: Math.max(...allYears) - Math.min(...allYears),
      maxDiameterDiff: Math.max(...diameters) - Math.min(...diameters),
      uniqueMaterials: [...new Set(coins.map(c => c.mainMaterial))],
      mostImportant: coins.slice().sort((a, b) => b.scores.历史重要性 - a.scores.历史重要性)[0],
      bestCalligraphy: coins.slice().sort((a, b) => b.scores.书法艺术 - a.scores.书法艺术)[0],
      mostInnovative: coins.slice().sort((a, b) => b.scores.形制创新 - a.scores.形制创新)[0]
    }
  };
};
