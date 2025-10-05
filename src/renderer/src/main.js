import './assets/base.scss'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import router from '@/router'
import '@/assets/icon/iconfont.css'

import { createApp } from 'vue'
import App from './App.vue'

import Header from '@/components/Header.vue'
import Titlebar from '@/components/Titlebar.vue'

const app = createApp(App);
app.use(ElementPlus);
app.use(router);

app.component('Header', Header);
app.component('Titlebar', Titlebar);
app.mount('#app')
