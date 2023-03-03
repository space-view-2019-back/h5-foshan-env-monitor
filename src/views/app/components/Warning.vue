<template>
	<div class="box">
		<div class="table">
			<vxe-table
				stripe
				border
				:max-height="maxHeight"
				:row-config="{ isHover: true, height: 120 }"
				:data="data.records || []"
				align="center"
				show-overflow
				:loading="loading"
				class="warningTable"
			>
				<vxe-column type="seq" width="40" title="序号"></vxe-column>
				<vxe-column field="startTime" width="140" title="报警时间"></vxe-column>
				<vxe-column field="stationName" width="200" title="微站" align="center"></vxe-column>
				<vxe-column field="peakValue" width="140" title="报警峰值"></vxe-column>
				<vxe-column field="time" width="140" title="持续时长" show-overflow>
					<template #default="{ row }">
						<div>{{ getDate(row.startTime, row.scheduledEndTime) }}</div>
					</template>
				</vxe-column>
				<vxe-column field="content" title="报警信息" show-overflow></vxe-column>
				<vxe-column field="info" width="100" title="详情" show-overflow> 详情 </vxe-column>
			</vxe-table>
		</div>

		<div class="pagination">
			<NPagination
				v-model:page="page"
				:page-count="Math.ceil(data.total / 10)"
				size="medium"
				show-quick-jumper
			>
				<template #prev> 上一页 </template>
				<template #next> 下一页 </template>
				<template #goto> 跳转到 </template>
				<template #suffix> 共 {{ Math.ceil(data.total / 10) }} 页 </template>
			</NPagination>
		</div>

		<!--  :page-count="Math.ceil(data.total / 10)" -->
		<!-- 设置 -->
		<NModal
			v-model:show="visible"
			preset="card"
			size="huge"
			:bordered="false"
			style="width: auto"
			class="upload-modal"
		>
			<template #header>
				<div class="upload-title">
					<div class="text">设置</div>
					<div class="bg"></div>
				</div>
			</template>
			<NCard>
				<WarningSettings />
			</NCard>
		</NModal>
	</div>
</template>

<script lang="ts" setup>
import { ref, defineProps, withDefaults, watch, defineEmits, onMounted } from 'vue'
import { NModal, NCard, NPagination } from 'naive-ui'
import WarningSettings from './WarningSettings.vue'
import { toDate } from '@/utils/Date'

type PropsType = {
	data?: any
	total?: number
	loading?: boolean
	showSettingModal?: any
	currentPage: number
}
const props = withDefaults(defineProps<PropsType>(), {
	data: {},
	loading: false,
	showSettingModal: false,
	total: 0,
	currentPage: 1,
})

const Emits = defineEmits(['cloneSetting', 'pageChange'])

const visible = ref(false)
watch([() => props.showSettingModal], () => {
	visible.value = props.showSettingModal
})

watch([() => visible.value], () => {
	if (!visible.value) {
		Emits('cloneSetting')
	}
})

const page = ref()
watch([() => page.value], () => {
	Emits('pageChange', page.value)
})

const getDate = (start: string, end: string) => {
	const time = new Date(end).getTime() - new Date(start).getTime()
	return toDate(time)
}

const maxHeight = ref(0)
onMounted(() => {
	page.value = props.currentPage
	maxHeight.value = document.querySelector('.box .table')?.clientHeight || 0
})
</script>

<style lang="scss" scoped>
.box {
	background-color: #0b1d3a;
	user-select: none;

	.table {
		height: 380px;
	}

	::v-deep(.pagination) {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		padding-right: 20px;
		height: 50px;
		.n-pagination-item,
		.n-pagination-suffix,
		.n-pagination-quick-jumper {
			color: #fff;
		}
		.n-base-selection-input__content {
			color: #fff;
		}
		.n-input__border {
			border: 1px solid #fff !important;
		}
		.n-pagination-item--disabled {
			background-color: transparent !important;
		}
		.n-pagination-item--active {
			border: 1px solid #5b8fad;
		}
	}
}
</style>
