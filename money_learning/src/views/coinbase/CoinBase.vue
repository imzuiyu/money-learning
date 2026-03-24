<template>
  <div class="coin-knowledge-graph">
    <!-- 头部导航 -->
    <div class="graph-header">
      <h2 class="header-title">
        中国古代15种经典钱币关联知识图谱
      </h2>
      <div class="header-controls">
        <!-- 关联类型筛选 -->
        <div class="filter-group">
          <label class="filter-label">关联类型：</label>
          <div class="filter-options">
            <label class="option-item">
              <input 
                type="checkbox" 
                v-model="selectedTypes" 
                value="因果关系" 
                @change="updateGraph"
              >
              <span class="type-tag type-cause">因果关系</span>
            </label>
            <label class="option-item">
              <input 
                type="checkbox" 
                v-model="selectedTypes" 
                value="技术支撑" 
                @change="updateGraph"
              >
              <span class="type-tag type-tech">技术支撑</span>
            </label>
            <label class="option-item">
              <input 
                type="checkbox" 
                v-model="selectedTypes" 
                value="文化关联" 
                @change="updateGraph"
              >
              <span class="type-tag type-culture">文化关联</span>
            </label>
          </div>
        </div>
        <!-- 时间顺序切换按钮 -->
        <button class="sort-btn" @click="sortNodesByTime">按时间顺序排列</button>
        <!-- 重置视图按钮 -->
        <button class="reset-btn" @click="resetGraph">重置视图</button>
      </div>
    </div>

    <!-- 图例说明 -->
    <div class="graph-legend">
      <div class="legend-item">
        <span class="legend-dot dot-coin"></span>
        <span class="legend-text">钱币节点（15种，按时间排序）</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot dot-event"></span>
        <span class="legend-text">历史事件</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot dot-tech"></span>
        <span class="legend-text">工艺技术</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot dot-culture"></span>
        <span class="legend-text">文化艺术</span>
      </div>
      <div class="legend-item">
        <span class="legend-line line-cause"></span>
        <span class="legend-text">因果关系（红色实线）</span>
      </div>
      <div class="legend-item">
        <span class="legend-line line-tech"></span>
        <span class="legend-text">技术支撑（紫色虚线）</span>
      </div>
      <div class="legend-item">
        <span class="legend-line line-culture"></span>
        <span class="legend-text">文化关联（橙色虚线）</span>
      </div>
    </div>

    <!-- 图谱容器外层（添加横向滚动容器） -->
    <div class="graph-scroll-container">
      <!-- 图谱容器 -->
      <div class="graph-container" ref="graphRef"></div>
    </div>

    <!-- 底部时间轴提示 -->
    <div class="time-axis-tip">
      <p class="tip-title">钱币时间顺序（从左至右）：</p>
      <p class="tip-coins">
        贝币 → 布币 → 刀币 → 圜钱 → 秦半两 → 汉五铢 → 新莽货布 → 开元通宝 → 北宋交子 → 大观通宝 → 至元宝钞 → 洪武通宝 → 永乐通宝 → 康熙通宝 → 光绪元宝
      </p>
    </div>

    <!-- 底部操作提示 -->
    <div class="graph-footer">
      <p class="footer-text">
        操作说明：1. 点击节点查看详情 2. 拖动画布调整视图（时间排序时可横向拖动滚动） 3. 滚动鼠标缩放 4. 筛选关联类型聚焦内容 5. 按时间排序按钮可快速定位钱币顺序
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, reactive } from 'vue';
import * as echarts from 'echarts';

// 1. 核心数据
const graphData = reactive({
  // 节点数据（钱币按时间顺序：商代→清代，15种；关联节点配套补充）
  nodes: [
    // 1. 商代：贝币
    {
      id: 1,
      name: "商代贝币",
      type: "coin",
      dynasty: "商代（约公元前1600年-前1046年）",
      yearSort: -1600, // 时间排序依据（负为公元前）
      desc: "中国最早的货币形式，以天然海贝为主，后期出现骨贝、石贝、铜贝（世界最早金属铸币），用于商品交换，象征财富。",
      color: "#FF6B35", // 鲜艳橙色，突出显示
      symbolSize: 80 // 钱币节点增大至80px
    },
    // 2. 西周晚期-春秋：布币（空首布）
    {
      id: 2,
      name: "西周-春秋布币",
      type: "coin",
      dynasty: "西周晚期-春秋（约公元前8世纪-前5世纪）",
      yearSort: -800,
      desc: "由农具“镈”演变，铲形中空（空首），首部有孔，足部分尖足、方足，流通于中原农耕地区，币面后期出现简单符号。",
      color: "#FFD23F", // 亮黄色
      symbolSize: 80
    },
    // 3. 春秋晚期-战国：刀币（齐刀）
    {
      id: 3,
      name: "春秋-战国刀币",
      type: "coin",
      dynasty: "春秋晚期-战国（约公元前7世纪-前221年）",
      yearSort: -700,
      desc: "刀形货币，刀刃弯曲、刀柄有环，分齐刀（厚重精美，铭文“齐法化”）、燕刀（轻薄“明刀”），流通于北方齐、燕等国。",
      color: "#36AE7C", // 鲜绿色
      symbolSize: 80
    },
    // 4. 战国中期：圜钱（垣字钱）
    {
      id: 4,
      name: "战国圜钱",
      type: "coin",
      dynasty: "战国中期（约公元前4世纪-前221年）",
      yearSort: -400,
      desc: "圆形圆孔，直径3-4厘米，币面铸地名（如“垣”），源于魏国，后传至秦、赵，形制简洁便于携带，为圆形方孔钱奠基。",
      color: "#1874CD", // 亮蓝色
      symbolSize: 80
    },
    // 5. 秦朝：秦半两
    {
      id: 5,
      name: "秦朝半两钱",
      type: "coin",
      dynasty: "秦朝（公元前221年-前207年）",
      yearSort: -221,
      desc: "秦始皇统一六国后推行，圆形方孔，钱文“半两”为李斯小篆，重约8克，废除六国异形货币，实现“钱同币”，确立千年货币形制。",
      color: "#7209B7", // 深紫色
      symbolSize: 80
    },
    // 6. 西汉-隋：汉五铢
    {
      id: 6,
      name: "西汉-隋五铢钱",
      type: "coin",
      dynasty: "西汉-隋（公元前118年-公元621年）",
      yearSort: -118,
      desc: "汉武帝元狩五年始铸，圆形方孔有内外郭，钱文“五铢”篆书，重3.5-4克，形制稳定，沿用700余年，见证秦汉至隋唐经济。",
      color: "#FF3366", // 亮粉色
      symbolSize: 80
    },
    // 7. 新莽：货布
    {
      id: 7,
      name: "新莽货布",
      type: "coin",
      dynasty: "新莽（公元10年-23年）",
      yearSort: 10,
      desc: "王莽“六泉十布”货币体系之一，长条形，首端有孔，布身竖线纹，钱文“货布”为悬针篆，铸造精湛，与货泉比价1:25流通。",
      color: "#06D6A0", // 青绿色
      symbolSize: 80
    },
    // 8. 唐朝：开元通宝
    {
      id: 8,
      name: "唐朝开元通宝",
      type: "coin",
      dynasty: "唐朝（公元621年-907年）",
      yearSort: 621,
      desc: "唐高祖武德四年废五铢始铸，圆形方孔有内外郭，钱文欧阳询隶书，重约4克，“开元”指开启新纪元，“通宝”为后世货币范式。",
      color: "#FF9F1C", // 橙黄色
      symbolSize: 80
    },
    // 9. 北宋：交子
    {
      id: 9,
      name: "北宋交子",
      type: "coin",
      dynasty: "北宋（公元1023年-1127年）",
      yearSort: 1023,
      desc: "世界最早官方纸币，源于四川“私交子”，天圣元年官府设“交子务”垄断发行，面额1贯、500文，每2年换发，桑皮纸印刷。",
      color: "#BC6C25", // 棕橙色
      symbolSize: 80
    },
    // 10. 北宋：大观通宝
    {
      id: 10,
      name: "北宋大观通宝",
      type: "coin",
      dynasty: "北宋（公元1107年-1110年）",
      yearSort: 1107,
      desc: "宋徽宗大观年间铸，圆形方孔有内外郭，钱文为徽宗瘦金体，分小平至折十规格，折十钱直径4厘米，瘦金体被誉为“钱中书法第一”。",
      color: "#E01E37", // 深红色
      symbolSize: 80
    },
    // 11. 元朝：至元通行宝钞
    {
      id: 11,
      name: "元朝至元宝钞",
      type: "coin",
      dynasty: "元朝（公元1287年-1368年）",
      yearSort: 1287,
      desc: "元朝官方纸币，取代金属货币为主流，分2贯至500文面额，桑皮纸印刷，印有龙纹与“伪造者斩”防伪，后期滥发导致通胀。",
      color: "#3A0CA3", // 深紫色
      symbolSize: 80
    },
    // 12. 明朝：洪武通宝
    {
      id: 12,
      name: "明朝洪武通宝",
      type: "coin",
      dynasty: "明朝（公元1368年-1398年）",
      yearSort: 1368,
      desc: "明太祖洪武元年始铸，圆形方孔有内外郭，楷书钱文，分小平至折十规格，背文纪地（如“背京”）、纪值，取代元朝纸币恢复金属货币。",
      color: "#F72585", // 深粉色
      symbolSize: 80
    },
    // 13. 明朝：永乐通宝
    {
      id: 13,
      name: "明朝永乐通宝",
      type: "coin",
      dynasty: "明朝（公元1403年-1424年）",
      yearSort: 1403,
      desc: "明成祖永乐年间铸，圆形方孔有内外郭，楷书钱文秀丽，直径2.5厘米，除国内流通，通过郑和下西洋出口，成为东亚国际货币。",
      color: "#4CC9F0", // 天蓝色
      symbolSize: 80
    },
    // 14. 清朝：康熙通宝
    {
      id: 14,
      name: "清朝康熙通宝",
      type: "coin",
      dynasty: "清朝（公元1662年-1722年）",
      yearSort: 1662,
      desc: "清圣祖康熙年间铸，“顺治四式”风格，圆形方孔有内外郭，楷书钱文，背文纪局（如“背苏”“背浙”），后期出现“罗汉钱”（色泽金黄）。",
      color: "#F8961E", // 金黄色
      symbolSize: 80
    },
    // 15. 清朝：光绪元宝
    {
      id: 15,
      name: "清朝光绪元宝",
      type: "coin",
      dynasty: "清朝（公元1889年-1912年）",
      yearSort: 1889,
      desc: "晚清机制货币，圆形无孔，正面“光绪元宝”+铸省（如“北洋造”），背面龙纹，银质含银90%，西方机器铸造，标志货币近代化。",
      color: "#577590", // 钢蓝色
      symbolSize: 80
    },

    // 历史事件节点（新增配套事件）
    {
      id: 16,
      name: "商汤灭夏建商",
      type: "event",
      year: "约公元前1600年",
      yearSort: -1600,
      desc: "商汤推翻夏朝建立商朝，推动早期手工业与商业发展，为贝币成为主流货币创造经济基础。",
      color: "#E74C3C",
      symbolSize: 40
    },
    {
      id: 17,
      name: "周平王东迁洛邑",
      type: "event",
      year: "公元前770年",
      yearSort: -770,
      desc: "西周灭亡后周平王东迁，开启春秋时期，周天子权威衰落，诸侯割据推动区域货币（布币、刀币）出现。",
      color: "#E74C3C",
      symbolSize: 40
    },
    {
      id: 18,
      name: "汉武帝币制改革",
      type: "event",
      year: "公元前118年",
      yearSort: -118,
      desc: "汉武帝废除汉初郡国铸币权，由中央统一铸造五铢钱，规范货币形制与重量，解决货币混乱问题。",
      color: "#E74C3C",
      symbolSize: 40
    },
    {
      id: 19,
      name: "王莽篡汉建新",
      type: "event",
      year: "公元9年",
      yearSort: 9,
      desc: "王莽取代西汉建立新朝，推行“托古改制”，改革货币体系为“六泉十布”，货布为其中重要品种。",
      color: "#E74C3C",
      symbolSize: 40
    },
    {
      id: 20,
      name: "唐高祖武德革新",
      type: "event",
      year: "公元621年",
      yearSort: 621,
      desc: "唐高祖李渊建立唐朝后，废除隋五铢钱，始铸开元通宝，确立“通宝”钱体系，影响后世千年。",
      color: "#E74C3C",
      symbolSize: 40
    },
    {
      id: 21,
      name: "宋徽宗崇宁新政",
      type: "event",
      year: "公元1102年",
      yearSort: 1102,
      desc: "宋徽宗时期推行新政，重视文化艺术，瘦金体书法成熟，大观通宝钱文即为徽宗御笔，体现宋代文化繁荣。",
      color: "#E74C3C",
      symbolSize: 40
    },
    {
      id: 22,
      name: "忽必烈建立元朝",
      type: "event",
      year: "公元1271年",
      yearSort: 1271,
      desc: "忽必烈定国号“大元”，统一中国后推行纸币政策，至元通行宝钞成为全国主要流通货币，取代金属货币。",
      color: "#E74C3C",
      symbolSize: 40
    },
    {
      id: 23,
      name: "朱元璋建立明朝",
      type: "event",
      year: "公元1368年",
      yearSort: 1368,
      desc: "朱元璋推翻元朝建立明朝，鉴于元朝纸币通胀教训，恢复金属货币流通，洪武通宝成为明朝开国货币。",
      color: "#E74C3C",
      symbolSize: 40
    },
    {
      id: 24,
      name: "郑和下西洋",
      type: "event",
      year: "公元1405年-1433年",
      yearSort: 1405,
      desc: "明成祖派郑和七次下西洋，携带大量永乐通宝用于海外贸易，使永乐通宝成为东亚、东南亚国际货币。",
      color: "#E74C3C",
      symbolSize: 40
    },
    {
      id: 25,
      name: "洋务运动",
      type: "event",
      year: "公元19世纪60-90年代",
      yearSort: 1860,
      desc: "晚清洋务派推行自强求富运动，引进西方机器设备与技术，为光绪元宝等机制货币的出现提供技术与工业基础。",
      color: "#E74C3C",
      symbolSize: 40
    },

    // 工艺技术节点（新增配套技术）
    {
      id: 26,
      name: "商代贝币加工技术",
      type: "tech",
      year: "商代",
      yearSort: -1600,
      desc: "商代对天然海贝进行钻孔、打磨加工，后期掌握铜贝铸造技术，将铜熔化后倒入贝形模具，开启金属铸币先河。",
      color: "#8E44AD",
      symbolSize: 40
    },
    {
      id: 27,
      name: "春秋青铜范铸技术",
      type: "tech",
      year: "春秋时期",
      yearSort: -700,
      desc: "春秋时期青铜范铸技术成熟，采用“泥范”“石范”铸造布币、刀币，模具刻有钱币形制，确保批量生产一致性。",
      color: "#8E44AD",
      symbolSize: 40
    },
    {
      id: 28,
      name: "秦汉青铜合金技术",
      type: "tech",
      year: "秦汉时期",
      yearSort: -221,
      desc: "秦汉掌握青铜（铜、锡、铅）精准配比技术，半两钱、五铢钱青铜含锡量约10%-15%，确保钱币硬度与耐磨性。",
      color: "#8E44AD",
      symbolSize: 40
    },
    {
      id: 29,
      name: "新莽悬针篆刻范技术",
      type: "tech",
      year: "新莽时期",
      yearSort: 10,
      desc: "新莽工匠掌握精细刻范技术，将悬针篆字体反刻于钱范（模具），确保货布钱文纤细秀丽、笔画均匀。",
      color: "#8E44AD",
      symbolSize: 40
    },
    {
      id: 30,
      name: "唐代钱范标准化技术",
      type: "tech",
      year: "唐代",
      yearSort: 621,
      desc: "唐代钱范（模具）实现标准化生产，采用“母范翻铸子范”技术，确保开元通宝形制统一、钱文清晰，满足大规模铸造需求。",
      color: "#8E44AD",
      symbolSize: 40
    },
    {
      id: 31,
      name: "宋代雕版印刷与防伪技术",
      type: "tech",
      year: "宋代",
      yearSort: 1023,
      desc: "宋代雕版印刷技术用于交子批量制作，同时采用“水印”“暗纹”防伪，交子票面印有复杂图案，防止伪造。",
      color: "#8E44AD",
      symbolSize: 40
    },
    {
      id: 32,
      name: "元代纸币印刷技术",
      type: "tech",
      year: "元代",
      yearSort: 1287,
      desc: "元代改进桑皮纸制作工艺，纸张坚韧耐用，同时采用多色套印技术印刷至元宝钞，龙纹与文字色彩鲜明。",
      color: "#8E44AD",
      symbolSize: 40
    },
    {
      id: 33,
      name: "明代黄铜铸造技术",
      type: "tech",
      year: "明代",
      yearSort: 1368,
      desc: "明代掌握黄铜（铜、锌合金）冶炼技术，洪武通宝、永乐通宝采用黄铜铸造，色泽金黄，抗氧化性优于青铜。",
      color: "#8E44AD",
      symbolSize: 40
    },
    {
      id: 34,
      name: "晚清西方机器冲压技术",
      type: "tech",
      year: "晚清",
      yearSort: 1889,
      desc: "晚清从西方引进蒸汽动力冲压机，采用钢模精准冲压光绪元宝，钱币边缘有齿纹，尺寸、重量误差极小，取代传统浇铸。",
      color: "#8E44AD",
      symbolSize: 40
    },

    // 文化艺术节点（新增配套文化）
    {
      id: 35,
      name: "商代贝币文化象征",
      type: "culture",
      year: "商代",
      yearSort: -1600,
      desc: "商代贝币不仅是货币，还作为祭祀礼器与陪葬品，象征财富与地位，贵族墓葬中常出土成串贝币，体现商代“以贝为贵”的文化观念。",
      color: "#F39C12",
      symbolSize: 40
    },
    {
      id: 36,
      name: "春秋战国钱币文字萌芽",
      type: "culture",
      year: "春秋战国",
      yearSort: -700,
      desc: "春秋战国钱币后期出现简单文字（如刀币“明”字），为汉字在货币上的应用奠定基础，体现早期文字与货币的结合。",
      color: "#F39C12",
      symbolSize: 40
    },
    {
      id: 37,
      name: "秦代小篆书法",
      type: "culture",
      year: "秦朝",
      yearSort: -221,
      desc: "秦始皇统一文字为小篆，由李斯整理规范，半两钱“半两”二字为标准小篆，字体修长、对称均衡，成为秦代文化统一象征。",
      color: "#F39C12",
      symbolSize: 40
    },
    {
      id: 38,
      name: "汉代隶书钱文",
      type: "culture",
      year: "汉代",
      yearSort: -118,
      desc: "汉代隶书成熟，五铢钱钱文“五铢”为隶书书写，字体方正、笔画简化，体现汉代务实简约的文化风格，开启隶书钱文传统。",
      color: "#F39C12",
      symbolSize: 40
    },
    {
      id: 39,
      name: "唐代欧阳询隶书",
      type: "culture",
      year: "唐代",
      yearSort: 621,
      desc: "唐代书法家欧阳询为开元通宝书写钱文，其隶书兼具楷书规整与隶书波磔，字体端庄大气，成为唐代书法与货币结合的典范。",
      color: "#F39C12",
      symbolSize: 40
    },
    {
      id: 40,
      name: "宋代瘦金体书法",
      type: "culture",
      year: "宋代",
      yearSort: 1107,
      desc: "宋徽宗赵佶创造瘦金体，笔画纤细劲挺、锋芒外露，大观通宝钱文为瘦金体代表作，将书法艺术与货币完美融合。",
      color: "#F39C12",
      symbolSize: 40
    },
    {
      id: 41,
      name: "元代龙纹图案设计",
      type: "culture",
      year: "元代",
      yearSort: 1287,
      desc: "元代至元宝钞印有龙纹图案，龙纹采用蒙古风格与汉地风格结合设计，象征皇权至高无上，体现元代多民族文化融合。",
      color: "#F39C12",
      symbolSize: 40
    },
    {
      id: 42,
      name: "明代楷书钱文",
      type: "culture",
      year: "明代",
      yearSort: 1368,
      desc: "明代钱币钱文以楷书为主，洪武通宝、永乐通宝楷书字体端庄秀丽、笔画清晰，体现明代楷书成熟与务实的文化取向。",
      color: "#F39C12",
      symbolSize: 40
    },
    {
      id: 43,
      name: "清代龙纹与满汉文字",
      type: "culture",
      year: "清代",
      yearSort: 1889,
      desc: "清代光绪元宝正面铸汉文“光绪元宝”，背面铸满文与龙纹，龙纹分“长尾龙”“短尾龙”，体现清代满汉文化融合与皇权象征。",
      color: "#F39C12",
      symbolSize: 40
    }
  ],

  // 关联关系数据（15种钱币与事件/技术/文化的关联，按钱币时间顺序配置）
  links: [
    // 1. 商代贝币关联
    { source: 1, target: 16, type: "因果关系", desc: "商汤建商推动贝币成为货币" },
    { source: 1, target: 26, type: "技术支撑", desc: "贝币加工技术实现贝币生产" },
    { source: 1, target: 35, type: "文化关联", desc: "贝币象征商代财富地位" },

    // 2. 西周-春秋布币关联
    { source: 2, target: 17, type: "因果关系", desc: "平王东迁开启春秋，布币流通" },
    { source: 2, target: 27, type: "技术支撑", desc: "青铜范铸技术铸造布币" },
    { source: 2, target: 36, type: "文化关联", desc: "布币文字体现早期文字应用" },

    // 3. 春秋-战国刀币关联
    { source: 3, target: 17, type: "因果关系", desc: "诸侯割据推动刀币区域流通" },
    { source: 3, target: 27, type: "技术支撑", desc: "青铜范铸技术铸造刀币" },
    { source: 3, target: 36, type: "文化关联", desc: "刀币文字反映地域文化" },

    // 4. 战国圜钱关联
    { source: 4, target: 5, type: "因果关系", desc: "秦统一趋势推动圜钱普及" },
    { source: 4, target: 28, type: "技术支撑", desc: "青铜合金技术提升圜钱质量" },

    // 5. 秦朝半两钱关联
    { source: 5, target: 18, type: "因果关系", desc: "秦统一六国后推行半两钱" },
    { source: 5, target: 28, type: "技术支撑", desc: "青铜合金技术确保半两钱质量" },
    { source: 5, target: 37, type: "文化关联", desc: "半两钱钱文为秦代小篆" },

    // 6. 西汉-隋五铢钱关联
    { source: 6, target: 18, type: "因果关系", desc: "汉武帝改革推行五铢钱" },
    { source: 6, target: 28, type: "技术支撑", desc: "青铜合金技术稳定五铢钱形制" },
    { source: 6, target: 38, type: "文化关联", desc: "五铢钱钱文为汉代隶书" },

    // 7. 新莽货布关联
    { source: 7, target: 19, type: "因果关系", desc: "王莽篡汉后铸造货布" },
    { source: 7, target: 29, type: "技术支撑", desc: "悬针篆刻范技术确保货布钱文精美" },

    // 8. 唐朝开元通宝关联
    { source: 8, target: 20, type: "因果关系", desc: "武德革新废除五铢铸开元" },
    { source: 8, target: 30, type: "技术支撑", desc: "钱范标准化技术实现开元批量生产" },
    { source: 8, target: 39, type: "文化关联", desc: "开元钱文为欧阳询隶书" },

    // 9. 北宋交子关联
    { source: 9, target: 21, type: "因果关系", desc: "宋代商品经济繁荣推动交子出现" },
    { source: 9, target: 31, type: "技术支撑", desc: "雕版印刷与防伪技术制作交子" },
    { source: 9, target: 40, type: "文化关联", desc: "交子文字体现宋代书法" },

    // 10. 北宋大观通宝关联
    { source: 10, target: 21, type: "因果关系", desc: "徽宗新政铸造大观通宝" },
    { source: 10, target: 30, type: "技术支撑", desc: "钱范技术确保大观钱文清晰" },
    { source: 10, target: 40, type: "文化关联", desc: "大观钱文为徽宗瘦金体" },

    // 11. 元朝至元宝钞关联
    { source: 11, target: 22, type: "因果关系", desc: "元朝统一后推行纸币政策" },
    { source: 11, target: 32, type: "技术支撑", desc: "纸币印刷技术制作至元宝钞" },
    { source: 11, target: 41, type: "文化关联", desc: "至元宝钞龙纹体现元代文化" },

    // 12. 明朝洪武通宝关联
    { source: 12, target: 23, type: "因果关系", desc: "朱元璋建明后铸洪武通宝" },
    { source: 12, target: 33, type: "技术支撑", desc: "黄铜铸造技术铸造洪武通宝" },
    { source: 12, target: 42, type: "文化关联", desc: "洪武钱文为明代楷书" },

    // 13. 明朝永乐通宝关联
    { source: 13, target: 24, type: "因果关系", desc: "郑和下西洋推动永乐通宝出口" },
    { source: 13, target: 33, type: "技术支撑", desc: "黄铜铸造技术确保永乐通宝质量" },
    { source: 13, target: 42, type: "文化关联", desc: "永乐钱文为明代楷书" },

    // 14. 清朝康熙通宝关联
    { source: 14, target: 25, type: "因果关系", desc: "康乾盛世推动康熙通宝流通" },
    { source: 14, target: 33, type: "技术支撑", desc: "黄铜铸造技术铸造康熙通宝" },
    { source: 14, target: 43, type: "文化关联", desc: "康熙钱文体现清代楷书" },

    // 15. 清朝光绪元宝关联
    { source: 15, target: 25, type: "因果关系", desc: "洋务运动引进技术铸光绪元宝" },
    { source: 15, target: 34, type: "技术支撑", desc: "西方机器冲压技术生产光绪元宝" },
    { source: 15, target: 43, type: "文化关联", desc: "光绪元宝龙纹与满汉文字体现清代文化" }
  ]
});

// 2. 筛选条件：默认选中所有关联类型
const selectedTypes = ref(["因果关系", "技术支撑", "文化关联"]);
// 3. 排序状态
const sortByTime = ref(false);
// 4. 图谱实例引用
const graphRef = ref(null);
let chartInstance = null;

// 辅助函数：获取筛选后关联的节点ID
const getRelatedNodeIds = (filteredLinks) => {
  // 提取所有关联的节点ID（钱币节点+关联节点）
  const relatedIds = new Set();
  // 先添加所有钱币节点ID（1-15）
  for (let i = 1; i <= 15; i++) {
    relatedIds.add(i);
  }
  // 添加筛选后关联关系中的目标节点ID
  filteredLinks.forEach(link => {
    relatedIds.add(link.target);
  });
  return Array.from(relatedIds);
};

// 4. 格式化图谱数据（根据筛选条件过滤关系和节点，增大钱币节点）
const formatGraphData = (sortByTime = false) => {
  // 过滤关联关系：仅保留选中类型的关系
  const filteredLinks = graphData.links.filter(link => 
    selectedTypes.value.includes(link.type)
  );

  // 获取关联节点ID（钱币节点+筛选后有连接的节点）
  const relatedNodeIds = getRelatedNodeIds(filteredLinks);

  // 过滤节点：仅保留关联节点
  let filteredNodes = graphData.nodes.filter(node => 
    relatedNodeIds.includes(node.id)
  );

  // 处理节点：按时间排序（可选）
  if (sortByTime) {
    // 按 yearSort 升序排列（公元前→公元后）
    filteredNodes = filteredNodes.sort((a, b) => a.yearSort - b.yearSort);
  }

  // 格式化节点：添加样式配置，钱币节点增大至80px且颜色鲜艳
  const formattedNodes = filteredNodes.map(node => {
    // 根据节点类型设置图标
    let symbol = "circle";
    if (node.type === "event") symbol = "triangle";
    if (node.type === "tech") symbol = "diamond";
    if (node.type === "culture") symbol = "pentagon";

    // 钱币节点样式强化
    const isCoin = node.type === "coin";
    return {
      ...node,
      symbol,
      itemStyle: {
        color: node.color,
        borderColor: isCoin ? "#fff" : node.color,
        borderWidth: isCoin ? 4 : 2, // 钱币节点边框加粗
        shadowBlur: isCoin ? 15 : 8,
        shadowColor: `${node.color}80`,
        shadowOffsetX: isCoin ? 0 : 2,
        shadowOffsetY: isCoin ? 5 : 2
      },
      label: {
        show: true,
        fontSize: isCoin ? 16 : 12, // 钱币节点文字更大
        fontWeight: isCoin ? 700 : 600,
        color: "#2C3E50",
        formatter: node.name,
        backgroundColor: "rgba(255,255,255,0.95)",
        padding: isCoin ? [8, 12] : [3, 6],
        borderRadius: 6,
        shadowBlur: 5,
        shadowColor: "rgba(0,0,0,0.15)"
      }
    };
  });

  // 格式化关联线：根据类型设置颜色和样式
  const formattedLinks = filteredLinks.map(link => {
    let lineColor = "#E74C3C"; // 因果关系-红色
    if (link.type === "技术支撑") lineColor = "#8E44AD"; // 技术支撑-紫色
    if (link.type === "文化关联") lineColor = "#F39C12"; // 文化关联-橙色

    return {
      ...link,
      lineStyle: {
        color: lineColor,
        width: 3, // 连线加粗，更清晰
        opacity: 0.9,
        curveness: 0.15,
        type: link.type === "因果关系" ? "solid" : "dashed"
      },
      label: {
        show: true,
        fontSize: 12,
        color: lineColor,
        formatter: link.type,
        backgroundColor: "rgba(255,255,255,0.9)",
        padding: [2, 6],
        borderRadius: 3
      }
    };
  });

  return { nodes: formattedNodes, links: formattedLinks };
};

// 5. 初始化图谱
const initGraph = (sortByTime = false) => {
  if (!graphRef.value) return;

  // 销毁旧实例
  if (chartInstance) {
    chartInstance.dispose();
  }

  // 创建新实例
  chartInstance = echarts.init(graphRef.value);

  // 格式化数据（是否按时间排序）
  const { nodes, links } = formatGraphData(sortByTime);

  // 图谱配置项
  const option = {
    backgroundColor: "#FAFAFA",
    // 提示框：点击节点显示详情（优化文本换行）
    tooltip: {
      trigger: "item",
      triggerOn: "click",
      formatter: (params) => {
        const node = params.data;
        // 节点详情模板：添加white-space: normal强制换行，配合max-width限制宽度
        let tooltipHtml = `
          <div class="custom-tooltip" style="max-width: 380px; white-space: normal; word-wrap: break-word; word-break: break-all;">
            <h3 class="tooltip-title" style="color: ${node.color}; margin: 0 0 8px 0; font-size: 18px;">${node.name}</h3>
            <div class="tooltip-meta" style="margin: 0 0 8px 0; color: #7F8C8D; font-size: 14px;">
        `;
        
        // 根据节点类型添加元数据
        if (node.type === "coin") {
          tooltipHtml += `<span style="font-weight: 600; color: #95A5A6;">朝代：</span>${node.dynasty}`;
        } else if (node.type === "event" || node.type === "tech" || node.type === "culture") {
          tooltipHtml += `<span style="font-weight: 600; color: #95A5A6;">时期：</span>${node.year}`;
        }

        // 添加描述和关联提示（确保描述文本换行）
        tooltipHtml += `
            </div>
            <div style="height: 1px; background-color: #eee; margin: 8px 0;"></div>
            <div class="tooltip-desc" style="color: #34495E; line-height: 1.6; font-size: 14px; margin: 0 0 8px 0;">
              <span style="font-weight: 600;">描述：</span>${node.desc}
            </div>
            <div class="tooltip-tip" style="display: flex; align-items: center; gap: 6px; color: #95A5A6; font-size: 12px;">
              <i class="tip-icon">💡</i>
              <span class="tip-text">${node.type === "coin" ? "点击“按时间排序”可定位钱币顺序" : "拖动节点可调整位置"}</span>
            </div>
          </div>
        `;

        return tooltipHtml;
      },
      backgroundColor: "rgba(255,255,255,0.95)",
      borderColor: "#eee",
      borderWidth: 2,
      borderRadius: 10,
      padding: 12,
      boxShadow: "0 5px 15px rgba(0,0,0,0.15)",
      // 关键配置：关闭tooltip默认白色空格处理，确保自定义换行生效
      textStyle: {
        whiteSpace: "normal",
        wordWrap: "break-word",
        wordBreak: "break-all"
      }
    },
    // 关系图核心配置
    series: [
      {
        type: "graph",
        layout: sortByTime ? "none" : "force", // 按时间排序时用固定布局，否则用力导向
        // 固定布局：按时间顺序横向排列节点，增大间距
        roam: true,
        draggable: true,
        nodes: sortByTime 
          ? nodes.map((node, index) => ({
              ...node,
              // 横向排列：x按索引分配（间距增大至220px，确保不拥挤），y居中
              x: index * 220 + 150, 
              y: graphRef.value.clientHeight / 2,
              symbolSize: node.type === "coin" ? 80 : 40
            }))
          : nodes,
        links,
        // 力导向布局配置（非时间排序时）
        force: sortByTime 
          ? null 
          : {
              repulsion: 600, // 增大排斥力，避免钱币节点重叠
              edgeLength: 250, // 增大节点间距，清晰展示关联
              gravity: 0.1,
              layoutAnimation: true
            },
        // 节点高亮效果
        emphasis: {
          focus: "adjacency",
          lineStyle: {
            width: 8,
            opacity: 1
          },
          itemStyle: {
            shadowBlur: 25,
            shadowColor: `${params => params.data.color}90`
          }
        },
        // 初始加载动画
        animation: true,
        animationDuration: 1800,
        animationEasing: "elasticOut",
        animationDelay: (idx) => idx * 40
      }
    ],
    // 响应式配置
    media: [
      {
        query: { maxWidth: 1600 },
        option: {
          series: [
            {
              force: {
                repulsion: 500,
                edgeLength: 220
              },
              nodes: nodes.map(node => ({
                ...node,
                symbolSize: node.type === "coin" ? 70 : 35
              })),
              label: {
                fontSize: node => node.type === "coin" ? 14 : 10
              }
            }
          ]
        }
      },
      {
        query: { maxWidth: 1200 },
        option: {
          series: [
            {
              force: {
                repulsion: 400,
                edgeLength: 180
              },
              // 合并节点配置：通过sortByTime判断使用哪种节点配置
              nodes: sortByTime 
                ? // 时间排序时的节点配置（横向排列）
                  nodes.map((node, index) => ({
                    ...node,
                    x: index * 180 + 100, 
                    y: graphRef.value.clientHeight / 2,
                    symbolSize: node.type === "coin" ? 60 : 35
                  }))
                : // 非时间排序时的节点配置（仅调整大小）
                  nodes.map(node => ({
                    ...node,
                    symbolSize: node.type === "coin" ? 60 : 35
                  })),
              label: {
                fontSize: node => node.type === "coin" ? 12 : 10
              }
            }
          ]
        }
      },
      {
        query: { maxWidth: 768 },
        option: {
          series: [
            {
              force: {
                repulsion: 350,
                edgeLength: 150
              },
              // 合并节点配置：通过sortByTime统一处理，避免重复定义
              nodes: sortByTime 
                ? // 时间排序时的节点配置（横向排列+尺寸调整）
                  nodes.map((node, index) => ({
                    ...node,
                    x: index * 120 + 50, 
                    y: graphRef.value.clientHeight / 2,
                    symbolSize: node.type === "coin" ? 50 : 30
                  }))
                : // 非时间排序时的节点配置（仅调整尺寸）
                  nodes.map(node => ({
                    ...node,
                    symbolSize: node.type === "coin" ? 50 : 30
                  })),
              label: {
                fontSize: node => node.type === "coin" ? 11 : 9,
                padding: node => node.type === "coin" ? [3, 6] : [2, 4]
              },
              links: links.map(link => ({
                ...link,
                lineStyle: { width: 3 }
              }))
            }
          ]
        }
      }
    ]
  };

  // 渲染图谱
  chartInstance.setOption(option);

  // 监听窗口resize
  const handleResize = () => {
    chartInstance.resize();
  };
  window.addEventListener("resize", handleResize);

  // 组件卸载时清理
  onUnmounted(() => {
    window.removeEventListener("resize", handleResize);
  });
};

// 6. 更新图谱（筛选关联类型时调用）
const updateGraph = () => {
  if (!chartInstance) return;
  initGraph(sortByTime.value);
};

// 7. 按时间顺序排列节点
const sortNodesByTime = () => {
  sortByTime.value = true;
  initGraph(sortByTime.value); // 传入true表示按时间排序
};

// 8. 重置图谱（恢复默认力导向布局）
const resetGraph = () => {
  selectedTypes.value = ["因果关系", "技术支撑", "文化关联"];
  sortByTime.value = false; // 重置时恢复默认排序
  initGraph(sortByTime.value); // 恢复力导向布局
};

// 9. 组件挂载时初始化（默认力导向布局）
onMounted(() => {
  initGraph(false);
});

// 10. 组件卸载时销毁实例
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
});
</script>

<style lang="scss" scoped>
// 1. 外层容器样式
.coin-knowledge-graph {
  width: 100%;
  min-height: 95vh;
  padding: 20px;
  box-sizing: border-box;
  background: linear-gradient(180deg, #FAFAFA, #F5F5F5);
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
}

// 2. 头部样式
.graph-header {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;

  .header-title {
    font-size: 26px;
    font-weight: 700;
    color: #2C3E50;
    display: flex;
    align-items: center;

    .icon-graph {
      display: inline-block;
      width: 32px;
      height: 32px;
      margin-right: 12px;
      background: url('https://img9.doubanio.com/view/subject/s/public/s34457629.jpg') no-repeat center;
      background-size: cover;
      border-radius: 50%;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    }
  }

  .header-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    align-items: center;

    .filter-group {
      display: flex;
      align-items: center;
      gap: 10px;

      .filter-label {
        font-size: 14px;
        color: #7F8C8D;
        font-weight: 600;
      }

      .filter-options {
        display: flex;
        gap: 12px;

        .option-item {
          display: flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;

          .type-tag {
            padding: 4px 10px;
            border-radius: 15px;
            font-size: 13px;
            color: #fff;
          }

          .type-cause {
            background-color: #E74C3C;
          }

          .type-tech {
            background-color: #8E44AD;
          }

          .type-culture {
            background-color: #F39C12;
          }

          input:checked + .type-tag {
            box-shadow: 0 2px 8px rgba(0,0,0,0.25);
            transform: scale(1.05);
          }
        }
      }
    }

    .sort-btn {
      padding: 7px 18px;
      background-color: #2ECC71;
      color: #fff;
      border: none;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        background-color: #27AE60;
        box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      }
    }

    .reset-btn {
      padding: 7px 18px;
      background-color: #3498DB;
      color: #fff;
      border: none;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        background-color: #2980B9;
        box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      }
    }
  }
}

// 3. 图例说明
.graph-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 15px;
  padding: 12px 25px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);

  .legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: #34495E;

    .legend-dot {
      display: inline-block;
      width: 14px;
      height: 14px;
      border-radius: 50%;
    }

    .dot-coin {
      background-color: #FF6B35;
      box-shadow: 0 0 0 3px rgba(255,107,53,0.5);
    }

    .dot-event {
      background-color: #E74C3C;
      box-shadow: 0 0 0 3px rgba(231,76,60,0.5);
    }

    .dot-tech {
      background-color: #8E44AD;
      box-shadow: 0 0 0 3px rgba(142,74,173,0.5);
    }

    .dot-culture {
      background-color: #F39C12;
      box-shadow: 0 0 0 3px rgba(243,156,18,0.5);
    }

    .legend-line {
      display: inline-block;
      width: 25px;
      height: 3px;
    }

    .line-cause {
      background-color: #E74C3C;
    }

    .line-tech {
      background-color: #8E44AD;
      border-style: dashed;
      border-width: 2px;
    }

    .line-culture {
      background-color: #F39C12;
      border-style: dashed;
      border-width: 2px;
    }
  }
}

// 4. 横向滚动容器（核心优化：确保图表超出时可横向拖动）
.graph-scroll-container {
  width: 100%;
  overflow-x: auto; // 开启横向滚动
  overflow-y: hidden; // 隐藏纵向滚动
  padding-bottom: 15px; // 预留滚动条空间，避免遮挡内容
  scrollbar-width: thin; // 精简滚动条样式
  scrollbar-color: #ccc #f5f5f5;

  // 滚动条样式优化（Chrome/Safari）
  &::-webkit-scrollbar {
    height: 8px;
  }
  &::-webkit-scrollbar-track {
    background: #f5f5f5;
    border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 4px;
    &:hover {
      background: #bbb;
    }
  }
}

// 5. 图谱容器样式（自适应滚动容器宽度）
.graph-container {
  min-width: 100%; // 最小宽度为容器宽度
  height: 75vh;
  min-height: 600px;
  border-radius: 10px;
  background-color: #fff;
  box-shadow: 0 5px 15px rgba(0,0,0,0.05);
  overflow: hidden;
}

// 6. 底部时间轴提示样式
.time-axis-tip {
  margin: 15px 0;
  padding: 10px 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);

  .tip-title {
    font-size: 14px;
    font-weight: 700;
    color: #2C3E50;
    margin-bottom: 5px;
  }

  .tip-coins {
    font-size: 13px;
    color: #34495E;
    line-height: 1.6;
    overflow-x: auto;
    white-space: nowrap;
    padding-bottom: 5px;

    &::-webkit-scrollbar {
      height: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background-color: #ddd;
      border-radius: 3px;
    }
  }
}

// 7. 底部提示样式
.graph-footer {
  margin-top: 15px;
  text-align: center;

  .footer-text {
    font-size: 13px;
    color: #95A5A6;
    line-height: 1.6;
    max-width: 1200px;
    margin: 0 auto;
  }
}

// 8. 响应式调整
@media (max-width: 1200px) {
  .graph-header .header-title {
    font-size: 24px;
  }

  .graph-container {
    height: 70vh;
    min-height: 550px;
  }
}

@media (max-width: 768px) {
  .graph-header .header-title {
    font-size: 22px;
  }

  .graph-header .header-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .graph-legend {
    gap: 15px;
    padding: 10px 15px;
  }

  .graph-container {
    height: 65vh;
    min-height: 500px;
  }

  .time-axis-tip .tip-title {
    font-size: 13px;
  }

  .time-axis-tip .tip-coins {
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .graph-header .header-title {
    font-size: 20px;
  }

  .graph-legend {
    gap: 10px;
    padding: 8px 10px;
    font-size: 12px;
  }

  .graph-container {
    height: 60vh;
    min-height: 450px;
  }

  .time-axis-tip {
    padding: 8px 12px;
  }

  .graph-footer .footer-text {
    font-size: 12px;
    padding: 0 10px;
  }
}
</style>