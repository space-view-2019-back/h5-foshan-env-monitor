<template>
	<div class="cuve-chart-body">
		<div class="centent">
			<div class="hader">
				<div class="mack">
					<img src="@/assets/images/mack.png" alt="" />
				</div>
				<div class="centent-title">
					<div class="text title">
						{{ air.nationalStationName && air.nationalStationName + '站' }}大气参数曲线
					</div>
					<div class="btns">
						<div class="btn prohibit">详情</div>
						<div class="btn NSelect">
							<Select :options="airData.options" @change="indexChange" :value="typeValue">
								<span class="text">{{
									typeValue ? typeValue?.replace('_', '.') : air.currentIndex?.replace('_', '.')
								}}</span>
							</Select>
						</div>
						<div class="btn time">
							<SelectDate
								type="datetimerange"
								format="yyyy-MM-DD HH:mm:ss"
								@change="change"
								:show-close="false"
								:value="defaultsValue"
							/>
						</div>
					</div>
					<div class="close" @click="close">×</div>
				</div>
			</div>
			<div class="loading" v-if="loading">
				<!-- <NSpin :show="loading" size="small" stroke="#fff" /> -->
			</div>
			<div id="chart" v-else>
				<div id="cuve-chart"></div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { onMounted, defineProps, withDefaults, nextTick, defineEmits, ref, watch } from 'vue'
import * as echarts from 'echarts'
import SelectDate from '@/components/selectDate.vue'
import { getCurveChartApi } from '@/api/atmosphere/chart'
import { airStore } from '@/store/modules/air'
import Select from '@/components/Select.vue'
import { getTimeInAnHour } from '@/utils/Date'
import { asyncData } from '@/store/modules/asyncData'
import { timeStore } from '@/store/modules/time'

type EChartsOption = echarts.EChartsOption

type PropsType = {
	indexType?: string
	initType?: string
}

const Emits = defineEmits(['close'])

const props = withDefaults(defineProps<PropsType>(), {
	indexType: '',
	initType: '', // 初始时间类型
})

const air = airStore()

const { currentDate, currentTime } = timeStore()
const startTime = new Date(`${currentDate} ${currentTime}`).getTime()

const { airData } = asyncData()
const loading = ref<boolean>(false)

var option: EChartsOption | any

const initOption = () => {
	let unit = ''
	if (typeValue.value !== 'AQI') {
		unit = typeValue.value === 'CO' ? 'mg/m3' : 'μg/m3'
	}
	option = {
		title: {
			subtext: `单位  ${unit}`,
			subtextStyle: {
				color: 'rgba(153, 179, 200, 1)',
			},
		},
		legend: {
			data: ['遥感曲线', '污染限值', '实时曲线', '预测曲线'],
			icon: 'rect',
			textStyle: {
				color: 'rgba(153, 179, 200, 1)',
			},
			right: 50,
		},
		tooltip: {
			trigger: 'axis',
			backgroundColor: 'rgba(6, 21, 47, 0.7)',
			borderColor: '#083158',
			textStyle: {
				color: '#b0d8f5',
				fontSize: 12,
			},
			valueFormatter(value) {
				return value % 1 === 0 ? value : Number(value).toFixed(2)
			},
		},
		grid: {
			top: '40px',
			left: '5px',
			right: '15px',
			bottom: '5px',
			containLabel: true,
		},
		xAxis: {
			type: 'category',
			data: ['1月', '2月', '3月', '4月', '5月'],
			axisLabel: {
				color: 'rgba(153, 179, 200, 1)',
				align: 'left',
			},
			splitLine: {
				show: false,
			},
		},
		dataZoom: [
			{
				type: 'inside',
			},
		],
		yAxis: {
			type: 'value',
			axisLabel: {
				color: 'rgba(153, 179, 200, 1)',
				formatter: function (value: number) {
					return value % 1 === 0 ? value : parseFloat(value.toFixed(4))
				},
			},
			splitLine: {
				show: false,
			},
			min: (value: any) => {
				return value.min || 0
			},
			max: (value: any) => {
				return value.max || 0
			},
		},
		series: [
			{
				symbol: 'none',
				name: '实时曲线',
				data: [],
				type: 'line',
				smooth: true,
				color: '#88c76b',
			},
			{
				symbol: 'none',
				name: '预测曲线',
				data: [],
				type: 'line',
				smooth: true,
				color: '#4562bf',
			},
			{
				symbol: 'none',
				name: '污染限值',
				data: [],
				type: 'line',
				smooth: true,
				color: '#ff432b',
			},
			{
				symbol: 'none',
				name: '遥感曲线',
				data: [],
				type: 'line',
				smooth: true,
				color: '#ff810c',
			},
		],
	}
}

const typeValue = ref<string>('AQI')
onMounted(async () => {
	initOption()
	if (props.indexType) {
		typeValue.value = props.indexType
	}
})

const indexChange = (val: string) => {
	typeValue.value = val
}

watch([() => typeValue.value], () => {
	initOption()
	change(dateTime.value)
})

const init = () => {
	loading.value = false
	nextTick(() => {
		var chart = document.getElementById('chart')!
		chart.innerHTML = '<div> <div id="cuve-chart"></div>  </div>'
		var chartDom = document.getElementById('cuve-chart')!
		var myChart = echarts.init(chartDom)
		option && myChart.setOption(option)
	})
}

// 时间选择
const dateTime = ref<string[]>([])
let defaultsValue = [getTimeInAnHour(startTime, -24 * 7), getTimeInAnHour(startTime, 18)]
if (props.initType === 'current') {
	defaultsValue = [getTimeInAnHour(Date.now(), -24 * 7), getTimeInAnHour(Date.now(), 18)]
}
let timer: any = ''
const change = (time: string[]) => {
	clearTimeout(timer)
	dateTime.value = time

	timer = setTimeout(() => {
		getCurveChart()
	}, 100)
}
// 获取图表数据
const getCurveChart = async () => {
	const query = {
		paramType: typeValue.value ? typeValue.value?.replace('.', '_') : air.currentIndex,
		siteId: '3350A',
		startTime: dateTime.value[0],
		endTime: dateTime.value[1],
	}
	loading.value = true
	try {
		const res = await getCurveChartApi(query)
		const { success, msg } = res.data
		if (!success) return window.$message.error(msg)
		const { pred, true: current, basic, yg } = res.data.info
		if (!res.data.info.length) {
			setOptions([], [[], [], [], []])
		}
		if (res.data.success) {
			let time = pred.time.length ? pred.time : current.time
			setOptions(time, [current.value, pred.value, basic.value, yg.value])
		}
	} catch (error: any) {
		window.$message.error(error)
	}
}

const setOptions = (xData: any, data: any) => {
	option.xAxis.data = xData
	option.series[0].data = data[0]
	option.series[1].data = data[1]
	option.series[2].data = data[2]
	option.series[3].data = data[3]
	init()
}

const close = () => {
	Emits('close')
}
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
		position: relative;
		flex: 1;
		display: flex;
		padding-left: 36px;
		font-size: 24px;
		color: rgba(176, 216, 245, 1);
		height: 60px;
		line-height: 60px;
		background: url(@/assets/images/subtract.png);
		background-size: 100% 100%;

		.title {
			margin-right: 70px;
		}

		.btns {
			display: flex;
			padding-left: 10px;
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

			.NSelect {
				padding-left: 0;
				::v-deep(.n-select) {
					left: 0;
					width: 120px;
					transform: translateY(-30%);

					.n-base-selection {
						height: auto;
					}
				}
				.text {
					padding-left: 15px;
				}
			}
			.time {
				position: relative;
				background: none;
				width: 350px;
				::v-deep(.select-text) {
					right: auto;
					left: 0;
					width: auto;
					min-width: 100px;
					max-width: 100%;
					height: 60px;
					line-height: 60px;
					font-size: 16px;
					color: rgba(176, 216, 245, 1);
				}
			}
		}

		.close {
			position: absolute;
			right: 20px;
			top: 50%;
			transform: translateY(-50%);
			margin-left: 10px;
			cursor: pointer;
			user-select: none;

			&:hover {
				color: #0c54e9;
			}
		}
	}
}
::v-deep(#cuve-chart) {
	height: 455px;
	width: 100%;
}

.loading {
	height: 455px;
	width: 100%;
	::v-deep(.n-spin-body) {
		text-align: center;
		line-height: 405px;
		display: block;
	}
}
</style>
