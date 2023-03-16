<template>
	<vxe-table
		border
		:max-height="maxHeight"
		:row-config="{ isCurrent: true, isHover: true }"
		:data="data"
		stripe
		:loading="loading"
		align="center"
		show-overflow
	>
		<vxe-column
			v-if="showFields.includes('sortable')"
			:width="70"
			field="id"
			title="排名"
			sortable
		></vxe-column>
		<vxe-column v-if="showFields.includes('name')" field="name" title="名称" show-overflow>
			<template #default="{ row }">
				<span class="btn" quaternary @click="flyToStation(row.name)"> {{ row.name }} </span>
			</template>
		</vxe-column>
		<vxe-column
			v-if="showFields.includes('country')"
			field="country"
			:title="getTitle()"
			show-overflow
			
		>
			<template #default="{ row }" >
				<span class="btn" quaternary @click="flyToStreet(row.country)"> {{ row.country }} </span>
			</template>
		</vxe-column>
		<vxe-column :title="layersStore.currentAirNode?.name">
			<template #default="{ row }">
				<span> {{ getValue(row) }} </span>
			</template>
		</vxe-column>
		<vxe-column v-if="showFields.includes('aqiLevel')" field="aqiLevel" title="空气质量">
			<template #default="{ row }">
				<span> {{ getLevel(row) }} </span>
			</template>
		</vxe-column>

		<vxe-column v-if="showFields.includes('info')" field="info" title="详情" show-overflow>
			<template #default="{ row }">
				<div v-if="row.id">
					<span v-if="row.info"> {{ row.info }}</span>
					<span class="btn" quaternary v-else @click="flyToStreet(row.country)"> 详情 </span>
				</div>
			</template>
		</vxe-column>
	</vxe-table>
</template>

<script lang="ts" setup>
import { ref, onMounted, defineProps, withDefaults, watch } from 'vue'
import { MapLayersStore } from '@/store/modules/MapLayers'
import MapUtility from '@/utils/MapUtility'
import { useRankingTable } from '../hooks/index'
import { airStore } from '@/store/modules/air'
import { indexData } from '../hooks/const'

const air = airStore()
const layersStore = MapLayersStore()

type propsType = {
	isOpen?: boolean
}
const props = withDefaults(defineProps<propsType>(), {
	isOpen: false,
})

// 街镇
const JZFields = ['sortable', 'country', 'value', 'level', 'info']
const JZMinFields = ['sortable', 'country']

// 监测站
const JCZFields = ['sortable', 'name', 'aqiLevel']
const JCZMinFields = ['sortable', 'name']

// 园区排名
const YQFields = ['sortable', 'country', 'value', 'aqiLevel']
const YQMinFields = ['sortable', 'country']

// 重点污染企业
const QYFields = ['sortable', 'country', 'value', 'aqiLevel']
const QYMinFields = ['sortable', 'country']

// 使用的Fields
const showFields = ref<string[]>(JZFields)
watch([() => props.isOpen, () => air.rankingType], () => {
	if (air.rankingType === '街镇') {
		showFields.value = props.isOpen ? JZFields : JZMinFields
	}
	if (air.rankingType === '监测站') {
		showFields.value = props.isOpen ? JCZFields : JCZMinFields
	}
	if (air.rankingType === '重点排污企业') {
		showFields.value = props.isOpen ? YQFields : YQMinFields
	}
	if (air.rankingType === '园区排名') {
		showFields.value = props.isOpen ? QYFields : QYMinFields
	}
})

const loading = ref<boolean>(false)
const getValue = (row: any) => {
	if (air.rankingType === '监测站') {
		return getJCZValue(row)
	}
	if (air.rankingType === '街镇') {
		return row.index[layersStore.currentAirNode?.name || 'api']
	}

	// ---------------------------------------
	const value = indexData.find((i) => i.name === layersStore.currentAirNode?.name)?.value || 1

	// 假设要获取的数值为 num
	const randomRange = value * 0.3 // 计算出数值的30%范围
	const randomNum = Math.random() * randomRange * 2 - randomRange // 生成随机数
	const result = (Number(value) + Number(randomNum)).toFixed(3) // 加上随机数得到最终结果

	return result
}

// 获取监测站值
const getJCZValue = (row: any) => {
	let key = air.currentIndex.toLowerCase()
	if (key === 'aqi') {
		return row[key]
	}
	return row[key]?.value
}

const data = useRankingTable(loading)

const flyToStation = (name: string) => {
	MapUtility.instance().zoomToStation(name)
}

const flyToStreet = (streetName: string) => {
	MapUtility.instance().zoomToStreet(streetName)
}

const getTitle = (): string => {
	if (air.rankingType === '园区排名') {
		return '园区排名'
	}
	if (air.rankingType === '重点排污企业') {
		return '企业排名'
	}
	if (showFields.value.includes('country')) {
		return '街镇排名'
	}
	return '园区排名'
}

const getLevel = (row) => {
	if (air.rankingType === '监测站') {
		return row.aqiLevel
	}
	return row.level
}

// 自动高度
const maxHeight = ref(0)
onMounted(() => {
	setTimeout(() => {
		maxHeight.value = (document.querySelector('.ranking #char') as HTMLElement).clientHeight
	}, 100)
})
</script>

<style lang="scss" scoped>
.btn {
	user-select: none;
	cursor: pointer;
	&:hover {
		color: rgb(0, 131, 254) !important;
	}
}
</style>
