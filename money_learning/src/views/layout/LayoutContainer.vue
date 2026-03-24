<template>
    <el-container class="layout-container">
      <el-aside width="200px">
        <div class="el-aside_logo">
        </div>
        <!-- 菜单 -->
          <el-row class="tac">
            <el-col :span="12">
              <el-menu
                active-text-color="#ffd04b"
                background-color="#232323"
                class="el-menu-vertical-demo"
                :default-active="$route.path"
                text-color="#fff"
                router
              >
                <el-menu-item index="/homepage/introduce">
                  <el-icon><document /></el-icon>
                  <span>知识学习</span>
                </el-menu-item>                
                <el-menu-item index="/homepage/timeline">
                  <el-icon><icon-menu /></el-icon>
                  <span>对比分析</span>
                </el-menu-item>
                <el-menu-item index="/homepage/coinbase">
                  <el-icon><document /></el-icon>
                  <span>知识图谱</span>
                </el-menu-item>
              </el-menu>
            </el-col>
          </el-row>
      </el-aside>
      <el-container>
        <!-- 头部 -->
        <!-- <el-header>钱币学习网站</el-header> -->
        <!-- 主体 -->
        <el-main><router-view></router-view></el-main>
      </el-container>
    </el-container>
</template>

<script setup>
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
  overflow: hidden;
  .el-aside {
    background-color: #232323;
    .el-aside_logo {
      height: 120px;
      background: url('../../../public//access/logo.png') no-repeat center / 120px auto;
      background-size: cover;
      background-position: center;
    }
    .el-menu {
      border-right: none;
      width: 200px;
      height: 100%;
    }
  }
  .el-header {
    background-color: #232323;
    text-align: center;
    font-size: 30px;
    color: #fff;
    height: 120px;
    line-height: 120px;
  }
}
</style>