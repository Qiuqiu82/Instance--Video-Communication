import './assets/base.scss'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import router from '@/router'
import '@/assets/icon/iconfont.css'

import { createApp } from 'vue'
import App from './App.vue'

import Header from '@/components/Header.vue'
import Titlebar from '@/components/Titlebar.vue'
import Request from '@/utils/Request'
import { Api } from "@/utils/Api"
import Utils from '@/utils/Utils'
import Verify from '@/utils/Verify'
import Message from '@/utils/Message'
import * as Pinia from 'pinia'
const app = createApp(App);
app.use(Pinia.createPinia());
app.use(ElementPlus);
app.use(router);

app.component('Header', Header);
app.component('Titlebar', Titlebar);


app.config.globalProperties.Request = Request;
app.config.globalProperties.Api = Api;
app.config.globalProperties.Utils = Utils;
app.config.globalProperties.Verify = Verify;
app.config.globalProperties.Message = Message;
app.mount('#app')
