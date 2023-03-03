<template>
	<div id="EnvironmentTable">
		<vxe-table
			align="center"
			:data="data"
			:row-config="{ isCurrent: true, isHover: true }"
			show-overflow
			:max-height="maxHeight"
			:loading="ecology.ecologyTableLoading"
		>
			<vxe-column
				v-if="isOpen || closeField.includes('seq')"
				type="seq"
				width="35"
				title="序号"
			></vxe-column>
			<vxe-column v-if="isOpen || closeField.includes('xzmc')" field="xzmc" title="名称">
				<template #default="{ row }">
					<span style="cursor: pointer" @click="setStreetTown(row.xzmc)"> {{ row.xzmc }} </span>
				</template>
			</vxe-column>
			<vxe-column v-if="isOpen || closeField.includes('age')" field="age" title="详情" width="45"
				>详情</vxe-column
			>
		</vxe-table>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, withDefaults, defineProps } from 'vue'
import { useGetEcologyData } from '../hooks/index'
import { ecologyStore } from '@/store/modules/ecology'
import MapUtility from '@/utils/MapUtility'

const maxHeight = ref(0)

const closeField = ref(['xzmc', 'count'])

type PropsType = {
	isOpen: boolean
}

const ecology = ecologyStore()
const props = withDefaults(defineProps<PropsType>(), {
	isOpen: true,
})

const setStreetTown = (xzmc: string) => {
	ecology.setStreetTown(xzmc)
	switch (ecology.ecologyTableType) {
		case '饮用水保护地':
			MapUtility.instance().zoomToWaterProtection(xzmc)
			break
		case '水站':
			MapUtility.instance().zoomToWaterStation(xzmc)
			break
		case '空气站':
			MapUtility.instance().zoomToStation(xzmc)
			break
		case '街镇':
			MapUtility.instance().zoomToStreet(xzmc)
			break
		default:
			break
	}
}

onMounted(() => {
	maxHeight.value = (document.querySelector('.table #EnvironmentTable') as HTMLElement).clientHeight
})

const data = useGetEcologyData()
</script>

<style lang="scss" scoped>
#EnvironmentTable {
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
