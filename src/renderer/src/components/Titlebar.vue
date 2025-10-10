<template>
  <div
    class="op-btns"
    :style="{
      top: `${styleTop}px`,
      right: `${styleRight}px`,
      'border-radius': `${borderRadius}px`
    }"
  >
    <div
      v-if="showMin"
      :style="{ 'border-radius': `${borderRadius}px` }"
      class="iconfont icon-min"
      title="最小化"
      @click="minimize()"
    ></div>

    <div
      v-if="showMax"
      :style="{ 'border-radius': `${borderRadius}px` }"
      :class="['iconfont', isMax ? 'icon-maximize' : 'icon-max']"
      :title="isMax ? '还原' : '最大化'"
      @click="maximize()"
    ></div>

    <div
      v-if="showClose"
      :style="{ 'border-radius': `${borderRadius}px` }"
      class="iconfont icon-close"
      title="关闭"
      @click="close()"
    ></div>
  </div>
</template>

<script setup>
import { ref, getCurrentInstance, onMounted } from 'vue'

const props = defineProps({
  showMin: {
    type: Boolean,
    default: true
  },
  showMax: {
    type: Boolean,
    default: true
  },
  showClose: {
    type: Boolean,
    default: true
  },
  closeType: {
    type: Number,
    default: 1 //0 关闭 1 隐藏
  },
  styleTop: {
    type: Number,
    default: 0 //0 贴边
  },
  styleRight: {
    type: Number,
    default: 0 //0 贴边
  },
  borderRadius: {
    type: Number,
    default: 0 //0 无圆角
  },
  forceClose: {
    type: Boolean,
    default: true //false 正常关闭 true 强制关闭
  }
})


const winOp = (action, data) => {
  // 检查是否在Electron环境中
  if (window.api && window.api.ipcRenderer) {
    window.api.ipcRenderer.send('WinTitleOp', { action, data })
  } else {
    console.warn('ipcRenderer not available in web environment')
  }
}

const close = () => {
  winOp('close', { closeType: props.closeType, forceClose: props.forceClose })
}

const custClose = () => {
  winOp('close', { closeType: props.closeType, forceClose: true })
}

const isMax = ref(false)

const minimize = () => {
  winOp('minimize', {})
}

const maximize = () => {
  if (isMax.value) {
    winOp('unmaximize', {})
  } else {
    winOp('maximize', {})
  }
}

//监听
onMounted(() => {
  isMax.value = false
  // 检查是否在Electron环境中
  if (window.api && window.api.ipcRenderer) {
    window.api.ipcRenderer.on('winIsMax', (e, result) => {
      isMax.value = result
    })
  }
})

defineExpose({
  custClose
})
</script>

<style lang="scss" scoped>
.op-btns {
  position: absolute;
  -webkit-app-region: no-drag;
  display: flex;

  .iconfont {
    color: var(--text);
    padding: 6px;
    cursor: pointer;

    &:hover {
      background: #ddd;
    }
  }
}

.icon-close {
  &:hover {
    background: #fa4e32;
    color: #fff;
  }
}

.win-top {
  color: var(--pink);
}
</style>
