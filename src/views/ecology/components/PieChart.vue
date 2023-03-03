<template>
	<div id="ecology-pic">
		<div id="pic-chart"></div>
	</div>
</template>

<script lang="ts" setup>
import * as echarts from 'echarts'
import { onMounted, defineProps, withDefaults, watch, nextTick, computed } from 'vue'
import { useEcologyPicChartData } from '../hooks/index'
import { getPFMValue } from '@/utils/getValue'

type EChartsOption = echarts.EChartsOption
var option: EChartsOption

type propsType = {
	isOpen: boolean
	type?: string
	data?: any
}

const props = withDefaults(defineProps<propsType>(), {
	isOpen: false,
	data: [],
})

let chartDom: HTMLElement

let myChart

const data = useEcologyPicChartData()

onMounted(() => {
	chartDom = document.getElementById('pic-chart')!
	initChart()
})

const getLabelValue = (m: number) => {
	return m > 1000000 ? getPFMValue(m) : m + '㎡'
}

const radius = ['40%', '70%']
const left = '-5%'
const top = '30%'
const length = 18

const initChart = () => {
	myChart = echarts.init(chartDom)
	option && myChart.setOption(option)
}
const setOption = () => {
	chartDom = document.getElementById('pic-chart')!

	option = {
		tooltip: {
			trigger: 'item',
			textStyle: {
				color: '#FFF',
			},
			borderColor: 'rgba(0,0,0,0)',
			backgroundColor: '#040e2a',
			formatter(value: any) {
				return value.name + ' ' + getPFMValue(value.data.value)
			},
		},

		legend: {
			type: 'scroll',
			right: 30,
			top: 20,
			bottom: 20,
			textStyle: {
				color: '#fff',
			},
		},

		series: [
			{
				color: [
					'#ff8d1a',
					'#5ad8a6',
					'#7e5cf7',
					'#ffff00',
					'#ff9b00',
					'#3ba272',
					'#fc8452',
					'#9a60b4',
					'#ea7ccc',
				],
				name: '',
				type: 'pie',
				radius,
				left,
				top,
				avoidLabelOverlap: false,
				label: {
					alignTo: 'labelLine',
					color: '#fff',
					fontWeight: 'normal',
					formatter(value: any) {
						return value.name + '\r\n' + value.percent + '%'
					},
				},
				emphasis: {
					label: {
						show: true,
						fontSize: '12',
						fontWeight: 'bold',
					},
				},
				labelLine: {
					show: true,
					lineStyle: {
						width: 1,
					},
					length,
					length2: 0,
				},
				data: data.value,
			},
			{
				color: [
					'#ff8d1a',
					'#5ad8a6',
					'#7e5cf7',
					'#ffff00',
					'#ff9b00',
					'#3ba272',
					'#fc8452',
					'#9a60b4',
					'#ea7ccc',
				],
				name: '',
				type: 'pie',
				radius,
				left,
				top,
				avoidLabelOverlap: false,
				label: {
					show: false,
					position: 'center',
				},
				emphasis: {
					label: {
						show: true,
						fontSize: '12',
						fontWeight: 'normal',
						color: '#fff',
					},
				},
				labelLine: {
					show: false,
				},
				data: data.value,
			},
		],
	}
}

const setMinOption = () => {
	chartDom = document.getElementById('min-chart')!
	option = {
		series: [
			{
				color: [
					'#ff8d1a',
					'#5ad8a6',
					'#7e5cf7',
					'#ffff00',
					'#ff9b00',
					'#3ba272',
					'#fc8452',
					'#9a60b4',
					'#ea7ccc',
				],
				name: '',
				type: 'pie',
				radius: ['60%', '90%'],
				avoidLabelOverlap: false,
				label: {
					show: false,
					color: '#fff',
					position: 'center',
					fontWeight: 'normal',
				},
				emphasis: {
					label: {
						show: true,
						fontSize: '12',
						fontWeight: 'bold',
						formatter(value) {
							return value.name + ' \n' + getPFMValue(value.data.value)
						},
					},
				},
				labelLine: {
					show: false,
					lineStyle: {
						width: 1,
					},
					length: 14,
					length2: 0,
				},
				data: data.value,
			},
		],
	}
}
onMounted(() => {
	setOption()
	initChart()
})

watch([() => props.isOpen, () => props.data, () => data.value], () => {
	if (props.isOpen) {
		;(
			document.getElementById('ecology-pic') as HTMLElement
		).innerHTML = `<div id="pic-chart"> </div>`
		nextTick(() => {
			setOption()
			initChart()
		})
	} else {
		;(
			document.getElementById('ecology-pic') as HTMLElement
		).innerHTML = `<div id="min-chart"> </div>`
		nextTick(() => {
			setMinOption()
			initChart()
		})
	}
})
</script>

<style lang="scss" scoped>
#ecology-pic,
#pic-chart {
	width: 100%;
	height: 100%;
}
::v-deep(#ecology-pic) {
	position: relative;
	width: 100%;
	height: 100%;
}
::v-deep(#pic-chart) {
	width: 390px;
	height: 212px;
}

::v-deep(#ecology-pic) {
	position: relative;
	width: 100%;
	height: 100%;
}
::v-deep(#min-chart) {
	margin: 0 auto;
	height: 142px;
	width: 142px;
}
</style>
