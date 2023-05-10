<template>
	<div id="EnvMonitor" class="air">
		<Notice />
		<Header title="佛山大气环境“天眼”监控系统" />
		<span v-show="!mapStore.is3d"><Map /></span>
		<span v-show="mapStore.is3d"><CesiumMap /></span>
		<ToolBar />
		<Information />
		<ContaminationStatus class="StatusBar" />

		<!-- 底部 -->
		<div class="footer">
			<div id="footer-timeLine" :class="{ hide: mapStore.mapType === 2 }">
				<div id="time-tip">{{ clockStore.getCurrentDate }} {{ clockStore.getCurrentTime }}</div>
				<TimeLine />
				<Animation />
			</div>
			<div :class="{ hide: mapStore.mapType !== 2 }">
				<MonthBar :data="times" @chang-time="water.setSearchTime" />
			</div>
		</div>
		<SearchVue />

		<!-- 蒙层 -->
		<div :class="{ close: !Store.open }">
			<div class="mask-top" />
			<div class="mask-right" />
			<div class="mask-bottom" />
			<div class="mask-left" />
		</div>
	</div>
</template>
<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import Map from './components/Map.vue'
import CesiumMap from './components/CesiumMap.vue'
import ContaminationStatus from '@/components/ContaminationStatus.vue'
import Header from '@/components/header.vue'
import ToolBar from './components/Toolbar.vue'
import Information from './components/InformationBar.vue'
import TimeLine from '@/components/TimeLine.vue'
import Animation from '@/components/Animation.vue'
import { airStore } from '@/store/modules/air'
import { timeStore } from '@/store/modules/time'
import { asyncData } from '@/store/modules/asyncData'
import { useGetTimeLineData, getMonthData } from './hooks/index'
import MonthBar from '@/components/MonthBar.vue'
import Notice from '@/components/Notice.vue'
import { MapLayersStore } from '@/store/modules/MapLayers'
import SearchVue from '@/components/Search.vue'
import { getWaterTimeListModal } from '@/api/waterEnv/modal/basicModal'
import { AirLayers } from './hooks/const'
import { getWaterTimeList } from '@/api/waterEnv/index'
import { getAtmParamType } from '@/api/atmosphere/basic'
import { waterStore } from '@/store/modules/water'
import Bus from '@/utils/eventbus'

const clockStore = timeStore()
const Store = airStore()
const mapStore = MapLayersStore()
const water = waterStore()

const dataStore = asyncData()
dataStore.initIndexOptions(AirLayers)

const is3d = ref(false)
Bus.$on('set3d', (value: boolean) => {
	is3d.value = value
})
useGetTimeLineData()

// const { data: monthData } = getMonthData()

const times = ref<getWaterTimeListModal[]>()
onMounted(async () => {
	const paramTypes =  await getAtmParamType()
	dataStore.initIndexOptions(
		paramTypes.data.info.map((item: any) => ({
			label: item.replace('_', '.'),
			value: item.replace('_', '.'),
		}))
	)

	const res = await getWaterTimeList()
	times.value = [...res.data.data, ...res.data.data]
})
</script>

<style lang="scss" scoped>
#EnvMonitor {
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
}

#time-tip {
	position: absolute;
	margin-left: 171px;
	padding-left: 10px;
	left: 0;
	bottom: 33px;
	width: 147px;
	height: 21px;
	line-height: 21px;
	font-size: 12px;
	color: rgb(199, 230, 255);
	z-index: 11;
	transform: translateX(-50%);
	background: url(@/assets/images/timebox.png);
	background-size: 100% 100%;
}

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
	width: 145px;
	height: 100%;
	background: url(@/assets/images/mask-right.png);
	background-size: 100% 100%;
}
.mask-bottom {
	position: absolute;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 44px;
	background: url(@/assets/images/mask-bottom.png);
	background-size: 100% 100%;
}
.mask-left {
	position: absolute;
	top: 0;
	left: 0;
	width: 470px;
	height: 100%;
	background: url(@/assets/images/mask-left.png);
	background-size: 100% 100%;
	transition: all 0.5s;
}
.StatusBar {
	position: fixed;
	bottom: 55px;
	right: 10px;
	z-index: 11;
}

.close {
	.mask-left {
		width: 340px;
		background-size: 100% 100%;
		transition: all 0.5s;
	}
}
</style>
