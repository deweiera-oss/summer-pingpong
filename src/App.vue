<script setup>
</script>

<template>
  <div id="app">
    <router-view />
  </div>
</template>

<style>
/* 避免图片拖动 */
img {
  pointer-events: none;
  -webkit-user-drag: none;
  user-select: none;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  cursor: url(@/assets/sys/icon/cursor.png), auto !important;
}

body {
  margin: 0;
  padding: 0;
  overflow: hidden;
}

#app {
  width: 100vw;
  height: 100vh;
  position: relative;
}
</style>
