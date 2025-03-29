import { ref, watch, onMounted, Ref, onUnmounted } from 'vue'
import { chartLoading } from '@/config/index'
import { ecologyStore } from '@/store/modules/ecology'
import { getTotalInfo, getChangeTotal, getChangeDetail, getTimeList } from '@/api/ecology/index'
import { changeDetail, timeLine } from './const'

const ecology = ecologyStore()

const changeKeys: { [key: string]: string } = {
	生态破坏类: 'DESTRUCTION',
	生态修复类: 'REPAIR',
	其他: 'OTHER',
}

const keys: { [key: string]: string } = {
	拆除房屋用地: 'CCFWYD',
	交通建设: 'JTJS',
	新建房屋用地: 'XJFWYD',
}

export const useGetEcologyData = () => {
	const data = ref([{}, {}, {}, {}])

	watch([() => ecology.ecologyTableType], () => {
		getData()
	})

	onMounted(() => {
		getData()
	})

	const getData = async () => {
		ecology.setEcologyTableLoading(true)
		const params = {
			node: '20220501',
			type: ecology.ecologyTableType || '',
		}
		const res = await getChangeTotal(params)
		console.log(ecology.ecologyTableType, 'ecology.ecologyTableType')

		data.value = res.data.data
		ecology.setEcologyTableLoading(false)
	}

	return data
}

export const useGetLandUseData = () => {
	const data = ref([{}, {}, {}, {}])

	watch(
		[() => ecology.landUseTableType, () => ecology.streetTown, () => ecology.ecologyTableType],
		() => {
			getData()
		}
	)

	onMounted(() => {
		getData()
	})

	const getData = async () => {
		ecology.setLandUseTableLoading(true)
		const query = {
			type: changeKeys[ecology.landUseTableType],
			node: ecology.streetTown,
		}

		// const res = await getChangeDetail(query)
		// data.value = res.data.data
		setTimeout(() => {
			data.value = changeDetail[ecology.landUseTableType]
			ecology.setLandUseTableLoading(false)
		}, 300)
	}

	return data
}

export const useEcologyPicChartData = () => {
	const key = ['生态破坏类', '生态修复类', '其他']
	const data = ref()
	onMounted(() => {
		getData()
	})

	const getValue = (value: number) => {
		return value % 1 === 0 ? value : Number(value).toFixed(2)
	}

	const getData = async () => {
		const info = {
			生态修复类: 1432552.5053904818,
			其他: 15053522.262454934,
			生态破坏类: 8763858.539682562,
		}
		// const res = await getTotalInfo()
		// const { info, success } = res.data
		// if (success) {
		data.value = key.map((item) => {
			return { name: item, value: getValue(info[item]) }
		})
		// } else {
		// 	data.value = []
		// }
	}
	return data
}

export const useGetTimeList = () => {
	const data = ref()

	onMounted(() => {
		getData()
	})

	const getData = async () => {
		try {
			// const res = await getTimeList()
			// data.value = res.data.info
			data.value = timeLine
		} catch (error) {}
	}

	return data
}
