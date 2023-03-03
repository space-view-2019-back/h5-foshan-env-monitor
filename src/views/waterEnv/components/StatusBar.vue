<template>
	<div class="status relative" v-if="water.position === '相对值'"></div>
	<div class="status" v-else :class="statusClassName[water.currentIndex.key]"></div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { waterStore } from '@/store/modules/water'
import { statusClassName } from "../enum/index";

const water = waterStore()

</script>

<style lang="scss" scoped>
.status {
	position: absolute;
	right: 0;
	display: flex;
	margin-top: 25px;
	width: 313px;
	height: 29px;
	background: url(@/assets/imagesWater/status/wqi.png);
	background-size: cover;
}
.WQI {
	width: 21rem;
	background-image: url(@/assets/imagesWater/status/wqi.png); // 总磷
}
.TP {
	background-image: url(@/assets/imagesWater/status/pt.png); // 总磷
}

.TN {
	background-image: url(@/assets/imagesWater/status/TN.png); // 总氮
}

.tli {
	background-image: url(@/assets/imagesWater/status/tli.png); // 富营养化
}

.SD {
	background-image: url(@/assets/imagesWater/status/SD.png); // 透明度
}

.NH3N {
	background-image: url(@/assets/imagesWater/status/NH3N.png); // 氨氮
}

.DO {
	background-image: url(@/assets/imagesWater/status/DO.png); // 溶解氧
}

.CODMN {
	background-image: url(@/assets/imagesWater/status/CODMN.png); // 高锰酸钾盐
}

.chl {
	background-image: url(@/assets/imagesWater/status/chl.png); // 叶绿素
}

.COD {
	background-image: url(@/assets/imagesWater/status/COD.png); // 化学需氧量
}

.BOD {
	background-image: url(@/assets/imagesWater/status/BOD.png); // 化学需氧量
}
.pH {
	width: 20rem;
	background-image: url(@/assets/imagesWater/status/PH.png); // pH
}
.none {
	background: none !important;
}

.relative {
	height: 35px;
	background: url(@/assets/images/air-index/relative.png);
	background-size: 100% auto;
}
</style>
