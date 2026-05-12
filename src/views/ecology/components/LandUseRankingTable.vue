<template>
	<div id="LandUseRankingTable">
		<vxe-table
			align="center"
			:data="data"
			:row-config="{ isCurrent: true, isHover: true }"
			show-overflow
			:max-height="maxHeight"
			:loading="ecology.landUseTableLoading"
		>
			<vxe-column
				v-if="isOpen || closeField.includes('seq')"
				type="seq"
				min-width="40"
				title="序号"
			></vxe-column>
			<vxe-column
				v-if="isOpen || closeField.includes('sszj')"
				field="sszj"
				title="所属范围"
				min-width="70"
				sortable
			>
				<template #default="{ row }">
					<span style="cursor: pointer" @click="zoomToChange(row)"> {{ row.sszj }} </span>
				</template>
			</vxe-column>
			<vxe-column
				v-if="isOpen || closeField.includes('bhx')"
				field="bhx"
				title="原有类型"
				min-width="60"
			></vxe-column>
			<vxe-column
				v-if="isOpen || closeField.includes('bhh')"
				field="bhh"
				min-width="60"
				title="变化类型"
			></vxe-column>
			<vxe-column
				v-if="isOpen || closeField.includes('mj')"
				field="mj"
				title="变化面积"
				min-
				min-width="70"
				sortable
			>
				<template #default="{ row }">
					<span> {{ getValue(row.mj) }} </span>
				</template>
			</vxe-column>
		</vxe-table>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, withDefaults } from 'vue'
import { useGetLandUseData } from '../hooks/index'
import { ecologyStore } from '@/store/modules/ecology'
import { GeoJSON } from 'ol/format'
import { Feature } from 'ol'
import MapUtility from '@/utils/MapUtility'

type PropsType = {
	isOpen: boolean
}
const maxHeight = ref(0)
const closeField = ref(['sszj', 'mj'])
const ecology = ecologyStore()
const getValue = (value: number) => {
	return value % 1 === 0 ? value : Number(value).toFixed(2)
}
const props = withDefaults(defineProps<PropsType>(), {
	isOpen: true,
})

onMounted(() => {
	maxHeight.value = (document.querySelector('.table #EnvironmentTable') as HTMLElement).clientHeight
})
onMounted(() => {
	setTimeout(() => {
		maxHeight.value = (
			document.querySelector('.table #LandUseRankingTable') as HTMLElement
		).clientHeight
	}, 1000)
})

const data = useGetLandUseData()

function zoomToChange(row: any) {
	console.log(row)
	const geo = JSON.parse(row.geometry)
	const geometry = new GeoJSON().readGeometry(geo)
	const fet = new Feature(geometry)
	MapUtility.instance().ZoomToTarget('', '', [], fet)
}
</script>

<style lang="scss" scoped>
#LandUseRankingTable {
	height: 100%;
	background-color: #0b1d3a;

	::v-deep(.vxe-table .vxe-body--column) {
		height: 28px !important;
		line-height: 28px !important;
	}

	::v-deep(.vxe-header--column) {
		height: 28px !important;
		line-height: 28px !important;
	}
}
</style>
