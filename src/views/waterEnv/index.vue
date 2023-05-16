<template>
	<div class="water">
		<Header title="佛山水环境“天眼”监控系统" index="WQI" :value="59" />
		<CurrentWeather />
		<Map />
		<ToolBar />
		<Information />
		<StatusBar class="StatusBar" />
		<MonthBar :data="times" @chang-time="water.setSearchTime" />
		<SearchVue />
		<!-- 蒙层 -->
		<div :class="{ close: !Store.open }">
			<div class="mask-top" />
			<div class="mask-right" />
			<div class="mask-bottom" />
			<div class="mask-left" :class="{ clone: !water.isOpen }" />
		</div>
	</div>
</template>
<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import CurrentWeather from '@/components/CurrentWeather.vue'
import Map from './components/Map.vue'
import Header from '@/components/header.vue'
import ToolBar from './components/Toolbar.vue'
import Information from './components/InformationBar.vue'
import { airStore } from '@/store/modules/air'
import StatusBar from './components/StatusBar.vue'
import MonthBar from '@/components/MonthBar.vue'
import { getWaterTimeList } from '@/api/waterEnv/index'
import { getWaterTimeListModal } from '@/api/waterEnv/modal/basicModal'
import { waterStore } from '@/store/modules/water'
import SearchVue from '@/components/Search.vue'

const Store = airStore()
const water = waterStore()

const times = ref<getWaterTimeListModal[]>()
onMounted(async () => {
	// const res = await getWaterTimeList()
	// times.value = [...res.data.data, ...res.data.data]

	times.value = [
		{
			id: '1593071005201154051',
			type: 2,
			time: '2022-03-01 00:00:00',
			label: '2022-03-01',
			insertTime: '2022-11-17T10:38:20.122',
		},
		{
			id: '1593071005201154052',
			type: 2,
			time: '2022-04-08 00:00:00',
			label: '2022-04-08',
			insertTime: '2022-11-17T10:38:20.122',
		},
		{
			id: '1593071005201154053',
			type: 2,
			time: '2022-04-09 00:00:00',
			label: '2022-04-09',
			insertTime: '2022-11-17T10:38:20.122',
		},
		{
			id: '1593071005201154054',
			type: 2,
			time: '2022-09-01 00:00:00',
			label: '2022-09-01',
			insertTime: '2022-11-17T10:38:20.122',
		},
	]
})
</script>

<style lang="scss" scoped>
.mask-top {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 60px;
	background: url(@/assets/images/mask-top.png);
	background-size: 100% 100%;
}

.mask-right {
	position: absolute;
	top: 0;
	right: 0;
	width: 125px;
	height: 100%;
	background: url(@/assets/imagesWater/mask-right.png);
	background-size: 100% 100%;
}

.mask-bottom {
	position: absolute;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 50px;
	background: url(@/assets/imagesWater/mask-bottom.png);
	background-size: 100% 100%;
}

.mask-left {
	position: absolute;
	top: 0;
	left: 0;
	width: 427px;
	height: 100%;
	background: url(@/assets/imagesWater/mask-left.png);
	background-size: 100% 100%;
	transition: all 0.5s;
}

.clone {
	width: 227px;
}

.StatusBar {
	position: fixed;
	bottom: 47px;
	right: 10px;
	z-index: 11;
}

.time-line {
	position: fixed;
	bottom: 20px;
	left: 50%;
	width: 1507px;
	height: 60px;
	transform: translateX(-50%);
	background: url(@/assets/imagesWater/time-line.png);
	background-size: 100% 100%;
	z-index: 111;
}
</style>
