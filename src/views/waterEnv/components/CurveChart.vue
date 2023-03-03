<template>
	<div class="cuve-chart-body">
		<div class="title">
			<div>綦江市</div>
			<div>区监测点</div>
		</div>
		<div class="centent">
			<div class="hader">
				<div class="mack">
					<img src="@/assets/images/mack.png" alt="" />
				</div>
				<div class="centent-title">
					<div class="text">监测站水质变化趋势图</div>
					<div class="btns">
						<div class="btn">详情</div>
						<div class="btn">时间选择</div>
					</div>
				</div>
			</div>
			<div id="chart">
				<div id="cuve-chart"></div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { onMounted, defineProps, withDefaults, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { NButton } from 'naive-ui'

type EChartsOption = echarts.EChartsOption

type PropsType = {
	visible: boolean
}

const props = withDefaults(defineProps<PropsType>(), {
	visible: false,
})

var option: EChartsOption
option = {
	xAxis: {
		type: 'category',
		data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
	},
	yAxis: {
		type: 'value',
	},
	dataZoom: [
		{
			type: 'inside',
		},
	],
	series: [
		{
			data: [333, 444, 666, 655, 555, 444, 555],
			type: 'line',
			smooth: true,
		},
		{
			data: [555, 444, 222, 333, 111, 544, 333],
			type: 'line',
			smooth: true,
		},
	],
}

onMounted(() => {
	var chart = document.getElementById('chart')!
	chart.innerHTML = '<div> <div id="cuve-chart"></div>  </div>'
	nextTick(() => {
		var chartDom = document.getElementById('cuve-chart')!
		var myChart = echarts.init(chartDom)
		option && myChart.setOption(option)
	})
})
</script>

<style lang="scss" scoped>
.hader {
	display: flex;

	.mack {
		width: 60px;

		img {
			width: 60px;
			height: 60px;
		}
	}

	.centent-title {
		flex: 1;
		display: flex;
		padding-left: 36px;
		font-size: 24px;
		color: rgba(176, 216, 245, 1);
		height: 60px;
		line-height: 60px;
		background: url(@/assets/images/subtract.png);
		background-size: cover;

		.btns {
			display: flex;
			padding-left: 20px;

			.btn {
				padding-left: 20px;
				width: 100px;
				height: 60px;
				line-height: 60px;
				font-size: 16px;
				background: url(@/assets/images/select-time.png) no-repeat center;
				background-size: 100% 100%;
				cursor: pointer;

				&:hover {
					color: rgb(0, 99, 169);
				}
			}
		}
	}
}

::v-deep(#cuve-chart) {
	height: 455px;
	width: 100%;
}
</style>
