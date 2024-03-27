<template>
	<div class="water">
		<Header title="佛山市2023年时序形变监测服务平台" :hideIndex="true" />
		<CurrentWeather />
		<Map />
		<img class="img" :src="bianxingUrl" alt="" />
		<!-- 蒙层 -->
		<!-- <div :class="{ close: true }">
			<div class="mask-top" />
			<div class="mask-right" />
			<div class="mask-bottom" />
			<div class="mask-left" :class="{ clone: true }" />
		</div> -->
	</div>
</template>
<script lang="ts" setup>
import CurrentWeather from '@/components/CurrentWeather.vue'
import Map from './components/Map.vue'
import Header from '@/components/header.vue'
import bianxingUrl from '@/assets/imagesWater/bianxing.png'
</script>

<style lang="scss" scoped>
.img {
	position: absolute;
	right: 20px;
	bottom: 20px;
	width: 120px;
	border-radius: 5px;
	z-index: 1;
	overflow: hidden;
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
</style>
