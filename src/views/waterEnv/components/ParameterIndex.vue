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
			class="parameterIndexTable"
		>
			<vxe-column :width="50" title="序号" type="seq"></vxe-column>
			<vxe-column :minWidth="180" title="断面名称" field="name"></vxe-column>
			<vxe-column :minWidth="100" title="监测断面类型" field="type"></vxe-column>
			<vxe-column :minWidth="140" title="所属河流" field="filed1"></vxe-column>
			<vxe-column :minWidth="80" title="WQI" field="wqi"></vxe-column>
			<vxe-column :minWidth="80" title="CODMn" field="codmn"></vxe-column>
			<vxe-column :minWidth="80" title="溶解氧 " field="do"></vxe-column>
			<vxe-column :minWidth="80" title="氨氮" field="nh3n"></vxe-column>
			<vxe-column :minWidth="80" title="PH" field="ph"></vxe-column>
			<vxe-column :minWidth="80" title="COD" field="cod"></vxe-column>
			<vxe-column :minWidth="80" title="总磷" field="tn"></vxe-column>
			<vxe-column :minWidth="80" title="叶绿素" field="chla"></vxe-column>
			<vxe-column :minWidth="80" title="富营养化" field="tli"></vxe-column>
			<vxe-column :minWidth="80" title="透明度" field="sd"></vxe-column>
			<vxe-column :minWidth="80" title="BOD5" field="bod"></vxe-column>
			<vxe-column :minWidth="80" title="悬浊度" field="turb"></vxe-column>
		</vxe-table>

		<NModal
			v-model:show="cuveChartVisbel"
			class="cuve-chart"
			preset="card"
			size="huge"
			:bordered="false"
			style="width: 55%"
		>
			<!-- <CurveChart :visble="cuveChartVisbel" @close="closeCurveChart" :indexType="indexType" /> -->
		</NModal>
	</div>
</template>

<script setup lang="ts">
import { reactive, onMounted, ref } from 'vue'
import { NModal, NCard } from 'naive-ui'
import { VxeGridProps } from 'vxe-table'
import { getWaterParam } from '@/api/waterEnv/index'
import { getWaterParamModal } from '@/api/waterEnv/modal/basicModal'
import CurveChart from './CurveChart.vue'
import { waterParam } from '../hooks/const'

const tableData = ref<getWaterParamModal[]>()
const loading = ref<boolean>(false)
onMounted(async () => {
	loading.value = true
	// const res = await getWaterParam()
	// const { success, info } = res.data
	// if (success) {
	// 	tableData.value = info
	// }
	tableData.value = waterParam
	loading.value = false
})

const cuveChartVisbel = ref(false)
const indexType = ref('API')
const toCurveChart = (type) => {
	indexType.value = type
	cuveChartVisbel.value = true
}
const closeCurveChart = () => {
	cuveChartVisbel.value = false
}
</script>
