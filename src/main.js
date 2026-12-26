import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import 'element-plus/dist/index.css';
import './assets/base.css';
import App from './App.vue';
import router from './router';
import { initQyinGlass } from './utils/qyinGlass';
import { useAppStore } from './stores/app';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(ElementPlus, { locale: zhCn, size: 'small' });
app.mount('#app');
// 青音液态玻璃：仅交互时显现晶莹玻璃，保留原有布局、配色与手感
initQyinGlass(useAppStore());
