import { Ref, watch, ref, onMounted, onUnmounted } from 'vue'
import { getWarnList } from '@/api/atmosphere/index'
import { WarningData } from './const'

// 警告
export const useWarning = (
	size?: number
): {
	showWarning: Ref
	showSettingModalVisible: Ref
	showSetting: () => void
	cloneSetting: () => void
	warningPageChange: (page: number) => void
	data: Ref
	warningLoading: Ref
	currentPage: Ref
} => {
	const showWarning = ref()
	const showSettingModalVisible = ref(false)
	const currentPage = ref(0)
	const warningLoading = ref(false)

	watch([() => showWarning.value, () => currentPage.value], () => {
		if (showWarning.value) {
			getDate()
		}
	})

	const data = ref({
		records: [],
		total: 0,
	})
	const getDate = async () => {
		warningLoading.value = true
		const query = {
			current: currentPage.value,
			size: size ? size : 10,
		}
		// const res = await getWarnList(query)

		warningLoading.value = false
		// data.value = res.data.info || {}
		data.value = WarningData
	}

	const showSetting = () => {
		showSettingModalVisible.value = true
	}

	const cloneSetting = () => {
		showSettingModalVisible.value = false
	}

	const warningPageChange = (page: number) => {
		currentPage.value = page
	}

	return {
		data,
		showWarning,
		showSettingModalVisible,
		showSetting,
		cloneSetting,
		warningPageChange,
		warningLoading,
		currentPage,
	}
}
