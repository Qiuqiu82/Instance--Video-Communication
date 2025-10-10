<template>
  <div class="layout">
    <div class="left">
        <div class="top-panel">
            <div class="avatar"></div>
            <div class="top-menus">
                <div
                v-for="item in leftTopMenus"
                :key="item.path"
                :class="['menu-item',item.codes.includes(route.meta.code)?'active':'']"
                @click="jumpMenu(item)"
                >
                    <el-badge
                    :value="item.messageCount"
                    :max="99"
                    :hidden="item.messageCount===0"
                    :offset="[-5,0]"
                    >
                        <div :class="['iconfont','icon-'+item.icon]"></div>
                        <div class="name">{{item.name}}</div>                    
                    </el-badge>
                </div>

            </div>
        </div>
        <div class="bottom-menus">
             <div
                v-for="item in filteredBottomMenus"
                :key="item.icon"
                :class="['menu-item',item.codes.includes(route.meta.code)?'active':'']"
                @click="jumpMenu(item)"
                >
                    <el-badge
                    :value="item.messageCount"
                    :max="99"
                    :hidden="item.messageCount===0"
                    :offset="[-5,0]"
                    >
                        <div :class="['iconfont','icon-'+item.icon]"></div>
                        <div class="name">{{item.name}}</div>                    
                    </el-badge>
                </div>
        </div>
    </div>
    <div class="right">
        <router-view></router-view>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, getCurrentInstance } from "vue"
import { useRouter,useRoute } from "vue-router"
import { useUserInfoStore } from '@/stores/UserInfoStore'
const userInfoStore = useUserInfoStore()
const { proxy } = getCurrentInstance()
const router = useRouter()
const route = useRoute()

const leftTopMenus = ref([
    {    
    name:'会议',
    icon:'video',
    path:'/meetingMain',
    codes:['meeting'],
    messageCount:0
    },
    {
        name:'通讯录',
        icon:'contact',
        path:'/contact',
        codes:['contact'],
        messageCount:0
    },
    {
        name:'录制',
        icon:'record',
        path:'/screenCap',
        codes:['screenCap'],
        messageCount:0
    }    
])

const leftBottomMenus=[
    {    
    icon:'settings',
    path:'/settings',
    codes:['settings'],
    onlyAdmin:false
    },
    {
        icon:'admin',
        codes:[],
        btntype:'admin',
        onlyAdmin:true
    }
]

const filteredBottomMenus = computed(() => {
  return leftBottomMenus.filter(item => !item.onlyAdmin || (item.onlyAdmin && userInfoStore.userInfo.admin))
})

const jumpMenu = (item) => {
  if (item.path) {
    router.push(item.path)
  } else if (item.btntype === 'admin') {
    // 处理管理员按钮点击
    console.log('Admin button clicked')
  }
}

</script>

<style lang="scss" scoped>
.layout {
  display: flex;
  .left {
    width: 64px;
    background: #f3f3f4;
    margin: 0px auto;
    display: flex;
    align-items: center;
    flex-direction: column;
    justify-content: space-between;
    -webkit-app-region: drag;
    .top-panel {
      text-align: center;
      .avatar {
        display: flex;
        justify-content: center;
        -webkit-app-region: no-drag;
        margin: 40px 0px 20px 0px;
      }
    }
    .bottom-menus {
      margin-bottom: 30px;
    }
    .menu-item {
      text-align: cenetr;
      -webkit-app-region: no-drag;
      cursor: pointer;
      margin-bottom: 20px;
      color: #4c5262;
      iconfont {
        font-size: 20px;
      }
      .name {
        margin-top: 5px;
        font-size: 12px;
      }
      &:hover {
        color: #353535;
      }
      &:last-child {
        margin-bottom: 0px;
      }
    }
  }
  .right {
    flex: 1;
    width: 0;
    height:calc(100vh);
  }
}
</style>
