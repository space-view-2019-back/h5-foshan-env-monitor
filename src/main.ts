import { createApp } from 'vue'
import router from './router/index'
import { setupStore } from '@/store'
import App from './App.vue'
import VXETable from 'vxe-table'
import 'vxe-table/lib/style.css'
import 'cesium/Build/Cesium/Widgets/widgets.css'
import * as Cesium from 'cesium'

import '@/utils/toRem'

/* 系统全局样式引入 */
import '@/styles/index.scss'

// document.oncontextmenu = function (event) {
// 	event.preventDefault()
// }
// window.Cesium = Cesium
// The URL on your server where CesiumJS's static files are hosted.

declare global {
	interface Window {
		Cesium: typeof Cesium
		CESIUM_BASE_URL: string
	}
}

window.Cesium = Cesium
window.CESIUM_BASE_URL = '/Cesium'
const app = createApp(App).use(router).use(VXETable)
setupStore(app)
app.mount('#app')
