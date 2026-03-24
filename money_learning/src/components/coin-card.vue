<!-- 钱币卡片组件 -->
<template>
  <div class="coin-card" :style="{ borderLeftColor: color }">
    <!-- 卡片头部 -->
    <div class="card-header" @click="$emit('toggle')">
      <div class="header-content">
        <h2 class="card-title">{{ title }}</h2>
        <p class="card-dynasty">{{ dynasty }}</p>
      </div>
      <div class="toggle-icon" :class="{ 'rotate': expanded }">
        <i class="arrow">▼</i>
      </div>
    </div>

    <!-- 卡片内容（展开/折叠） -->
    <div class="card-content" :class="{ 'expanded': expanded }">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';

defineProps({
  id: Number,
  title: String,
  dynasty: String,
  color: String,
  expanded: Boolean
});
</script>

<style lang="scss" scoped>

// 钱币卡片样式
.coin-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 3px 15px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: box-shadow 0.3s ease;
  border-left: 5px solid;

  &:hover {
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 25px;
    cursor: pointer;
    background-color: #f9f9f9;
    border-bottom: 1px solid #f0f0f0;

    .header-content {
      .card-title {
        margin: 0 0 5px 0;
        font-size: 20px;
        color: #2c3e50;
        display: flex;
        align-items: center;
      }

      .card-dynasty {
        margin: 0;
        font-size: 14px;
        color: #7f8c8d;
        font-weight: 500;
      }
    }

    .toggle-icon {
      transition: transform 0.3s ease;

      .arrow {
        color: #95a5a6;
        font-size: 18px;
      }

      &.rotate {
        transform: rotate(180deg);
      }
    }
  }

  .card-content {
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.6s ease;
    padding: 0 25px;

    &.expanded {
      max-height: 3000px;
      padding: 25px;
    }
  }
}

// 详情内容样式
.coin-detail-content {
  .detail-header {
    display: flex;
    flex-wrap: wrap;
    gap: 25px;
    margin-bottom: 30px;
    padding-bottom: 20px;
    border-bottom: 1px solid #f0f0f0;

    .detail-img {
      flex: 1;
      min-width: 280px;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);

      img {
        width: 100%;
        height: auto;
        display: block;
        transition: transform 0.3s ease;

        &:hover {
          transform: scale(1.03);
        }
      }
    }

    .basic-info {
      flex: 1;
      min-width: 280px;

      h3 {
        margin-top: 0;
        margin-bottom: 15px;
        font-size: 18px;
        color: #2c3e50;
        display: flex;
        align-items: center;

        &::before {
          content: "";
          display: inline-block;
          width: 4px;
          height: 18px;
          background-color: #3498db;
          margin-right: 10px;
          border-radius: 2px;
        }
      }

      ul {
        list-style: none;
        padding: 0;
        margin: 0;

        li {
          margin-bottom: 12px;
          font-size: 15px;

          .label {
            display: inline-block;
            width: 80px;
            color: #7f8c8d;
            font-weight: 600;
          }
        }
      }
    }
  }

  .detail-section {
    margin-bottom: 25px;

    h4 {
      margin-top: 0;
      margin-bottom: 15px;
      font-size: 17px;
      color: #2c3e50;
      display: flex;
      align-items: center;

      &::before {
        content: "";
        display: inline-block;
        width: 4px;
        height: 16px;
        background-color: #e74c3c;
        margin-right: 10px;
        border-radius: 2px;
      }
    }

    p {
      margin: 0 0 15px 0;
      font-size: 15px;
      color: #34495e;
      text-align: justify;
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .coin-detail-page {
    padding: 15px;

    .page-header h1 {
      font-size: 24px;
    }

    .page-header .header-desc {
      font-size: 14px;
    }
  }

  .coin-card .card-header {
    padding: 15px 20px;

    .header-content .card-title {
      font-size: 18px;
    }
  }

  .coin-detail-content {
    .detail-header {
      gap: 20px;
      margin-bottom: 25px;
    }

    .detail-section {
      margin-bottom: 20px;

      h4 {
        font-size: 16px;
      }

      p {
        font-size: 14px;
      }
    }
  }
}

@media (max-width: 480px) {
  .coin-card .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;

    .toggle-icon {
      align-self: flex-end;
      margin-top: -30px;
    }
  }

  .basic-info ul li {
    font-size: 14px;

    .label {
      width: 70px;
    }
  }
}
</style>
