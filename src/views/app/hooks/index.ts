import { Ref, watch, ref, onMounted, onUnmounted } from 'vue'
import { getCurveChartApi, getAtmosphereSiteYaogan } from '@/api/atmosphere/chart'
import { getTotalInfo } from '@/api/atmosphere/index'
import { getTimeInAnHour, format, plusDay, toBJ_Timestamp } from '@/utils/Date'
import { timeStore } from '@/store/modules/time'
import { airStore } from '@/store/modules/air'
import { chartsStore } from '@/store/modules/charts'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { trendLatelyTimeValue } from '@/utils/const'
import { chartLoading } from '@/config/index'
import { asyncData } from '@/store/modules/asyncData'
import { getLastPramValue } from '@/api/atmosphere/basic'
import { IndexType } from '@/utils/const'
import Emits from '@/utils/eventbus'
import { getWaterTimeListModal } from '@/api/waterEnv/modal/basicModal'
import { exportEXcel } from '@/utils/index'

import { Monitors, RankingData } from './const'

import {
	getAmosphereParam,
	getMonitorRanking,
	getTimeDataList,
	getReportList,
	getWarnList,
	getStationUrl,
	getAtmosphereRegionRankyl,
	getAtmosphereQiyeYaogan,
} from '@/api/atmosphere/index'
import { getReportListModal } from '@/api/atmosphere/modal/basicModal'

const air = airStore()
const time = timeStore()
const charts = chartsStore()
const asData = asyncData()
const Map = MapLayersStore()

// 曲线图数据
export const useGetAirLineChart = (): {
	dateType: Ref
	lineCharData: Ref
	dateTypes: OptionType[]
	changeDateType: Function
} => {
	const dateTypes: OptionType[] = [
		{
			label: '国控站数据',
			value: '国控站数据',
			id: '1',
		},
		{
			label: '遥感计算数据',
			value: '遥感计算数据',
			id: '2',
		},
	]

	const charData = ref()
	const dateType = ref(dateTypes[0].value)
	let timer: any

	// 监听当前时间
	watch(
		[
			() => air.trendLatelyTime,
			() => Map.currentAirNode?.collectTime,
			// () => time.timing,
			() => dateType.value,
		],
		() => {
			clearTimeout(timer)
			timer = setTimeout(() => {
				const { startTime, endTime } = getQuery()

				if (dateType.value === '国控站数据') {
					// getCurveChart(startTime, endTime)
					const query = {
						site_id: '1373A',
						data_type: 'AQI',
					}
					mockData(query)
				}
				if (dateType.value === '遥感计算数据') {
					// getYaoGan(startTime, endTime)
					const query = {
						site_id: '1377A',
						data_type: 'AQI',
					}
					mockData(query)
				}
			}, 300)
		}
	)

	const mockData = async (query: any) => {
		const res = await getCurveChartApi(query)
		if (res.data.code === 1) {
			const { pred = [], true: current = [] } = res.data[query.data_type]
			charData.value = current
			console.log(charData.value, 'charData.value ')
		}
	}

	const getQuery = () => {
		const baseTime = trendLatelyTimeValue[air.trendLatelyTime] || 0
		const currentTime = new Date(`${time.currentDate} ${time.currentTime}`).getTime()
		const [startTime, endTime] = [
			getTimeInAnHour(currentTime, -baseTime),
			getTimeInAnHour(currentTime, baseTime),
		]

		return { startTime, endTime }
	}

	// 国控站数据
	const getCurveChart = async (startTime: Date, endTime: Date) => {
		// 给图表加loading
		if (charts.atmosphericTrend) {
			charts.atmosphericTrend.showLoading(chartLoading)
		}

		const query = {
			paramType: air.currentIndex,
			siteId: '3350A',
			queryPred: false,
			startTime: format(startTime.getTime(), 'YYYY-MM-DD HH:mm:ss'),
			endTime: format(endTime.getTime(), 'YYYY-MM-DD HH:mm:ss'),
		}
		try {
			const res = await getCurveChartApi(query)
			const { success, msg } = res.data
			if (!success) return window.$message.error(msg)
			const { true: current } = res.data.info
			if (res.data.success) {
				charData.value = current
			}
		} catch (error: any) {
			console.log(error)
		}
	}

	// 遥感数据
	const getYaoGan = async (startTime: Date, endTime: Date) => {
		// 给图表加loading
		if (charts.atmosphericTrend) {
			charts.atmosphericTrend.showLoading(chartLoading)
		}

		const query = {
			paramType: air.currentIndex,
			siteId: '',
			startTime: format(startTime.getTime(), 'YYYY-MM-DD HH:mm:ss'),
			endTime: format(endTime.getTime(), 'YYYY-MM-DD HH:mm:ss'),
		}
		try {
			const res = await getAtmosphereSiteYaogan(query)
			const { success, msg } = res.data
			if (!success) return window.$message.error(msg)
			const { true: current } = res.data.info
			if (res.data.success) {
				charData.value = current
			}
		} catch (error: any) {
			console.log(error)
		}
	}

	const changeDateType = (val: string) => {
		dateType.value = val
	}

	onMounted(() => {
		// ---------------------------------------------------
		const query = {
			site_id: '1373A',
			data_type: 'AQI',
		}
		mockData(query)
		// ---------------------------------------------------
		Emits.$on('changeTiming', () => {
			const { startTime, endTime } = getQuery()
			// getCurveChart(startTime, endTime)
		})
	})

	onUnmounted(() => {
		Emits.$off('changeTiming')
	})

	return { lineCharData: charData, dateTypes, dateType, changeDateType }
}

// 获取国控站数据
export const useIndexValue = () => {
	onMounted(() => {
		getValue()
	})

	watch(
		[
			() => asData.airData.index[0].label,
			() => asData.airData.index[1].label,
			// () => time.timing,
			() => Map.currentAirNode?.collectTime,
		],
		() => {
			getValue()
		}
	)

	let flag = false
	const getValue = async () => {
		if (flag) return
		flag = true
		let currentTime = time.currentTime
			? time.currentDate + ' ' + time.currentTime
			: new Date().getTime()
		air.setWeatherIndexLoading(true)

		const list = asData.airData.index.map((item) => {
			return getLastPramValue(
				item.label,
				format(new Date(currentTime).getTime(), 'YYYY-MM-DD HH:mm:ss')
			)
		})

		try {
			const res = await Promise.all(list)
			const data = asData.airData.index.map((item, index) => {
				return {
					label: item.label,
					value: res[index].data.info.value,
					level: res[index].data.info.level,
				}
			})

			asData.setIndex(data)
			setTimeout(() => {
				localStorage.setItem(IndexType, JSON.stringify(asData.airData.index))

				flag = false
				air.setWeatherIndexLoading(false)
			}, 0)
		} catch (error) {
			flag = false
			air.setWeatherIndexLoading(false)
		}
	}

	onMounted(() => {
		Emits.$on('changeTiming', () => {
			getValue()
		})
	})

	onUnmounted(() => {
		Emits.$off('changeTiming')
	})
}

// 获取街镇 | 监测站 排名
export const useRankingTable = (loading: Ref) => {
	const data = ref()

	watch(
		[() => air.rankingType, () => air.currentIndex, () => Map.currentAirNode?.collectTime],
		() => {
			getData()
		}
	)

	onMounted(() => {
		getData()
	})

	const getData = async () => {
		let currentTime = time.currentTime
			? time.currentDate + ' ' + time.currentTime
			: new Date().getTime()
		loading.value = true
		let res
		if (air.rankingType === '街镇') {
			// res = await getMonitorRanking({
			// 	paramType: air.currentIndex,
			// 	startTime: format(new Date(currentTime).getTime(), 'YYYY-MM-DD HH:mm:ss'),
			// })
		}
		if (air.rankingType === '监测站') {
			// res = await getAmosphereParam('3301A')
		}

		if (air.rankingType === '重点排污企业') {
			// res = await getAtmosphereQiyeYaogan({
			// 	paramType: air.currentIndex,
			// 	startTime: format(new Date(currentTime).getTime(), 'YYYY-MM-DD HH:mm:ss'),
			// })
		}

		if (air.rankingType === '园区排名') {
			// res = await getAtmosphereRegionRankyl({
			// 	paramType: air.currentIndex,
			// 	startTime: format(new Date(currentTime).getTime(), 'YYYY-MM-DD HH:mm:ss'),
			// })
			res = RankingData[air.rankingType]
		}

		// const { info, success } = res.data
		// if (success) {
		// 	data.value = info.map((item: any, index: number) => ({ ...item, id: index + 1 }))
		// }
		data.value = RankingData[air.rankingType].map((item: any, index: number) => ({
			...item,
			id: index + 1,
		}))

		loading.value = false
	}

	return data
}

// 获取监测点
export const useGetMonitorItem = (): { data: Ref; monitor: Ref } => {
	const monitor = ref('南海气象局')
	const data = ref()
	onMounted(() => {
		getData()
	})

	const getData = async () => {
		// let res = await getStationUrl('1')
		// const { info, success } = res.data
		// if (success) {
		data.value = Monitors.map((item) => ({ label: item.value, value: item.value, id: item.siteId }))
		asData.setMonitorOptions(JSON.parse(JSON.stringify(data.value)))
		// }
	}

	return { data, monitor }
}

// 获取时间线上数据时间点 ,
export const useGetTimeLineData = () => {
	onMounted(() => {
		getData()
	})

	watch([() => time.timeLine.start, () => time.timeLine.end, () => time.timing], () => {
		getData()
	})

	const getData = async () => {
		const query = {
			start: format(time.timeLine.start, 'YYYY-MM-DD HH:mm:ss'),
			end: format(time.timeLine.end, 'YYYY-MM-DD HH:mm:ss'),
			type: air.currentIndex,
		}
		try {
			const res = await getTimeDataList(query)
			const data = res.data.info.map((item) => new Date(item.label).getTime())
			time.setErrorTimeList(data)

			if (time.timeLine.timeType === 'system') {
				Emits.$emit('resetTime')
			} else {
				Emits.$emit('syncCallback')
			}
		} catch (error) {}
	}

	onMounted(() => {
		Emits.$on('changeTiming', () => {
			getData()
		})
	})

	onUnmounted(() => {
		Emits.$off('changeTiming')
	})
}

// 警告
export const useWarning = (): {
	showWarning: Ref
	showSettingModalVisible: Ref
	showSetting: Function
	cloneSetting: Function
	data: Ref
} => {
	const showWarning = ref()
	const showSettingModalVisible = ref(false)

	watch([() => showWarning.value], () => {
		if (showWarning.value) {
			getDate()
		}
	})

	const data = ref({
		records: [],
		total: 0,
	})
	const getDate = async () => {
		const query = {
			current: 0,
			size: 10,
		}
		const res = await getWarnList(query)
		data.value = res.data.info || {}
	}

	const showSetting = () => {
		showSettingModalVisible.value = true
	}

	const cloneSetting = () => {
		showSettingModalVisible.value = false
	}

	return {
		data,
		showWarning,
		showSettingModalVisible,
		showSetting,
		cloneSetting,
	}
}

// 报告
export const useReport = (): {
	showReport: Ref
	selectDate: Ref
	showUploadReport: () => void
	getDateFormat: () => string
	cloneUploadReport: () => void
	reportData: Ref
	pageChange: (page: number) => void
	currentPage: Ref
	// 上传报告
	reportTableLoading: Ref
	showUploadModal: Ref
} => {
	const data = ref<getReportListModal>({})
	const showReport = ref()
	const reportTableLoading = ref(false)
	const selectDate = ref()
	const showUploadModal = ref(false)
	const currentPage = ref(0)
	const getDateFormat = () => {
		if (!selectDate.value[0]) return ''
		return (
			format(selectDate.value[0], 'YYYY-MM-DD') + ' 至 ' + format(selectDate.value[1], 'YYYY-MM-DD')
		)
	}

	watch(
		[() => showReport.value, () => air.reportType, () => selectDate.value, () => currentPage.value],
		() => {
			if (!showReport.value) return
			getData()
		}
	)

	// 时间保持
	let keepTime: { flag: boolean; time: number[] } = { flag: false, time: [] }
	watch([() => air.reportType], () => {
		if (air.reportType.value === '4') {
			keepTime = { flag: true, time: [...selectDate.value] }
			selectDate.value = [plusDay(Date.now(), -30).getTime(), Date.now()]
		} else {
			if (keepTime.flag) {
				selectDate.value = keepTime.time
				keepTime.flag = false
			}
		}
	})

	const getData = async () => {
		reportTableLoading.value = true
		let startDate = format(new Date(plusDay(new Date().getTime(), -365)).getTime(), 'YYYY-MM-DD')
		let endDate = format(new Date().getTime(), 'YYYY-MM-DD')
		if (Array.isArray(selectDate.value)) {
			startDate = format(selectDate.value[0], 'YYYY-MM-DD')
			endDate = format(selectDate.value[1], 'YYYY-MM-DD')
		}
		const query = {
			startDate,
			endDate,
			current: currentPage.value,
			type: air.reportType.value,
		}
		const res = await getReportList(query)
		data.value = res.data.info
		reportTableLoading.value = false
	}

	const showUploadReport = (): void => {
		showUploadModal.value = true
	}

	const cloneUploadReport = (): void => {
		showUploadModal.value = false
	}

	const pageChange = (page: number) => {
		currentPage.value = page
	}

	onMounted(() => {
		Emits.$on('uploadSuccess', () => {
			getData()
		})
	})

	onUnmounted(() => {
		Emits.$off('uploadSuccess')
	})

	return {
		showReport,
		selectDate,
		getDateFormat,
		reportData: data,
		reportTableLoading,
		showUploadReport,
		showUploadModal,
		cloneUploadReport,
		pageChange,
		currentPage,
	}
}

// 获取月线数据

export const getMonthData = (): {
	data: Ref
} => {
	const data = ref<getWaterTimeListModal[]>([
		{
			id: '1597151636182130692',
			insertTime: '2022-11-28T16:53:18.377',
			label: '2020年8月-2021年9月',
			time: '2022-11-16 16:00:00',
			type: 3,
		},
	])
	onMounted(() => {
		getData()
	})

	const getData = () => {
		data.value = [
			{
				id: '1597151636182130692',
				insertTime: '2022-11-28T16:53:18.377',
				label: '2020年8月-2021年9月',
				time: '2022-11-16 16:00:00',
				type: 3,
			},
		]
	}

	return {
		data,
	}
}

// 获取统计数据

export const useParameterIndexTableList = (times: Ref) => {
	const loading = ref<boolean>(false)
	const tableData = ref()

	onMounted(async () => {
		getTableList()

		Emits.$on('changeParameterIndexTime', (time: string[]) => {
			times.value = time
		})

		Emits.$on('parameterIndexExportExcel', () => {
			if (air.exportLoading) {
				return
			}
			if (tableData.value.length) {
				air.setExportLoading(true)
			}
			excel()
		})
	})

	watch(
		[() => air.parameterIndexValue, () => air.ParameterIndexDataType.value, () => times.value],
		() => {
			getTableList()
		}
	)

	const getTableList = async () => {
		loading.value = true
		const query = {
			startTime: times.value[0],
			endTime: times.value[1],
			paramType: air.parameterIndexValue,
			stationType: Number(air.ParameterIndexDataType.value),
		}

		const res = await getTotalInfo(query)
		if (res.data.success) {
			tableData.value = res.data.info.map((item) => ({
				...item,
				errorList: item.errorList?.join(' '),
			}))
		}
		loading.value = false
	}

	const excel = () => {
		console.log('--excel--')

		const data = tableData.value.map((item) => {
			item.maxTime = toBJ_Timestamp(item.maxTime)?.replace('T', ' ')
			if (Array.isArray(item.errorList)) {
				item.errorList = item.errorList.join(' ')
			}
			return { ...item }
		})
		let fields
		if (air.parameterIndexValue === 'AQI') {
			fields = {
				name: air.ParameterIndexDataType.label,
				errorList: '首要污染物',
				aqi: '空气质量指数',
				aqiLevel: '空气质量情况',
				aqiMax: '最大值',
				no2: 'No2',
				o3: 'O3',
				so2: 'So2',
				pm2_5: 'Pm2.5',
				pm10: 'Pm10',
				co: 'Co',
				maxTime: '最大污染时间',
			}
		} else {
			fields = {
				name: air.ParameterIndexDataType.label,
				avgValue: '平均值',
				avgLevel: '质量等级',
				avgIaqiValue: 'IAQI',
				maxValue: '最大值',
				maxTime: '最大污染时间',
			}
		}
		const startDate = times.value[0].split(' ')[0].split('-') || []
		const startTime = times.value[0].split(' ')[1].split(':')[0] || ''
		const endDate = times.value[1].split(' ')[0].split('-') || []
		const endTime = times.value[1].split(' ')[1].split(':')[0] || []

		const fileName = `${air.ParameterIndexDataType.label}_${air.parameterIndexValue}_${startDate[1]}${startDate[2]}${startTime}-${endDate[1]}${endDate[2]}${endTime}`
		exportEXcel(data, fields, fileName)
	}
	onUnmounted(() => {
		Emits.$off('changeParameterIndexTime')
		Emits.$off('parameterIndexExportExcel')
	})

	return {
		loading,
		tableData,
	}
}
