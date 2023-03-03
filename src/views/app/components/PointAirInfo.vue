<template>
	<div class="pop">
		<div class="content">
			<span>负责人：{{ pointAirInfo.charger }}</span>
			<span>所属街镇：{{ pointAirInfo.street }}</span>
			<span>{{ pointAirInfo.type + '指数：' + pointAirInfo.value }}</span>
			<span>采集时间：{{ pointAirInfo.collectTime }}</span>
			<span>经纬度：{{ pointAirInfo.location }}</span>
		</div>
	</div>
</template>
<script lang="ts" setup>
import { reactive } from 'vue'

let pointAirInfo = reactive({
	charger: 'XXX',
	street: '滩子口镇滩子口街',
	type: 'AQI',
	value: 65,
	collectTime: '2022-10-25 10:00:00',
	location: 'E106.647916  N29.024436',
})
function setInfo(info: any) {
	pointAirInfo = info
}
</script>
<style lang="scss" scoped>
.pop {
	color: rgba(255, 255, 255, 0.626);
	width: 258px;
	height: 188px;
	background-image: url('@/assets/images/pop.png');
	background-size: 100% 100%;
	.content {
		display: flex;
		flex-direction: column;
		margin-top: 200px;
		margin-left: 22.5px;
		span {
			margin-top: 9px;
		}
	}
}
</style>
