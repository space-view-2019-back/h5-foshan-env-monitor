<template>
	<div class="tool-bar">
		<div class="region">
			<FunctionBox align="center" type="medium">
				<div
					class="switch"
					v-for="node in layerNods.keyObjectLayers.value"
					:key="node.id"
					:class="{ prohibit: node.disabled }"
				>
					<SystemCheckBox
						:active="node.active"
						@click="
							() => {
								node.active = !node.active
								store.CheckLayer(store.keyObjectLayers, node.key, node.active)
							}
						"
					>
						{{ node.name }}</SystemCheckBox
					>
				</div>
				<div class="switch">
					<SystemCheckBox :active="store.is3d" @click="store.is3d = !store.is3d">3D</SystemCheckBox>
				</div>
				<div class="switch" v-show="store.is3d">
					<SystemCheckBox
						:active="store.showContour"
						@click="store.showContour = !store.showContour"
						>等高线</SystemCheckBox
					>
				</div>
			</FunctionBox>
		</div>
		<div class="site">
			<FunctionBox align="center" size="title-small" type="atmosphere" title="监测中心">
				<Button align="left" type="observation" @click="showInfo()"> 微站 </Button>
				<div class="prohibit">
					<Button align="left" type="monitor" @click="showWatchTableVisbel" class="monitor">
						瞭望塔
					</Button>
				</div>
			</FunctionBox>
		</div>

		<div class="atmosphereParams">
			<FunctionBox align="center" title="大气参数" type="atmosphere">
				<Button
					v-for="node in layerNods.airLayers.value"
					:active="node.active"
					:disabled="node.disabled"
					@click="airLayersClick(store.airLayers, node.key)"
					:key="node.id"
					>{{ node.name }}</Button
				>
			</FunctionBox>
		</div>
		<div class="location">
			<FunctionBox align="center" type="medium">
				<Button :active="store.mapType == 0" @click="setLocation(0)"> 相对值 </Button>
				<Button :disabled="true" :active="store.mapType == 1" @click="setLocation(1)">
					绝对值
				</Button>
				<Button :disabled="true" :active="store.mapType == 2" @click="setLocation(2)">
					热点网格
				</Button>
			</FunctionBox>
		</div>

		<div class="report">
			<FunctionBox align="center" type="medium">
				<Button @click="clickReport"> 报告 </Button>
				<Button @click="clickWarning"> 报警 </Button>
				<Button @click="showInfo('TJ')"> 统计数据 </Button>
				<Button @click="Measure" :active="measureActive">距离量算</Button>
			</FunctionBox>
		</div>

		<!-- 报警 -->
		<NModal
			v-model:show="showWarning"
			class="warning-table"
			preset="card"
			size="huge"
			:bordered="false"
			:style="{ width: widthRem + 'rem' }"
		>
			<template #header>
				<div class="title warning no-select">
					<div class="mack">
						<img src="@/assets/images/mack.png" alt="" />
					</div>
					<div class="content">
						<div class="title">报警</div>
						<div class="btns">
							<div class="btn type auto">
								<Select
									class="monitor"
									:options="getMonitorOptions"
									:value="airData.warningMonitorType"
									@change="setWarningMonitorType"
								>
									<div class="text textLen">
										{{ airData.warningMonitorType ? airData.warningMonitorType : '所有' }}
									</div>
								</Select>
							</div>
							<div class="btn" @click="showSetting">设置</div>
						</div>
					</div>
				</div>
			</template>
			<NCard class="">
				<Warning
					:data="warningData"
					:total="0"
					:loading="warningLoading"
					:currentPage="warningCurrentPage"
					:showSettingModal="showSettingModalVisible"
					@cloneSetting="cloneSetting"
					@pageChange="warningPageChange"
				/>
			</NCard>
		</NModal>

		<!-- 报告 -->
		<NModal
			v-model:show="showReport"
			preset="card"
			size="huge"
			:bordered="false"
			class="warning-table"
			:style="{ width: widthRem + 'rem' }"
		>
			<template #header>
				<div class="title no-select">
					<div class="mack">
						<img src="@/assets/images/mack.png" alt="" />
					</div>
					<div class="content">
						<div class="title">报告</div>
						<div class="btns">
							<div class="btn type" style="width: 6.2rem" @click="showUploadReport">上传</div>
							<div class="btn type" style="width: 6.2rem">
								<Select
									class="monitor"
									:options="air.reportTypes"
									:value="air.reportType.value"
									@change="air.setReportType"
								>
									<div class="text textLen">
										{{ air.reportType ? air.reportType.label : '类型选择' }}
									</div>
								</Select>
							</div>
							<div class="btn type" :style="{ width: selectDate ? '12rem' : '6.2rem' }">
								<div>{{ selectDate ? getDateFormat() : '时间选择' }}</div>
								<div class="selectDate" @click="usePicker">
									<NDatePicker v-model:value="selectDate" type="daterange" />
								</div>
							</div>
						</div>
					</div>
				</div>
			</template>
			<NCard>
				<Report
					:data="reportData.records"
					:total="reportData.total"
					:loading="reportTableLoading"
					:currentPage="reportCurrentPage"
					:showUploadModal="showUploadModal"
					@cloneUpload="cloneUploadReport"
					@pageChange="pageChange"
				/>
			</NCard>
		</NModal>

		<!-- 监测点位信息表 -->
		<NModal
			v-model:show="watchTableVisbel"
			class="custom-card"
			preset="card"
			size="huge"
			:bordered="false"
			style="width: 30.4375rem"
		>
			<template #header>
				<div class="title">
					<div class="content">监测点位信息表</div>
				</div>
			</template>
			<NCard>
				<WatchTable />
			</NCard>
		</NModal>

		<!-- 微站大气参数实时显示曲线 -->
		<NModal
			v-model:show="cuveChartVisbel"
			class="cuve-chart"
			preset="card"
			size="huge"
			:bordered="false"
			style="width: 55%"
		>
			<CurveChart
				:visble="cuveChartVisbel"
				:initType="curveChartTimeType"
				@close="closeCurveChart"
			/>
		</NModal>

		<!-- 微站大气参数指标总览 -->
		<NModal
			v-model:show="showModal"
			class="parameter-index"
			preset="card"
			size="huge"
			:bordered="false"
			:style="{ width: widthRem + 'rem' }"
		>
			<template #header>
				<div class="title">
					<div class="mack">
						<img src="@/assets/images/mack.png" alt="" />
					</div>
					<div class="content">
						<div class="title">统计中心</div>
						<div class="btns">
							<div class="btn type">
								<Select
									:options="air.systemSelectOptions"
									@change="air.setParameterIndexDataType"
									:value="air.ParameterIndexDataType.value"
								>
									<span class="text">{{ air.ParameterIndexDataType.label }}</span>
								</Select>
							</div>
							<div class="btn index">
								<Select
									:options="airData.options"
									@change="air.setParameterIndexValue"
									:value="air.parameterIndexValue"
								>
									<span class="text">{{ air.parameterIndexValue.replace('_', '.') }}</span>
								</Select>
							</div>
							<div class="select date btn">
								<SelectDate
									type="datetimerange"
									format="yyyy-MM-DD HH:mm:ss"
									@change="change"
									:show-close="false"
									:value="defaultsValue"
									text-align="left"
								/>
							</div>
							<div class="btn" @click="excel" :class="{ prohibit: air.exportLoading }">
								{{ air.exportLoading ? '正在导出...' : '导出' }}
							</div>
						</div>
					</div>
				</div>
			</template>
			<NCard>
				<ParameterIndex :paramIndexTimes="paramIndexTimes" />
			</NCard>
		</NModal>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch, nextTick } from 'vue'
import { NModal, NCard, NDatePicker } from 'naive-ui'
import Button from '@/components/Button.vue'
import FunctionBox from '@/components/FunctionBox.vue'
import WatchTable from './WatchTable.vue'
import CurveChart from './CurveChart.vue'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { storeToRefs } from 'pinia'
import Select from '@/components/Select.vue'
import Bus from '@/utils/eventbus'
import { airStore } from '@/store/modules/air'
import ParameterIndex from './ParameterIndex.vue'
import { useReport } from '../hooks/index'
import { useWarning } from '../hooks/useWarning'
import { asyncData } from '@/store/modules/asyncData'
import { userStore } from '@/store/modules/user'
import Warning from './Warning.vue'
import Report from './Report.vue'
import SystemCheckBox from '@/components/SystemCheckBox.vue'
import SelectDate from '@/components/selectDate.vue'
import { getSystemSelect } from '@/api/atmosphere/index'
import { useDatetimerange } from '@/hooks/useDate'
import * as MeasureUtil from '@/utils/Measure'
import { useDataPicker } from '@/hooks/useDatePicker'
import { format, plusDay } from '@/utils/Date'

const store = MapLayersStore()
const air = airStore()
const layerNods = storeToRefs(store)
const showModal = ref<boolean>(false)
const { airData, setWarningMonitorType } = asyncData()
const user = userStore()
const usePicker = useDataPicker()

const {
	showWarning,
	showSettingModalVisible,
	showSetting,
	cloneSetting,
	data: warningData,
	warningPageChange,
	warningLoading,
	currentPage: warningCurrentPage,
} = useWarning()
const {
	showReport,
	selectDate,
	getDateFormat,
	reportData,
	reportTableLoading,
	showUploadReport,
	showUploadModal,
	cloneUploadReport,
	pageChange,
	currentPage: reportCurrentPage,
} = useReport()

const showInfo = (type?: string) => {
	refresh.value = true
	if (type !== 'TJ') {
		air.setParameterIndexValue('AQI')
	}
	showModal.value = true
}

// 监测点位信息表
const watchTableVisbel = ref<boolean>(false)
const showWatchTableVisbel = () => {
	watchTableVisbel.value = true
}

// 微站大气参数实时显示曲线 watchCuveChartVisbel
const cuveChartVisbel = ref<boolean>(false)
const curveChartTimeType = ref('')
onMounted(() => {
	Bus.$on('curveChart', (type: any) => {
		if (type === 'current') {
			curveChartTimeType.value = type
		}
		cuveChartVisbel.value = true
		nextTick(() => {
			if (type.name != undefined) {
				Bus.$emit('monitorChange', type.name)
			}
		})
	})
})

// 关闭弹窗
const closeCurveChart = () => {
	cuveChartVisbel.value = false
}

// 设置绝对值或相对值
const setLocation = (index: number) => {
	if (index === 0) {
		air.setPosition(true)
	}
	if (index === 1) {
		air.setPosition(false)
	}
	// store.mapType = index
}

const clickWarning = () => {
	showWarning.value = true
}

const clickReport = () => {
	showReport.value = true
}

const getMonitorOptions = computed(() => {
	let all = {
		label: '所有',
		value: '',
		id: '',
	}
	return [all, ...airData.monitorOptions]
})

const widthRem = ref(74.625)
const right = ref(13.0625)
const getParameterIndexWidth = () => {
	let htmlSize: number = Number(document.documentElement.style.fontSize.split('px')[0]) || 0
	let width = document.getElementById('app')?.clientWidth || 0
	let base = 1920
	let t = base / width
	let resolve = 74.625 * t

	widthRem.value = resolve * htmlSize > width ? width * htmlSize * 0.01 : resolve
	if (widthRem.value > 74.625 && width < 1400) {
		let ParameterIndexWidthPX = widthRem.value * htmlSize
		let r = width - ParameterIndexWidthPX
		right.value = r / 2 / htmlSize
	}
}

const getParameterIndexSelect = async () => {
	// const res = await getSystemSelect('TOTAL_CENTER_SELECT')
	const res = '[{"label":"微站","value":"1"}]'
	// air.setSystemSelectOptions(JSON.parse(res.data.info || '[]'))
	air.setSystemSelectOptions(JSON.parse(res || '[]'))
}

onMounted(() => {
	getParameterIndexWidth()
	getParameterIndexSelect()
})

const airLayersClick = (layers: LayerNode[], key: string) => {
	if (store.HideLayer(layers, key)) {
		return
	}
	air.setCurrentIndex(key)
	store.SelectLayer(layers, key)
}

// 时间选择
const paramIndexTimes = ref<string[]>([])

// 时间选择
const defaultsValue = ref([
	new Date(plusDay(format(Date.now(), 'YYYY-MM-DD HH:mm:ss'), -10)),
	new Date(format(Date.now(), 'YYYY-MM-DD HH:mm:ss')),
])
const { dateTime, change, refresh } = useDatetimerange()

watch([() => dateTime.value], () => {
	Bus.$emit('changeParameterIndexTime', dateTime.value)
})

const excel = () => {
	Bus.$emit('parameterIndexExportExcel')
}
const measureActive = ref(false)
const Measure = () => {
	if (measureActive.value) {
		MeasureUtil.removeInteraction()
	} else {
		MeasureUtil.addInteraction()
	}
	measureActive.value = !measureActive.value
}
</script>

<style lang="scss" scoped>
.tool-bar {
	position: absolute;
	top: 85px;
	right: 25px;
	width: 105px;
	height: calc(100% - 160px);
	overflow-y: auto;
	overflow-x: hidden;
	z-index: 1;
	user-select: none;
	&::-webkit-scrollbar {
		width: 0;
		height: 10px;
	}

	&::-webkit-scrollbar-thumb {
		border-radius: 10px;
	}

	.region {
		width: 100%;
		height: 125px;
		padding-top: 5px;
		font-size: 12px;
		.switch {
			padding: 0 5px;
			.check-box {
				margin-top: 5px;
				.check {
					margin-right: 5px;
				}
				::v-deep(.text) {
					text-align: center;
				}
			}

			::v-deep(.n-checkbox-box-wrapper) {
				width: 16px;
				height: 14px;
				.n-checkbox-box {
					width: 14px;
					height: 14px;
					border-radius: 3px;
				}
			}
			::v-deep(.n-checkbox__label) {
				flex: 1;
				display: inline-block;
				text-align: center;
				padding: 0 !important;
				height: 14px;
				line-height: 14px;
			}
		}
		span {
			margin-left: 5px;
		}
	}
}

.site {
	margin-top: 13px;
	width: 100%;
	height: 128px;
	font-size: 14px;
	.function-box {
		::v-deep(.title) {
			font-size: 16px;
		}
		::v-deep .content {
			padding-top: 0px;

			.monitor {
				margin-top: 10px;
			}
		}
	}
}

.atmosphereParams {
	margin-top: 13px;
	width: 100%;
	height: 341px;
	.function-box {
		background-image: url(@/assets/images/atmosphereParams.png);
		::v-deep .content {
			padding-top: 0px;
			button {
				margin-bottom: 10px;
				font-size: 12px;
			}
		}
	}
}

.location {
	margin-top: 13px;
	width: 100%;
	height: 141px;

	::v-deep .content {
		padding-top: 3px;
		button {
			margin-bottom: 10px;
			font-size: 12px;
		}
	}
}

.report {
	margin-top: 13px;
	width: 100%;
	font-size: 16px;

	::v-deep .content {
		padding-top: 5px;
		button {
			margin-bottom: 12px;
		}
	}
}
</style>
