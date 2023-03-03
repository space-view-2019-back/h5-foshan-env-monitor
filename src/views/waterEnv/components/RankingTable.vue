<template>
	<vxe-table
		border
		:max-height="maxHeight"
		:row-config="{ isCurrent: true,isHover: true }"
		:data="rankingData"
		:loading="water.rankingLoading"
		stripe
		align="center"
		show-overflow
	>
		<vxe-column
			v-if="showFields.includes('sortable')"
			:width="50"
			field="index"
			title="排名"
			sortable
		></vxe-column>
		<vxe-column v-if="showFields.includes('city')" field="city" title="名称" show-overflow>
			<template #default="{ row }">
				<span class="btn" quaternary @click="flyTo(row.city)"> {{ row.city }} </span>
			</template>
		</vxe-column>
		<vxe-column
			v-if="showFields.includes('value')"
			field="value"
			:title="`${water.currentIndex.label}`"
			width="100"
		></vxe-column>
		<vxe-column v-if="showFields.includes('level')" field="level" title="水质类别"></vxe-column>
		<vxe-column v-if="showFields.includes('info')" field="info" title="详情" show-overflow>
			<template #default="{ row }">
				<span v-if="row.info"> {{ row.info }}</span>
				<span class="btn" quaternary v-else @click="showInfo"> 详情 </span>
			</template>
		</vxe-column>
	</vxe-table>
</template>

<script lang="ts" setup>
import moment from 'moment'
import { reactive, defineEmits, ref, onMounted, defineProps, withDefaults, watch } from 'vue'
import { useGetStreetTownRanking } from '../hooks/index'
import { waterStore } from '@/store/modules/water'
import MapUtility from '@/utils/MapUtility'
import { rankingTypeENUM } from '../enum'

const Emits = defineEmits(['showInfo'])

type propsType = {
	isOpen?: boolean
}
const props = withDefaults(defineProps<propsType>(), {
	isOpen: false,
})

const showFields = ref<string[]>(['sortable', 'city', 'value', 'level', 'info'])
const minFields = ['sortable', 'city']
const fields = ['sortable', 'city', 'value', 'level', 'info']

const water = waterStore()

// 获取排名数据
const rankingData = useGetStreetTownRanking()
water.setRankingTime(moment('2022-08-01').format('YYYY-MM-DD'))

watch([() => props.isOpen], () => {
	showFields.value = props.isOpen ? fields : minFields
})

const showInfo = () => {
	Emits('showInfo')
}
const flyTo = (name: string) => {
	if (water.rankingType == '街镇') {
		MapUtility.instance().zoomToStreet(name)
	} else if (water.rankingType == '断面') {
		MapUtility.instance().zoomToRiver(name)
	} else if (water.rankingType == '水库') {
		MapUtility.instance().zoomToReservoir(name)
	}
}

const maxHeight = ref(0)
onMounted(() => {
	setTimeout(() => {
		maxHeight.value = (document.querySelector('.ranking .table') as HTMLElement).clientHeight
		maxHeight.value = maxHeight.value < 100 ? 200 : maxHeight.value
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
