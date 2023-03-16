<template>
	<div class="Status" :class="[GEP.currentType.value]"></div>
</template>

<script setup lang="ts">
import { gepStore } from '@/store/modules/GEP'

const GEP = gepStore()
</script>

<style lang="scss" scoped>
.Status {
	position: fixed;
	display: flex;
	align-items: center;
	bottom: 22px;
	right: 50px;
	width: 340px;
	height: 31px;
	text-align: center;
	font-size: 12px;
	background-color: rgba($color: #000000, $alpha: 0);
	background-size: cover;
	flex-wrap: nowrap;
}
.全域空间 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/全域空间.png) no-repeat;
	background-size: cover;
}
.畜牧业 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/畜牧业.png) no-repeat;
	background-size: cover;
}
.固碳释氧 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/固碳释氧.png) no-repeat;
	background-size: cover;
}

.洪水调蓄 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/洪水调蓄.png) no-repeat;
	background-size: cover;
}

.空气净化 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/空气净化.png) no-repeat;
	background-size: cover;
}
.林业 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/林业.png) no-repeat;
	background-size: cover;
}
.农业 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/农业.png) no-repeat;
	background-size: cover;
}
.气候调节 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/气候调节.png) no-repeat;
	background-size: cover;
}
.生态能源 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/生态能源.png) no-repeat;
	background-size: cover;
}
.实时大气参数_水质参数 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/实时大气参数_水质参数.png) no-repeat;
	background-size: cover;
}
.水源涵养 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/水源涵养.png) no-repeat;
	background-size: cover;
}
.水质净化 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/水质净化.png) no-repeat;
	background-size: cover;
}
.土壤保持 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/土壤保持.png) no-repeat;
	background-size: cover;
}
.文化服务 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/文化服务.png) no-repeat;
	background-size: cover;
}
.渔业 {
	width: 314px;
	height: 30px;
	background: url(@/assets/GEP/渔业.png) no-repeat;
	background-size: cover;
}
</style>
