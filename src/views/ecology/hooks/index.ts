import { ref, watch, onMounted, Ref, onUnmounted } from 'vue'
import { chartLoading } from '@/config/index'
import { ecologyStore } from '@/store/modules/ecology'
import { getTotalInfo, getChangeTotal, getChangeDetail, getTimeList } from '@/api/ecology/index'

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
			type: keys[ecology.ecologyTableType] || '',
		}
		const res = await getChangeTotal(params)

		data.value = [
			{
				xzmc: '狮山镇', //乡镇名称
				zxhd: 113.022305,
				sx: '2022',
				yjlx: ' ',
				bhsx: '2021-2022',
				jcmj: 15.5,
				xzqdm: ' ', //行政区代码
				tblx: 'CCFWYD',
				cdm: ' ',
				jcbh: '2022000003',
				xzqmc: ' ', //行政区名称
				node: 20220501,
				zxwd: 23.04895,
				xzdm: '440605124000', //乡镇代码
				cmc: ' ',
				bz: ' ',
				id: 3,
				...res.data.data,
			},
		]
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
		const res = await getChangeDetail(query)
		data.value = res.data.data
		ecology.setLandUseTableLoading(false)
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
		const res = await getTotalInfo()
		const { info, success } = res.data
		if (success) {
			data.value = key.map((item) => {
				return { name: item, value: getValue(info[item]) }
			})
		} else {
			data.value = []
		}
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
			const res = await getTimeList()
			data.value = res.data.info
		} catch (error) {}
	}

	return data
}
