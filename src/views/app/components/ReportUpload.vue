<template>
	<div class="upload no-select">
		<div class="content">
			<div class="item">
				<div class="label">报告类型：</div>
				<div class="select">
					<Select
						:options="options"
						:uploadType="uploadType"
						:value="uploadType"
						@change="typeChange"
						type="center"
					>
						{{ air.getReportTypeLabel(uploadType) || '选择类型' }}</Select
					>
				</div>
			</div>
			<div class="item">
				<div class="label">时间选择：</div>
				<div class="select date">
					<div v-if="!selectDate[0]">时间选择</div>
					<div v-else>
						{{ format(selectDate[0], 'YYYY-MM-DD') }} <span class="z">至</span>
						{{ format(selectDate[1], 'YYYY-MM-DD') }}
					</div>
					<div class="selectDate">
						<NDatePicker v-model:value="selectDate" type="daterange" />
					</div>
				</div>
			</div>
			<div class="item">
				<div class="label">报告上传：</div>
				<div class="upload select">
					<NUpload directory-dnd :onChange="fileChange" :max="1" ref="upload">
						<NUploadDragger>
							<div>
								<img src="@/assets/images/upload.png" />
							</div>
							<NText style="font-size: 16px"> 点击或者拖动文件到该区域来上传 </NText>
						</NUploadDragger>
					</NUpload>
				</div>
			</div>

			<div
				class="upload-btn"
				@click="commitReport"
				:class="{ prohibit: uploadType === '-1' || !Boolean(fileData) }"
			>
				<Button>立即上传</Button>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { airStore } from '@/store/modules/air'
import Select from '@/components/Select.vue'
import { NDatePicker, NUploadDragger, NUpload, NText, UploadFileInfo } from 'naive-ui'
import { plusDay, format } from '@/utils/Date'
import Button from '@/components/InformationButton.vue'
import { addReport } from '@/api/atmosphere/index'
import { useMessage } from '@/hooks/useMessage'
import EvenBus from '@/utils/eventbus'

const { successMessage, errorMessage } = useMessage()
const selectDate = ref<number[]>([plusDay(Date.now(), -7).getTime(), Date.now()])

const uploadType = ref('-1')
const typeChange = (type: string) => {
	uploadType.value = type
}

const fileData = ref()
const upload = ref()
const fileChange = (file: UploadFileInfo) => {
	console.log(file.file, 'file.file')

	fileData.value = file.file
}

// 上传日报
const commitReport = async () => {
	const [startTime, endTime] = selectDate.value
	const file = new FormData()
	file.append('startTime', format(startTime, 'YYYY-MM-DD'))
	file.append('endTime', format(endTime, 'YYYY-MM-DD'))
	file.append('file', fileData.value.file)
	file.append('type', uploadType.value)

	try {
		const res = await addReport(file)
		if (res.data.success) {
			fileData.value = ''
			upload.value.clear()
			successMessage('上传成功')
			EvenBus.$emit('uploadSuccess')
		}
	} catch (error) {
		errorMessage('上传失败')
	}
}

const air = airStore()
const options = air.reportTypes.filter((item) => item.label !== '所有')
</script>

<style lang="scss" scoped>
.upload {
	width: 649px;
	height: 470px;
	color: #fff;
	background-color: #0d192c;
	.content {
		position: relative;
		margin: 0 auto;
		padding: 20px;
		width: 595px;
		height: 450px;
		background-color: #142136;

		.item {
			display: flex;
			margin-bottom: 16px;

			.select {
				margin-left: 17px;
				width: 140px;
				height: 36px;
				border-radius: 4px;
				border: 1px solid rgba(49, 61, 79, 1);
				overflow: hidden;
			}
			.date {
				position: relative;
				width: 250px;
				line-height: 36px;
				text-align: center;
				.z {
					margin: 0 10px;
				}
			}
			.upload {
				width: 400px;
				height: 130px;
				overflow: inherit;
				background-color: #142136;
				border-bottom-right-radius: 0;
				border-bottom-left-radius: 0;
				.n-upload-dragger {
					width: 390px;
					height: 100px;
					border: 0 !important;
					background-color: #142136;
				}
				img {
					width: 41px;
					height: 41px;
				}
				.n-text {
					color: #fff;
				}
				::v-deep(.n-upload-file-info__name) {
					color: #fff;
				}
				::v-deep(.n-upload-file) {
					&:hover {
						background: #314463 !important;
					}
				}
				::v-deep(.n-upload-file-list) {
					width: 400px;
					margin-top: 29px;
					max-height: 100px;
					overflow-y: scroll;
					overflow-x: hidden;
					border: 1px solid #313d4f;
					border-top: 0;
					transform: translateX(-1px);
					&::-webkit-scrollbar {
						width: 10px;
						height: 10px;
						background: rgba(11, 29, 58, 0.9);
					}

					&::-webkit-scrollbar-thumb {
						border-radius: 10px;
						background-color: #475a7a;
					}
					.n-button {
						color: #fff !important;
					}
				}
			}
		}

		.upload-btn {
			position: absolute;
			bottom: 20px;
			margin-top: 30px;
			button {
				width: 90px !important;
				height: 35px !important;
				min-width: 0px;
			}
		}
	}
}
</style>
