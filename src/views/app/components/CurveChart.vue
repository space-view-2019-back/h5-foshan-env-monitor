<template>
	<div class="cuve-chart-body">
		<div class="centent">
			<div class="hader">
				<div class="mack">
					<img src="@/assets/images/mack.png" alt="" />
				</div>
				<div class="centent-title">
					<div class="text title">{{ air.nationalStationName }}站大气参数曲线</div>
					<div class="btns">
						<div class="btn NSelect">
							<Select
								:options="asData.airData.monitorOptions"
								:value="monitor"
								@change="monitorChange"
							>
								<span class="text">{{ monitor }}</span>
							</Select>
						</div>
						<div class="btn NSelect">
							<Select :options="timeType" :value="typeValue.value" @change="getType">
								<span class="text">{{ typeValue.label }}</span>
							</Select>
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
import { getCurveChartApi } from '@/api/atmosphere/chart'
import { airStore } from '@/store/modules/air'
import Select from '@/components/Select.vue'
import { timeStore } from '@/store/modules/time'
import { asyncData } from '@/store/modules/asyncData'
import { defaultParamValue } from '@/config/index'
import Bus from '@/utils/eventbus'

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
const asData = asyncData()

const { currentDate, currentTime } = timeStore()
const loading = ref<boolean>(false)

var option: EChartsOption | any

const timeType = [
	{
		label: '按小时',
		value: 'AQI',
	},
	{
		label: '按天',
		value: 'AQI_daily',
	},
]
const getType = (value: string) => {
	typeValue.value = timeType.find((item) => item.value === value) || timeType[0]

	// typeValue.value = label.value.replace('_', '.')
	// return label.label
}

// ----------------------------------------------------------------
const monitor = ref<string>(defaultParamValue)
const monitorChange = (value: string) => {
	monitor.value = value
	change()
}
Bus.$on('monitorChange', (value: string) => {
	monitorChange(value)
})
const getMonitorId = (value: string) => {
	return asData.airData.monitorOptions.find((item) => item.value === value)?.id || '1373A'
}

const initOption = () => {
	let unit = ''
	if (typeValue.value.value !== 'AQI') {
		unit = typeValue.value.value === 'CO' ? 'mg/m3' : 'μg/m3'
	}
	option = {
		title: {
			subtext: `单位  ${unit}`,
			subtextStyle: {
				color: 'rgba(153, 179, 200, 1)',
			},
		},
		legend: {
			data: ['实时曲线', '预测曲线'],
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

const typeValue = ref(timeType[0])
onMounted(async () => {
	initOption()
	if (props.indexType) {
		typeValue.value = timeType.find((i) => i.value === props.indexType) || timeType[0]
	}
	change()
})

watch([() => typeValue.value], () => {
	initOption()
	change()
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

let timer: any = ''
const change = () => {
	clearTimeout(timer)

	timer = setTimeout(() => {
		getCurveChart()
	}, 100)
}

// 获取图表数据
const getCurveChart = async () => {
	const query = {
		site_id: getMonitorId(monitor.value),
		data_type: typeValue.value.value,
	}

	loading.value = true
	try {
		const res = await getCurveChartApi(query)
		if (res.data.code === 1) {
			const { pred = [], true: current = [] } = res.data[typeValue.value.value]
			let time = pred.time.length ? pred.time : current.time
			setOptions(time, [current.value, pred.value])
		}
	} catch (error: any) {
		window.$message.error(error)
	}
}

const setOptions = (xData: any, data: any) => {
	option.xAxis.data = xData
	option.series[0].data = data[0]
	option.series[1].data = data[1]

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
			justify-content: flex-end;
			flex: 1;
			padding-right: 100px;
			align-items: center;
			.btn {
				margin-right: 20px;
				text-align: center;
				padding: 0 20px;
				height: 40px;
				line-height: 40px;
				font-size: 14px;
				color: #3d87c4;
				background: url(@/assets/images/select-box.png) no-repeat center;
				background-size: 100% 100%;
				cursor: pointer;
				opacity: 0.9;

				&:hover {
					opacity: 1;
				}
			}

			.NSelect {
				padding-left: 0;
				::v-deep(.n-select) {
					top: 0;
					left: 0;
					.n-base-selection {
						height: auto;
					}
				}
				.text {
					padding-left: 15px;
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
