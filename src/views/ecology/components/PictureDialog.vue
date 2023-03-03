<template>
	<NModal v-model:show="dialogVisible">
		<div class="clip-corner">
			<div class="dialog-header">
				<span>高清影像</span>
				<div class="buttons">
					<div :class="[{ disabled: picLocation.addr == '' }]" @click="focus">
						<NUpload
							ref="upload"
							:default-upload="false"
							@change="handleChange"
							:show-file-list="false"
							:autofocus="false"
							style="width: unset"
							:disabled="picLocation.addr == ''"
							><button :class="[{ disabled: picLocation.addr == '' }]" class="button">上传</button>
						</NUpload>
					</div>
					<div :class="[{ disabled: picLocation.id == '' }]">
						<n-popconfirm @positive-click="deletePoint">
							<template #trigger>
								<button class="button" :class="[{ disabled: picLocation.id == '' }]">删除</button>
							</template>
							删除后所有图片将一并删除，确定要删除当前点位吗？
						</n-popconfirm>
					</div>
					<div :class="[{ disabled: picLocation.addr == '' }]" @click="focus">
						<button class="button" :class="[{ disabled: picLocation.addr == '' }]" @click="save">
							保存
						</button>
					</div>
					<img src="@/assets/ecology/close.svg" alt="" @click="dialogVisible = false" />
				</div>
			</div>
			<div class="main">
				<div class="content">
					<span v-if="picLocation?.imageList.length < 1">添加实拍数据……</span>
					<img
						:src="selectedNode?.imageUrl"
						class="picture"
						v-if="picLocation.imageList.length > 0"
					/>
					<div class="picture-list">
						<NScrollbar class="scroll" style="max-height: 32rem">
							<div style="display: flex; flex-direction: column">
								<img
									key="id"
									v-for="pNode in picLocation.imageList"
									:src="pNode.imageUrl"
									class="picture-node"
									:class="[{ active: pNode.id == selectedNode?.id }]"
									@click="selectedNode = pNode"
								/>
							</div>
						</NScrollbar>
					</div>
				</div>
				<div class="gradient"></div>
				<div class="description">
					<div>
						<span
							@click="
								() => {
									showAddrInput = true
									nextTick(() => {
										inputAddr?.focus()
									})
								}
							"
							v-show="!showAddrInput"
							>{{ picLocation.addr }}</span
						>
						<span>
							<n-input
								ref="inputAddr"
								v-model:value="picLocation.addr"
								type="text"
								v-show="showAddrInput"
								@keydown="keyDown"
								style="font-size: 1rem; width: 150px"
								placeholder="点位名称"
								@blur="
									() => {
										if (picLocation.addr) showAddrInput = false
									}
								"
						/></span>
						<span class="address"> {{ picLocation.addrDetail }}</span>
					</div>
					<div @click="isShowDatePicker = !isShowDatePicker">
						{{ selectedNode.insertTime }}
					</div>
					<div class="datepicker" v-show="isShowDatePicker">
						<NDatePicker
							type="datetime"
							v-model:formatted-value="selectedNode.insertTime"
							value-format="yyyy-MM-dd HH:mm:ss"
							panel
							@confirm="isShowDatePicker = false"
						/>
					</div>
				</div>
				<div class="operation">
					<img
						src="@/assets/ecology/fullscreen.svg"
						v-show="picLocation.imageList && picLocation.imageList.length"
						height="20"
						width="20"
						@click="
							() => {
								isShowCarousel = true
								// dialogVisible = false
							}
						"
					/>
					<img
						v-show="picLocation.imageList && picLocation.imageList.length"
						:src="deleteIcon"
						height="20"
						width="20"
						@click="deletePic"
					/>
				</div>
				<div class="progress" v-show="showProgress" style="display: flex">
					<NProgress type="circle" :percentage="percentage" style="margin: auto" />
				</div>
			</div>
		</div>
	</NModal>
	<NModal v-model:show="isShowCarousel">
		<div class="carousel">
			<n-carousel show-arrow autoplay>
				<img
					key="id"
					class="carousel-img"
					v-for="pNode in picLocation.imageList"
					:src="pNode.imageUrl"
				/>
				<template #arrow="{ prev, next }">
					<div class="custom-arrow">
						<button type="button" class="custom-arrow--left" @click="prev">
							<n-icon><IosArrowLtr24Filled /></n-icon>
						</button>
						<button type="button" class="custom-arrow--right right" @click="next">
							<n-icon><IosArrowRtl24Filled /></n-icon>
						</button>
					</div>
				</template>
				<template #dots="{ total, currentIndex, to }">
					<ul class="custom-dots">
						<li
							v-for="index of total"
							:key="index"
							:class="{ ['is-active']: currentIndex === index - 1 }"
							@click="to(index - 1)"
						/>
					</ul>
				</template>
			</n-carousel></div
	></NModal>
</template>

<script lang="ts" setup>
import {
	NModal,
	NScrollbar,
	NUpload,
	NProgress,
	NInput,
	NDatePicker,
	NCarousel,
	NIcon,
} from 'naive-ui'
import { nextTick, onMounted, ref } from 'vue'
import Bus from '@/utils/eventbus'
import deleteIcon from '@/assets/ecology/delete.svg'
import Service from '@/service'
import type { UploadInst, UploadFileInfo, InputInst } from 'naive-ui'
import { getPictureNodes } from '@/api/ecology/pictureNode'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import { Icon, Style } from 'ol/style'
import picIcon from '@/assets/ecology/picture.png'
import MapUtility from '@/utils/MapUtility'
import { Feature } from 'ol'
import { Point } from 'ol/geom'
import { NPopconfirm } from 'naive-ui'
import CommonUtil from '@/utils/common'
import { IosArrowLtr24Filled, IosArrowRtl24Filled } from '@vicons/fluent'

let locationLayer: VectorLayer<VectorSource> | undefined
const upload = ref<UploadInst | null>(null)
const percentage = ref(0)
const showProgress = ref(false)
const showAddrInput = ref(false)
let isAdd = false
const inputAddr = ref<InputInst | null>(null)
// let features: Feature[]
let currentFeature: Feature
const isShowDatePicker = ref(false)
const isShowCarousel = ref(false)

interface imageNode {
	id: string
	imageUrl: string
	insertTime: string
	liveId: string
}
interface pictureNode {
	id?: string
	addr: string
	addrDetail: string
	insertTime: string
	geom: number[]
	imageList: imageNode[]
}
const picLocation = ref<pictureNode>({
	addr: '',
	addrDetail: '',
	insertTime: '',
	geom: [],
	imageList: [],
})
const selectedNode = ref<imageNode>({
	id: '',
	imageUrl: '',
	insertTime: '2022-12-08 12:08:55',
	liveId: '',
})
const dialogVisible = ref(false)
Bus.$on('showPictureDialog', loadDialog)
const keyDown = (e: KeyboardEvent) => {
	if (e.key == 'Enter') {
		showAddrInput.value = false
	}
}
const focus = () => {
	if (picLocation.value.addr == '') inputAddr.value?.focus()
}

const save = () => {
	if (isAdd) {
		const fileFormData = new FormData()
		fileFormData.append('addr', picLocation.value.addr)
		fileFormData.append('longitude', picLocation.value.geom[0].toString())
		fileFormData.append('latitude', picLocation.value.geom[1].toString())
		Service.post({
			url: '/liveData/add',
			data: fileFormData,
		}).then((data) => {
			if (data.data.success) {
				window.$message.info('保存成功！')
				updateLayer(data.data.info)
				dialogVisible.value = false
			}
		})
	} else {
		Service.post({
			url: '/liveData/updateLiveData',
			data: {
				addr: picLocation.value.addr,
				id: picLocation.value.id,
				liveImageList: picLocation.value.imageList.map((node) => {
					return {
						id: node.id,
						imageTime: node.insertTime,
					}
				}),
			},
		}).then((data) => {
			if (data.data.success) {
				window.$message.info('保存成功！')
				updateLayer(picLocation.value)
				dialogVisible.value = false
			}
		})
	}
}

const resetData = () => {
	picLocation.value.id = ''
	picLocation.value.addr = ''
	picLocation.value.insertTime = ''
	picLocation.value.imageList = []
	selectedNode.value.insertTime = CommonUtil.DateTimeFormat(new Date())
	selectedNode.value.id = ''
}
function loadDialog(feature: Feature) {
	currentFeature = feature
	showProgress.value = false
	showAddrInput.value = false
	picLocation.value.geom = (feature.getGeometry() as Point).getCoordinates()
	if (feature.get('id')) {
		picLocation.value.id = feature.get('id')
		picLocation.value.addr = feature.get('addr')
		picLocation.value.addrDetail = feature.get('addrDetail')
		picLocation.value.imageList = feature.get('imageList')
		picLocation.value.insertTime = feature.get('insertTime')

		if (picLocation.value.imageList && picLocation.value.imageList.length > 0) {
			selectedNode.value = picLocation.value.imageList[0]
		} else {
			selectedNode.value.insertTime = picLocation.value.insertTime
			picLocation.value.imageList = []
		}
		isAdd = false
	} else {
		resetData()
		nextTick(() => {
			inputAddr.value?.focus()
		})

		Service.post({
			url: '/liveData/getAddr',
			params: {
				longitude: picLocation.value.geom[0],
				latitude: picLocation.value.geom[1],
			},
		}).then((data) => {
			picLocation.value.addrDetail = data.data.info
		})
		isAdd = true
		showAddrInput.value = true
	}
	dialogVisible.value = true
}

function handleChange(options: { fileList: UploadFileInfo[] }) {
	const fileFormData = new FormData()
	fileFormData.append('addr', picLocation.value.addr)
	//@ts-ignore
	fileFormData.append('file', options.fileList[options.fileList.length - 1].file)
	fileFormData.append('longitude', picLocation.value.geom[0].toString())
	fileFormData.append('latitude', picLocation.value.geom[1].toString())
	if (!isAdd) {
		fileFormData.append('id', picLocation.value.id!)
	}
	showProgress.value = true
	Service.request({
		method: 'POST',
		url: '/liveData/add',
		data: fileFormData,
		onUploadProgress(progressEvent) {
			percentage.value = Math.round((progressEvent.loaded / progressEvent.total) * 100)
		},
	}).then((data) => {
		if (data.data.success) {
			showProgress.value = false
			picLocation.value.imageList = data.data.info.imageList.reverse()
			picLocation.value.id = data.data.info.id
			selectedNode.value = picLocation.value.imageList[0]
			updateLayer(data.data.info)
		}
	})
}
function updateLayer(picdata: any) {
	currentFeature.set('id', picdata.id)
	currentFeature.set('addr', picdata.addr)
	currentFeature.set('addrDetail', picdata.addrDetail)
	currentFeature.set('imageList', picdata.imageList)
	if (isAdd) {
		locationLayer?.getSource()?.addFeature(currentFeature)
	}
}
async function checkLocations(checked: boolean) {
	if (!locationLayer) {
		const features = await getPictureNodes()
		const vLayer = new VectorLayer({
			source: new VectorSource({
				features,
			}),
			style: new Style({
				image: new Icon({
					src: picIcon,
				}),
			}),
		})
		vLayer.set('name', 'picture')
		MapUtility.instance().MapControl?.addLayer(vLayer)
		locationLayer = vLayer
	}
	locationLayer.setVisible(checked)
}

const deletePic = () => {
	Service.post({
		url: '/liveData/remove',
		params: {
			id: selectedNode.value.id,
		},
	}).then((res) => {
		if (res.data.success) {
			const index = picLocation.value.imageList.indexOf(selectedNode.value)
			picLocation.value.imageList.splice(index, 1)
			if (picLocation.value.imageList.length > 0) {
				selectedNode.value = picLocation.value.imageList[0]
			} else {
				selectedNode.value.insertTime = CommonUtil.DateTimeFormat(new Date())
				selectedNode.value.id = ''
			}
		}
	})
}

const deletePoint = () => {
	Service.post({
		url: '/liveData/removeLiveData',
		params: {
			id: picLocation.value.id,
		},
	}).then((data) => {
		if (data.data.success) {
			//update map features
			const feature = locationLayer
				?.getSource()
				?.getFeatures()
				.find((f) => {
					return f.get('id') == picLocation.value.id
				})
			if (feature) {
				locationLayer?.getSource()?.removeFeature(feature)
			}
			//
			dialogVisible.value = false
		}
	})
}
onMounted(() => {})
Bus.$on('checkLocations', checkLocations)
</script>

<style lang="scss" scoped>
.dialog-header {
	height: 51px;
	background-image: url('@/assets/ecology/bg-header.svg');
	background-size: 100% 100%;
	display: flex;
	span {
		margin: auto 0 auto 90px;
		font-size: 1rem;
	}
	.buttons {
		user-select: none;
		display: flex;
		margin: auto 20px auto auto;
		.button {
			width: 68px;
			height: 35px;
			margin: auto 10px;
			border-radius: 0;
			border-color: rgb(19, 69, 117);
			border-width: 1px;
			border-style: solid;
			color: #b0d8f5;
			background: linear-gradient(to top, rgba(12, 53, 111, 0.521), rgba(12, 53, 111, 0));
			// background-color: rgba(12, 53, 111, 0.379);
			&:hover {
				// border-width: 2px;
				border-color: #147ae7;
			}
			cursor: pointer;
		}
		img {
			margin: auto 30px auto 45px;
			&:hover {
				cursor: pointer;
			}
		}
	}
}
.disabled {
	cursor: not-allowed;
	button {
		pointer-events: none;
		color: gray !important;
	}
}
.clip-corner {
	background-color: #121a27ad;
	height: 594px;
	width: 883px;
	display: flex;
	flex-direction: column;
	color: rgb(153, 179, 200);
	border-radius: 5px;
	.main {
		flex: 1;
		//此处一定要设置一个高度，高度值可以随意，否则图片会把header挤掉，原因未知。2022-12-06踩的坑。
		height: 2px;
		margin: 10px 0;
		background-color: #071225;
	}
	.picture {
		height: 100%;
		width: 100%;
		object-fit: contain;
	}
	.content {
		height: 100%;
	}
	.picture-list {
		position: absolute;
		top: 70px;
		right: 20px;
	}
	.description {
		position: absolute;
		bottom: 20px;
		left: 25px;
		font-size: 1rem;
		.address {
			font-size: 0.6rem;
			margin-left: 10px;
		}
		.datepicker {
			position: absolute;
			bottom: 20px;
		}
	}
	.operation {
		position: absolute;
		right: 218px;
		bottom: 20px;
		display: flex;
		img {
			&:hover {
				cursor: pointer;
			}
			margin: auto 5px;
		}
	}
	.gradient {
		position: absolute;
		height: 215px;
		bottom: 0;
		left: 0;
		right: 0;
		background-image: url('@/assets/ecology/picGradient.png');
		background-size: 100% 100%;
		pointer-events: none;
	}
}
.picture-node {
	height: 121px;
	width: 178px;
	margin: 10px;
	border-style: solid;
	border-width: 3px;
	border-color: #003f82;
	background-color: #003f82;
	border-radius: 5px;
}
.active {
	border-color: #1dbae7;
}
.progress {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	margin: auto;
}
:deep(.n-upload-trigger) {
	display: flex;
}
:deep(.n-input) {
	.n-input__placeholder {
		color: rgb(112, 112, 112) !important;
		font-style: italic;
	}
}

.carousel {
	position: absolute;
	height: 90vh;
	width: 70vw;
	z-index: 9999;

	left: 0;
	right: 0;
	top: 0;
	bottom: 0;

	margin: auto;
	// background-color: rgba($color: #000000, $alpha: 0.4);
	display: flex;
}

.carousel-img {
	width: 90%;
	height: 100%;
	object-fit: contain;
	margin: auto;
}

.custom-arrow {
	position: absolute;
	display: flex;

	left: 0;
	right: 0;
	top: 0;
	bottom: 0;

	margin: auto;
}

.custom-arrow button {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
	color: #fff;
	background-color: rgba(255, 255, 255, 0.1);
	border-width: 0;
	border-radius: 8px;
	transition: background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	cursor: pointer;
	margin: auto 0;
}
.right {
	margin: auto 0 auto auto !important;
}
.custom-arrow button:hover {
	background-color: rgba(255, 255, 255, 0.2);
}

.custom-arrow button:active {
	transform: scale(0.95);
	transform-origin: center;
}

.custom-dots {
	display: flex;
	margin: 0;
	padding: 0;
	position: absolute;
	bottom: 20px;
	left: 20px;
}

.custom-dots li {
	display: inline-block;
	width: 12px;
	height: 4px;
	margin: 0 3px;
	border-radius: 4px;
	background-color: rgba(255, 255, 255, 0.4);
	transition: width 0.3s, background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	cursor: pointer;
}

.custom-dots li.is-active {
	width: 40px;
	background: #fff;
}
</style>
