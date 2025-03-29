<template>
	<div class="ecology">
		<Header title="佛北战新产业园" hideIndex />
		<Map />
		<CurrentWeather hiddenWeather />

		<SelectDateSwipe />
	</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Header from '@/components/header.vue'
import CurrentWeather from '@/components/CurrentWeather.vue'
import Map from './components/Map.vue'
import SelectDateSwipe from './components/SelectDateSwipe.vue'
import { timeList } from './hooks/const'

const data = ref([])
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
