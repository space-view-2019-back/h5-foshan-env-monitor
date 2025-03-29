import { ref, watch, onMounted, Ref, onUnmounted } from 'vue'
import { chartLoading } from '@/config/index'
import {
	getWaterHldmSzjzModal,
	getWaterHldmSzjzQuery,
	getWaterHlzjQualityQuery,
	getWaterBuoyQuery,
} from '@/api/waterEnv/modal/basicModal'
import {
	getWaterHldmSzjz,
	getWaterHlzjQuality,
	getWaterHldmQuality,
	getWaterHlzjSzjz,
	getWaterHlskSzjz,
	getWaterParam,
	buoyDataList,
} from '@/api/waterEnv/index'
import { rankingTypeENUM } from '../enum/index'
import { waterStore } from '@/store/modules/water'
import Emits from '@/utils/eventbus'
import { PicChartColor, EnumPicChartColorType } from '../enum/index'
import { exportExcel } from '@/utils/index'
import { format, plusDay } from '@/utils/Date'
import { useDatetimerange } from '@/hooks/useDate'

// ---------------------
import { Monitors } from '../../app/hooks/const'
import { RankingData } from './const'
// ---------------------

const water = waterStore()

// 获取街道排名
export const useGetStreetTownRanking = () => {
	const data = ref<getWaterHldmSzjzModal[]>()
	watch([() => water.rankingTime, () => water.currentIndex, () => water.rankingType], () => {
		getData()
	})

	const getData = async () => {
		water.rankingLoading = true
		const query: getWaterHldmSzjzQuery = {
			paramType: water.currentIndex.key,
			time: '2022-08-01',
		}

		let res
		// @ts-ignore
		if (rankingTypeENUM[water.rankingType] === 'jz') {
			// 街镇水质排名
			// res = await getWaterHlzjSzjz(query)
		}

		// @ts-ignore
		if (rankingTypeENUM[water.rankingType] === 'dm') {
			// 曲面水质排名
			// res = await getWaterHldmSzjz(query)
		}

		// @ts-ignore
		if (rankingTypeENUM[water.rankingType] === 'sk') {
			// 曲面水库排名
			// res = await getWaterHlskSzjz(query)
		}

		// @ts-ignore
		if (rankingTypeENUM[water.rankingType] === 'zd') {
			// 曲面水库排名
			// res = await getWaterHlskSzjz(query)
		}

		console.log(water.rankingType, Object.keys(RankingData))

		water.rankingLoading = false
		data.value = RankingData[water.rankingType].map((item: any, index: number) => ({
			...item,
			city: item.country || item.city,
			index: index + 1,
		}))

		// const { info, success } = res.data
		// if (success) {
		// 	data.value = info.map((item, index) => ({ ...item, index: index + 1 }))
		// 	return data
		// } else {
		// 	data.value = []
		// 	return data
		// }
	}
	onMounted(() => {
		Emits.$on('changeTiming', () => {
			getData()
		})
	})

	onUnmounted(() => {
		Emits.$off('changeTiming')
	})
	return data
}

// 获取河流断面 | 街镇统计 图表
export const useGetPicData = () => {
	const data = ref<{ name: string; value: string }[]>()
	watch([() => water.statisticsType, () => water.statisticsTime, () => water.currentIndex], () => {
		getData()
	})

	const getData = async () => {
		// 给图表加loading
		const charts = Object.values(water.picChart)
		if (water.picChart) {
			charts.forEach((item) => {
				item.showLoading(chartLoading)
			})
		}
		const query: getWaterHlzjQualityQuery = {
			paramType: water.currentIndex.key,
			time: water.statisticsTime,
		}
		let res

		if (water.statisticsType === '街镇统计') {
			// res = await getWaterHlzjQuality(query)
			res = [
				{
					type: 'II类',
					value: '52',
				},
			]
		} else {
			// res = await getWaterHldmQuality(query)
			res = [
				{
					type: 'II类',
					value: '21',
				},
			]
		}
		data.value = res.map((item) => ({
			name: item.type,
			value: item.value,
			itemStyle: { color: PicChartColor[item.type as EnumPicChartColorType] },
		}))
		// const { info, success } = res.data || {}
		// if (success) {
		// 	let charData = info.map((item) => ({
		// 		name: item.type,
		// 		value: item.value,
		// 		itemStyle: { color: PicChartColor[item.type as EnumPicChartColorType] },
		// 	}))
		// 	console.log(charData, 'charData')

		// 	data.value = charData
		// 	return data
		// } else {
		// 	data.value = []
		// 	return data
		// }
	}
	onMounted(() => {
		Emits.$on('changeTiming', () => {
			getData()
		})
	})

	onUnmounted(() => {
		Emits.$off('changeTiming')
	})
	return data
}

// 获取监测点
type useGetWaterParamDataType = { loading?: Ref; save?: boolean }
export const useGetWaterParamData = (params: useGetWaterParamDataType): Ref => {
	const paramData = ref()
	onMounted(() => {
		getData()
	})

	const getData = async () => {
		try {
			const { loading, save } = params
			if (loading) loading.value = true
			// const res = await getWaterParam()
			// const { success, info } = res.data
			// if (success) {
			// 	paramData.value = info
			// 	// 是否缓存stroe
			// 	if (save && Array.isArray(info)) {
			// 		const options = info.map((item) => ({ label: item.name, value: item.name }))
			// 		water.setWaterParamOptions(options)
			// 	}
			// }
			const options = Monitors.map((item) => ({
				label: item.value,
				value: item.value,
				id: item.siteId,
			}))
			water.setWaterParamOptions(options)
			if (loading) loading.value = false
		} catch (error) {}
	}
	return paramData
}

export const useWaterModal = (): {
	excel: any
	change: any
	waterModalDefaultTime: Ref
	showWaterMonitoringModal: Ref
	stationId: Ref
	dateTime: Ref
} => {
	const showWaterMonitoringModal = ref<boolean>(false)
	const stationId = ref<string>('')
	const { dateTime, change, refresh } = useDatetimerange()
	// 导出EXcel
	const excel = () => {
		Emits.$emit('WaterExportExcel')
	}

	// 时间选择
	const defaultsValue = ref([
		new Date(plusDay(format(Date.now(), 'YYYY-MM-DD HH:mm:ss'), -10)),
		new Date(format(Date.now(), 'YYYY-MM-DD HH:mm:ss')),
	])

	onMounted(async () => {
		Emits.$on('showWaterMonitoringModal', (id: string) => {
			stationId.value = id
			showWaterMonitoringModal.value = true
		})
	})

	onUnmounted(() => {
		Emits.$off('curveChart')
	})

	return {
		excel,
		waterModalDefaultTime: defaultsValue,
		stationId,
		showWaterMonitoringModal,
		change,
		dateTime,
	}
}

/**
 * 浮标监测数据弹窗
 */
export const useWaterBuoyModalData = (): any => {
	const buoyId = ref('')
	const data = ref<any>([])
	const loading = ref<boolean>(false)
	const isWaterBuoyModal = ref<boolean>(false)
	const total = ref(0)
	const current = ref(1)
	const { dateTime, change, refresh } = useDatetimerange()
	const defaultsValue = ref([
		new Date(plusDay(format(Date.now(), 'YYYY-MM-DD HH:mm:ss'), -10)),
		new Date(format(Date.now(), 'YYYY-MM-DD HH:mm:ss')),
	])

	// 导出EXcel
	const excel = () => {
		Emits.$emit('WaterBuoyExportExcel')
	}

	watch([() => isWaterBuoyModal.value], () => {
		if (isWaterBuoyModal.value) {
			current.value = 0
			getData()
		}
	})

	const getData = async () => {
		try {
			loading.value = true
			const query = ref({
				current: current.value,
				pages: 10,
			})
			current.value = current.value + 1
			const res = await buoyDataList(query.value)
			const { success, info } = res.data
			if (success) {
				data.value = info.records
				total.value = info.total
				console.log(total.value, 'data.value')
			}
			loading.value = false
		} catch (error) {
			loading.value = false
		}
	}
	onMounted(async () => {
		console.log('showWaterBuoyModal')
		Emits.$on('showWaterBuoyModal', (id: string) => {
			buoyId.value = id
			isWaterBuoyModal.value = true
		})

		Emits.$on('WaterBuoyPageChange', (page: number) => {
			current.value = page
			getData()
		})
	})

	onUnmounted(() => {
		Emits.$off('showWaterBuoyModal')
		Emits.$off('WaterBuoyPageChange')
	})
	return {
		BuoyListTotal: total,
		BuoyListCurrent: current,
		BuoyData: data,
		BuoyLoading: loading,
		isWaterBuoyModal,
		BuoyTimeChange: change,
		BuoyDateTime: dateTime,
		getData,
		BuoyExcel: excel,
		defaultsValue,
	}
}
