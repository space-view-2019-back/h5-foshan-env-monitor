<template>
	<div class="ecology">
		<Header title="佛山生态环境变化“天眼”监控系统" index="AQI" value="20" />
		<Map />
		<CurrentWeather />
		<InformationBar />
		<Toolbar />
		<MonthBar v-show="ecology.showImage" :data="data" class="month-bar" />
		<Foot />

		<EditModal />
		<SelectDateSwipe />
		<SearchVue />

		<PictureDialogVue />
		<!-- 蒙层 -->
		<div :class="{ close: !ecology.isOpen }">
			<div class="mask-top" />
			<div class="mask-right" />
			<div class="mask-bottom" />
			<div class="mask-left" />
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Header from '@/components/header.vue'
import CurrentWeather from '@/components/CurrentWeather.vue'
import InformationBar from './components/InformationBar.vue'
import Toolbar from './components/Toolbar.vue'
import MonthBar from '@/components/MonthBar.vue'
import Foot from './components/foot.vue'
import EditModal from './components/EditModal.vue'
import { ecologyStore } from '@/store/modules/ecology'
import Map from './components/Map.vue'
import SelectDateSwipe from './components/SelectDateSwipe.vue'
import SearchVue from '@/components/Search.vue'
import { useGetTimeList } from './hooks/index'
import PictureDialogVue from './components/PictureDialog.vue'
import { timeList } from './hooks/const'

const ecology = ecologyStore()
const data = ref()
onMounted(() => {
	data.value = timeList
})
</script>

<style lang="scss" scoped>
.ecology {
	height: 100vh;
	background-color: #000;
	::v-deep(.month-bar) {
		bottom: 80px;
		.item {
			width: 200px !important;
		}
		.end {
			width: 16px !important;
		}
	}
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
	width: 430px;
	height: 100%;
	background: url(@/assets/images/mask-left.png);
	background-size: 100% 100%;
	transition: all 0.5s;
}

.close {
	.mask-left {
		width: 320px;
	}
}
</style>
