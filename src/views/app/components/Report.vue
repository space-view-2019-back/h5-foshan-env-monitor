<template>
	<div class="box">
		<div class="table">
			<vxe-table
				stripe
				border
				:max-height="maxHeight"
				:row-config="{ isHover: true, height: 120 }"
				:data="props.data"
				align="center"
				show-overflow
				:loading="loading"
				class="reportTable"
			>
				<vxe-column type="seq" width="50" title="序号"></vxe-column>
				<vxe-column field="sex" width="70" title="类型">
					<template #default="{ row }">
						{{ getType(row.type) }}
					</template>
				</vxe-column>
				<vxe-column width="250" title="时间">
					<template #default="{ row }">
						<div v-if="getType(row.type) === '日报'">{{ row.endTime }}- {{ row.endTime }}</div>
						<div v-else>{{ row.startTime }} - {{ row.endTime }}</div>
					</template>
				</vxe-column>
				<vxe-column field="describe" title="报告名称"> </vxe-column>
				<vxe-column width="100" title="详情">
					<template #default="{ row }">
						<span class="info" @click="downloadFile(row.downloadUrl, row.describe)"> 详情 </span>
					</template>
				</vxe-column>
			</vxe-table>
		</div>
		<div class="pagination">
			<NPagination
				v-model:page="page"
				:page-count="Math.ceil(props.total / 10)"
				size="medium"
				show-quick-jumper
			>
				<template #prev> 上一页 </template>
				<template #next> 下一页 </template>
				<template #goto> 跳转到 </template>
				<template #suffix> 共 {{ Math.ceil(props.total / 10) }} 页 </template>
			</NPagination>
		</div>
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
					<div class="text">上传</div>
					<div class="bg"></div>
				</div>
			</template>
			<NCard>
				<ReportUpload />
			</NCard>
		</NModal>
	</div>
</template>

<script lang="ts" setup>
import { ref, defineProps, withDefaults, watch, defineEmits, onMounted } from 'vue'
import { NModal, NCard, NPagination } from 'naive-ui'
import { airStore } from '@/store/modules/air'
import ReportUpload from './ReportUpload.vue'

type PropsType = {
	data: any
	total: number
	loading: boolean
	currentPage: number
	showUploadModal: any
}
const props = withDefaults(defineProps<PropsType>(), {
	data: [],
	loading: false,
	showUploadModal: false,
	total: 0,
	currentPage: 1,
})

const Emits = defineEmits(['cloneUpload', 'pageChange'])

const air = airStore()
const page = ref()

watch([() => page.value], () => {
	Emits('pageChange', page.value)
})

const getType = (type: string) => {
	return air.reportTypes.find((item) => item.value == type)?.label
}

const downloadFile = (url: string, name: string) => {
	const a = document.createElement('a')
	a.download = name
	a.href = url
	document.body.appendChild(a)
	a.click()
	a.remove()
}

const visible = ref(false)
watch([() => props.showUploadModal], () => {
	visible.value = props.showUploadModal
})

watch([() => visible.value], () => {
	if (!visible.value) {
		Emits('cloneUpload')
	}
})

const maxHeight = ref(0)
onMounted(() => {
	page.value = props.currentPage
	maxHeight.value = document.querySelector('.box .table')?.clientHeight || 0
})
</script>

<style lang="scss" scoped>
.box {
	height: 430px;
	background-color: #0b1d3a;
	user-select: none;

	.table {
		height: 380px;
	}

	.info {
		cursor: pointer;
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
.upload-title {
	height: 100%;
}
</style>
