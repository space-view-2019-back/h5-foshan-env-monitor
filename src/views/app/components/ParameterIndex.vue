<template>
	<div>
		<vxe-table
			border
			stripe
			:height="500"
			align="center"
			:loading="loading"
			:columnConfig="{ resizable: true }"
			:rowConfig="{ isHover: true }"
			:data="tableData"
			show-header-overflow
			show-overflow
			class="parameterIndexTableApi"
			v-if="air.parameterIndexValue === 'AQI'"
		>
			<vxe-column :width="50" title="排名" type="seq"></vxe-column>
			<vxe-column
				:minWidth="180"
				:title="air.ParameterIndexDataType.label"
				field="name"
			></vxe-column>
			<vxe-colgroup title="AQI指标">
				<vxe-column field="aqi" title="空气质量指数" :minWidth="100">
					<template #default="{ row }">
						<span> {{ row.aqi || '--' }} </span>
					</template>
				</vxe-column>
				<vxe-column field="aqiLevel" title="空气质量情况" :minWidth="100">
					<template #default="{ row }">
						<span>
							{{ row.aqiLevel || '--' }}
						</span>
					</template>
				</vxe-column>

				<vxe-column field="aqiMax" title="最大值" :minWidth="70">
					<template #default="{ row }">
						<span>
							{{ row.aqiMax || '--' }}
						</span>
					</template>
				</vxe-column>
				<vxe-column field="aqiLevel" title="最大污染时间" :minWidth="110">
					<template #default="{ row }">
						<span> {{ toBJ_Timestamp(row.maxTime) || '--' }} </span>
					</template>
				</vxe-column>
				<vxe-column
					field="errorList"
					title="首要污染物"
					:minWidth="90"
					show-header-overflow
					show-overflow
				>
					<template #default="{ row }">
						<span> {{ row.errorList?.replace('_', '.') || '--' }} </span>
					</template>
				</vxe-column>
			</vxe-colgroup>

			<vxe-colgroup title="PM10" align="center">
				<vxe-column field="pm10" title="(ug/m3)" :minWidth="60">
					<template #default="{ row }">
						<span>
							{{ row.pm10 || '--' }}
						</span>
					</template>
				</vxe-column>
			</vxe-colgroup>

			<vxe-colgroup title="pm2.5" align="center">
				<vxe-column field="pm10" title="(ug/m3)" :minWidth="60">
					<template #default="{ row }">
						<span>
							{{ row.pm2_5 || '--' }}
						</span>
					</template></vxe-column
				>
			</vxe-colgroup>

			<vxe-colgroup title="SO2" align="center">
				<vxe-column field="so2" title="(ug/m3)" :minWidth="60">
					<template #default="{ row }">
						<span>
							{{ row.so2 || '--' }}
						</span>
					</template></vxe-column
				>
			</vxe-colgroup>

			<vxe-colgroup title="NO2" align="center">
				<vxe-column field="no2" title="(ug/m3)" :minWidth="60">
					<template #default="{ row }">
						<span>
							{{ row.no2 || '--' }}
						</span>
					</template></vxe-column
				>
			</vxe-colgroup>

			<vxe-colgroup title="CO" align="center">
				<vxe-column field="co" title="(mg/m3)" :minWidth="60">
					<template #default="{ row }">
						<span>
							{{ row.co || '--' }}
						</span>
					</template></vxe-column
				>
			</vxe-colgroup>

			<vxe-colgroup title="O3" align="center">
				<vxe-column field="o3" title="(ug/m3)" :minWidth="60">
					<template #default="{ row }">
						<span>
							{{ row.o3 || '--' }}
						</span>
					</template></vxe-column
				>
			</vxe-colgroup>
			<vxe-column :minWidth="40" title="详情" field="info">
				<span class="info" @click="toCurveChart(air.parameterIndexValue)" style="cursor: pointer"
					>详情</span
				>
			</vxe-column>
		</vxe-table>


		<vxe-table
			border
			stripe
			:height="500"
			align="center"
			:loading="loading"
			:columnConfig="{ resizable: true }"
			:rowConfig="{ isHover: true }"
			:data="tableData"
			show-header-overflow
			show-overflow
			class="parameterIndexTable"
			v-else
		>
			<vxe-column :width="50" title="排名" type="seq"> </vxe-column>
			<vxe-column :minWidth="180" :title="air.ParameterIndexDataType.label" field="name">
				<template #default="{ row }">
					<span>
						{{ row.name || '--' }}
					</span>
				</template>
			</vxe-column>
			<vxe-column :minWidth="100" title="平均值" field="avgValue">
				<template #default="{ row }">
					<span>
						{{ row.avgValue || '--' }}
					</span>
				</template>
			</vxe-column>
			<vxe-column :minWidth="140" title="IAQI" field="avgIaqiValue">
				<template #default="{ row }">
					<span>
						{{ row.avgIaqiValue || '--' }}
					</span>
				</template>
			</vxe-column>
			<vxe-column :minWidth="140" title="质量等级" field="avgLevel">
				<template #default="{ row }">
					<span>
						{{ row.avgLevel || '--' }}
					</span>
				</template>
			</vxe-column>
			<vxe-column :minWidth="140" title="最大值" field="time">
				<template #default="{ row }">
					<span>
						{{ row.maxValue || '--' }}
					</span>
				</template>
			</vxe-column>
			<vxe-column :minWidth="140" title="最大值时间" field="time">
				<template #default="{ row }">
					<span> {{ toBJ_Timestamp(row.maxTime) || '--' }} </span>
				</template></vxe-column
			>
			<vxe-column :minWidth="50" title="详情" field="info">
				<template #default="{ row }">
					<span @click="toCurveChart(air.parameterIndexValue)" style="cursor: pointer"> 详情 </span>
				</template>
			</vxe-column>
		</vxe-table>

		<NModal
			v-model:show="cuveChartVisible"
			class="cuve-chart"
			preset="card"
			size="huge"
			:bordered="false"
			style="width: 55%"
		>
			<CurveChart :indexType="indexType" @close="closeCurveChart" />
		</NModal>
	</div>
</template>

<script setup lang="ts">
import { ref, Ref } from 'vue'
import { NModal } from 'naive-ui'
import CurveChart from './CurveChart.vue'
import { airStore } from '@/store/modules/air'
import { toBJ_Timestamp } from '@/utils/Date'
import { useParameterIndexTableList } from '../hooks/index'

type PropsType = {
	paramIndexTimes: Ref
}

const props = defineProps<PropsType>()

const air = airStore()

const { loading, tableData } = useParameterIndexTableList(props.paramIndexTimes)

const cuveChartVisible = ref(false)
const indexType = ref('API')
const toCurveChart = (type: string) => {
	indexType.value = type
		console.log(type, 'type');
	cuveChartVisible.value = true
}
const closeCurveChart = () => {
	cuveChartVisible.value = false
}
</script>
