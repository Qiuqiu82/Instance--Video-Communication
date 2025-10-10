<template>
  <Header :show-max="true" :closeType="1" :title="'登录'"></Header>
  <div v-if="showLoading" class="login-pannel">
    <img src="@/assets/loading.gif" alt="loading" />
    <div>登录中...</div>
  </div>
  <div v-else class="login-form" :class="{ 'maximized': isMaximized }">
    <div class="error-msg">{{ errorMsg }}</div>
    <el-form ref="formDataRef" :model="formData" :rules="rules" label-width="0px" @submit.prevent>
      <!-- 邮箱输入 -->
      <el-form-item prop="email">
        <div class="input-wrapper">
          <i class="iconfont icon-email input-icon"></i>
          <el-input v-model.trim="formData.email" placeholder="请输入邮箱"  ></el-input>
        </div>
      </el-form-item>

      <!-- 不是登录 -->
      <el-form-item v-if="!isLogin" prop="nickName">
        <div class="input-wrapper">
          <i class="iconfont icon-user-nick input-icon"></i>
          <el-input
            v-model.trim="formData.nickName"
            max-length="15"
            placeholder="请输入昵称"
             
          ></el-input>
        </div>
      </el-form-item>

      <!-- 密码输入 -->
      <el-form-item prop="password">
        <div class="input-wrapper">
          <i class="iconfont icon-password input-icon"></i>
          <el-input
            v-model.trim="formData.password"
            type="password"
             max-length="18"
            placeholder="请输入密码"
             
            show-password
          ></el-input>
        </div>
      </el-form-item>
      <!-- 再次输入密码 -->
      <el-form-item v-if="!isLogin" prop="rePassword">
        <div class="input-wrapper">
          <i class="iconfont icon-password input-icon"></i>
          <el-input
            v-model.trim="formData.rePassword"
            type="password"
            placeholder="请再次输入密码"
            max-length="18"
            show-password
          ></el-input>
        </div>
      </el-form-item>

      <!-- 验证码输入 -->
      <el-form-item prop="captcha">
        <div class="input-wrapper">
          <i class="iconfont icon-checkcode input-icon"></i>
          <el-input v-model.trim="formData.captcha" placeholder="请输入验证码"></el-input>
          <img :src="checkCodeUrl" class="check-code" @click="changeCheckCode"/>
        </div>
      </el-form-item>

      <!-- 登录按钮 -->
      <el-form-item>
        <el-button type="primary" class="login-btn" @click="submit">{{
          isLogin ? '登录' : '注册'
        }}</el-button>
      </el-form-item>
    </el-form>

    <div class="register-link">
      <span @click="changeOpType">{{ isLogin ? '没有账号?' : '已有账号' }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick, onMounted } from "vue"
import { useRouter,useRoute } from "vue-router"
import md5 from "js-md5"
import { useUserInfoStore } from '@/stores/UserInfoStore'
const userInfoStore = useUserInfoStore();

const { proxy } = getCurrentInstance();
const router =useRouter();
const route = useRoute();


const showLoading = ref(false)
const errorMsg = ref('')
const isLogin = ref(true)
const formData = ref({})
const formDataRef = ref()
const isMaximized = ref(false)
const rules = {
  title:[{required:true,message:'请输入内容'}]
}

const changeOpType = async () => {
  if (isElectron()) {
    await window.api.ipcRenderer.invoke('LoginOrRegister', !isLogin.value)
  }
  isLogin.value = !isLogin.value
  nextTick(() => {
    formDataRef.value.resetFields();
    formData.value = {};
    changeCheckCode();
    clearVerify();
  })
}
const clearVerify = () => {
  errorMsg.value = '';
}

const checkValue  = (type,value,msg)=>{
  if(proxy.Utils.isEmpty(value)){
    errorMsg.value = msg;
    return false;
  }
  if(type === 'email' && !proxy.Verify.checkEmail(value)){
    errorMsg.value = msg;
    return false;
  }
  if(type === 'password' && !proxy.Verify.checkPassword(value)){
    errorMsg.value = msg;
    return false;
  }
  return true;
}
const submit =async () => {
  clearVerify();
  if(!checkValue('email',formData.value.email,'请输入正确的邮箱')){
    return;
  }
  if(!isLogin.value&&!checkValue(null,formData.value.nickName,'请输入昵称')){
    return;
  }
  if(!checkValue('password',formData.value.password,'密码只能是数字、字母、特殊字符的8~18位')){
    return;
  }
  if(!checkValue(null,formData.value.captcha,'请输入验证码')){
    return;
  }
  if(!isLogin.value&&proxy.Utils.isEmpty(formData.value.rePassword)){
    errorMsg.value = '请再次输入密码';
    return;
  }
  if(!isLogin.value&&formData.value.rePassword!==formData.value.password){
    errorMsg.value = '两次输入密码不一致';
    return;
  }

  let result = await proxy.Request({
  url:isLogin.value?proxy.Api.login:proxy.Api.register,
  showLoading:false,
  showError:false,
  params:{
    email:formData.value.email,
    nickName:formData.value.nickName,
    password:isLogin.value?md5(formData.value.password):formData.value.password,
    checkCode:formData.value.captcha,
    checkCodeKey:localStorage.getItem("checkCodeKey")
  },
  errorCallback:(response)=>{
    showLoading.value = false;
    changeCheckCode();
    errorMsg.value = response.info
  }
})
  if(result){
    if (isElectron()) {
      await window.api.ipcRenderer.invoke('loginSuccess',{
        userInfo:result.data,
        wsUrl:import.meta.env.VITE_WS
      })
    }
    userInfoStore.setInfo(result.data);
    router.push('/home')

    return;
  }

  if(isLogin.value){
    // 登录成功，跳转到主页面
    
  }else{
    proxy.Message.success('注册成功，请登录');
    changeOpType();
  }
};


const checkCodeUrl = ref(null)

const changeCheckCode =async() =>{
  let result = await proxy.Request({
     url:proxy.Api.checkCode,
     params:{
     }
  })
  if(!result){
    return;
  }
  checkCodeUrl.value = result.data.checkCode;
  localStorage.setItem("checkCodeKey",result.data.checkCodeKey)
}

changeCheckCode();

// 检查是否在 Electron 环境中
const isElectron = () => {
  return typeof window !== 'undefined' && window.api && window.api.ipcRenderer
}

// 监听窗口状态变化
onMounted(() => {
  if (isElectron()) {
    window.api.ipcRenderer.on('winIsMax', (e, isMax) => {
      isMaximized.value = isMax
    })
  }
})

</script>

<style lang="scss" scoped>
.check-code {
cursor: pointer;width:120px;
margin-left: 5px;
}
.title {
  height: 30px;
  -webkit-app-region: drag;
}
.email-select {
  width: 250px;
}
.login-pannel {
  height: calc(100vh - 32px);
  display: flex;
  justify-content: center;
  align-items: center;
  background: transparent;
  overflow: hidden;
  padding: 14px;
  box-sizing: border-box;
}
.login-form {
  background: transparent;
  border-radius: 0;
  padding: 0;
  box-shadow: none;
  width: 100%;
  position: relative;
  margin: 0 auto;
  transition: all 0.3s ease;
  padding: 0 20px;
  box-sizing: border-box;
}

.login-form.maximized {
  padding: 40px 20px;
  max-width: none;
}

.login-form.maximized .input-wrapper {
  margin-bottom: 12px;
  padding: 8px 0;
}

.login-form.maximized .input-icon {
  font-size: 20px;
  margin-right: 16px;
}

.login-form.maximized .login-btn {
  height: 44px;
  font-size: 16px;
  margin: 16px 0 0 0;
}

.login-form.maximized :deep(.el-input__inner) {
  font-size: 16px;
  padding: 8px 0;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #d9d9d9;
  padding: 3px 0;
  margin-bottom: 6px;
  width: 100%;
  box-sizing: border-box;
}

.input-icon {
  color: #999;
  font-size: 18px;
  margin-right: 12px;
  width: 20px;
  text-align: center;
}

:deep(.el-input) {
  flex: 1;

  .el-input__wrapper {
    border: none;
    box-shadow: none;
    background: transparent;
    padding: 0;

    .el-input__inner {
      border: none;
      background: transparent;
      padding: 0;
      font-size: 15px;
      color: #333;

      &::placeholder {
        color: #999;
      }
    }
  }

  &.is-focus .el-input__wrapper {
    box-shadow: none;
  }
}

:deep(.el-form-item) {
  margin-bottom: 6px;

  &:last-child {
    margin-bottom: 0;
  }
}

:deep(.el-button) {
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  box-sizing: border-box;
}

.login-btn {
  width: 100% !important;
  height: 36px;
  font-size: 15px;
  font-weight: 500;
  border-radius: 6px;
  background: #1890ff;
  border: none;
  margin: 8px 0 0 0;
  padding: 0;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
  transition: all 0.3s ease;
  box-sizing: border-box;

  &:hover {
    background: #40a9ff;
    box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
  }

  &:active {
    background: #096dd9;
  }
}

.register-link {
  text-align: right;
  margin-top: 4px;

  span {
    color: #999;
    font-size: 14px;
    cursor: pointer;

    &:hover {
      color: #1890ff;
    }
  }
}

// 错误消息样式
.error-msg {
  color: #ff4d4f;
  font-size: 14px;
  text-align: center;
  margin-bottom: 20px;
  min-height: 20px;
}

// 响应式设计
@media (max-width: 480px) {
  .login-form {
    padding: 0 15px;
  }
}

// 确保表单在所有窗口大小下都能适应
.login-form {
  min-width: 280px;
}

// 大屏幕时的优化
@media (min-width: 1200px) {
  .login-form {
    padding: 0 40px;
  }
  
  .login-form.maximized {
    padding: 40px 40px;
  }
}
</style>
