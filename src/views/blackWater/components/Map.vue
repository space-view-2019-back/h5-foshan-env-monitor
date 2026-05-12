<template>
	<!-- 地图容器 -->
	<div class="map-box">
		<!-- 地图渲染容器 -->
		<div id="map" class="box"></div>

		<!-- 右侧工具栏 -->
		<ToolbarRight
			@changeVisible="changeBlackOdorVisible"
			@changeSamplingPointVisible="changeSamplingPointVisible"
			:active="active"
			:samplingPointActive="samplingPointActive"
		/>

		<!-- 图片预览弹窗 -->
		<NModal v-model:show="imageDialogVisible" :mask-closable="false" class="image-preview-modal">
			<div class="image-preview-container">
				<!-- 弹窗头部 -->
				<div class="image-preview-header">
					<h3>{{ currentPoint?.samplingPoint || '图片预览' }}</h3>
					<div
						class="image-preview-header-right"
						:style="{
							color:
								currentPoint?.type === 'red'
									? '#f33144'
									: currentPoint?.type === 'yellow'
									? '#ebd608'
									: '#233de2',
						}"
					>
						<span>溶解氧：{{ currentPoint?.do?.toFixed(2) }}</span>
						<span>氨氮：{{ currentPoint?.nh3n?.toFixed(2) }}</span>
					</div>
					<div class="close-btn" @click="imageDialogVisible = false">×</div>
				</div>

				<!-- 图片内容区域 -->
				<div class="image-preview-content" v-if="imageList.length > 0">
					<!-- 图片展示区域 -->
					<div class="image-wrapper">
						<img :src="currentImage" :alt="currentPoint?.samplingPoint" />
						<!-- 水质信息展示 -->
						<!-- <div class="image-info">
							<span>溶解氧：{{ currentPoint?.do }}</span>
							<span>氨氮：{{ currentPoint?.nh3n }}</span>
						</div> -->
					</div>

					<!-- 图片控制按钮 -->
					<div class="image-controls">
						<button
							class="arrow-btn prev-btn"
							@click="prevImage"
							:disabled="currentImageIndex === 0"
							:class="{ disabled: currentImageIndex === 0 }"
						>
							‹
						</button>
						<div class="image-counter">{{ currentImageIndex + 1 }} / {{ imageList.length }}</div>
						<button
							class="arrow-btn next-btn"
							@click="nextImage"
							:disabled="currentImageIndex === imageList.length - 1"
							:class="{ disabled: currentImageIndex === imageList.length - 1 }"
						>
							›
						</button>
					</div>
				</div>

				<!-- 空状态提示 -->
				<div class="image-preview-empty" v-else>
					<p>暂无图片</p>
				</div>
			</div>
		</NModal>
	</div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref, computed } from 'vue'
import 'ol/ol.css'

// 工具类和组件导入
import MapUtility from '@/utils/MapUtility'
import ToolbarRight from './ToolbarRight.vue'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { commonStore } from '@/store/modules/common'
import { useBlackWater } from '../hooks/index'
import { NModal } from 'naive-ui'

// OpenLayers 相关导入
import { Layer } from 'ol/layer'
import { Feature } from 'ol'
import { Point } from 'ol/geom'
import { Vector as VectorLayer } from 'ol/layer'
import { Vector as VectorSource } from 'ol/source'
import { Style, Icon, Text, Fill, Stroke } from 'ol/style'

// 静态资源导入
import markerIconBlue from '@/assets/images/local_blue.png'
import markerIconRed from '@/assets/images/local_red.png'
import markerIconYellow from '@/assets/images/local_yellow.png'

// 图片资源导入 - 按采样点分组组织
// caochang 采样点图片
import caochang1 from '@/assets/blackWater/caochang/1.png'
import caochang2 from '@/assets/blackWater/caochang/2.png'
import caochang3 from '@/assets/blackWater/caochang/3.png'

// yuejushanglin 采样点图片
import yuejushanglin1 from '@/assets/blackWater/yuejushanglin/1.png'
import yuejushanglin2 from '@/assets/blackWater/yuejushanglin/2.png'
import yuejushanglin3 from '@/assets/blackWater/yuejushanglin/3.png'
import yuejushanglin4 from '@/assets/blackWater/yuejushanglin/4.png'
import yuejushanglin5 from '@/assets/blackWater/yuejushanglin/5.png'
import yuejushanglin6 from '@/assets/blackWater/yuejushanglin/6.png'

// shuangyuxiangbao 采样点图片
import shuangyuxiangbao1 from '@/assets/blackWater/shuangyuxiangbao/1.png'
import shuangyuxiangbao2 from '@/assets/blackWater/shuangyuxiangbao/2.png'
import shuangyuxiangbao3 from '@/assets/blackWater/shuangyuxiangbao/3.png'
import shuangyuxiangbao4 from '@/assets/blackWater/shuangyuxiangbao/4.png'
import shuangyuxiangbao5 from '@/assets/blackWater/shuangyuxiangbao/5.png'
import shuangyuxiangbao6 from '@/assets/blackWater/shuangyuxiangbao/6.png'
import shuangyuxiangbao7 from '@/assets/blackWater/shuangyuxiangbao/7.png'

// hongganggongyeyuan 采样点图片
import hongganggongyeyuan1 from '@/assets/blackWater/hongganggongyeyuan/1.png'
import hongganggongyeyuan2 from '@/assets/blackWater/hongganggongyeyuan/2.png'
import hongganggongyeyuan3 from '@/assets/blackWater/hongganggongyeyuan/3.png'
import hongganggongyeyuan4 from '@/assets/blackWater/hongganggongyeyuan/4.png'

// wanqing2 采样点图片
import wanqing21 from '@/assets/blackWater/wanqing2/1.png'
import wanqing22 from '@/assets/blackWater/wanqing2/2.png'
import wanqing23 from '@/assets/blackWater/wanqing2/3.png'
import wanqing24 from '@/assets/blackWater/wanqing2/4.png'
import wanqing25 from '@/assets/blackWater/wanqing2/5.png'

// youlunwujin 采样点图片
import youlunwujin1 from '@/assets/blackWater/youlunwujin/1.png'
import youlunwujin2 from '@/assets/blackWater/youlunwujin/2.png'
import youlunwujin3 from '@/assets/blackWater/youlunwujin/3.png'
import youlunwujin4 from '@/assets/blackWater/youlunwujin/4.png'
import youlunwujin5 from '@/assets/blackWater/youlunwujin/5.png'

// tuanjieyong 采样点图片
import tuanjieyong1 from '@/assets/blackWater/tuanjieyong/1.png'
import tuanjieyong2 from '@/assets/blackWater/tuanjieyong/2.png'
import tuanjieyong3 from '@/assets/blackWater/tuanjieyong/3.png'
import tuanjieyong4 from '@/assets/blackWater/tuanjieyong/4.png'

// huadougongyeyuan 采样点图片
import huadougongyeyuan1 from '@/assets/blackWater/huadougongyeyuan/1.png'
import huadougongyeyuan2 from '@/assets/blackWater/huadougongyeyuan/2.png'
import huadougongyeyuan3 from '@/assets/blackWater/huadougongyeyuan/3.png'
import huadougongyeyuan4 from '@/assets/blackWater/huadougongyeyuan/4.png'

import wuqungongye1 from '@/assets/blackWater/wuqungongye/1.png'
import wuqungongye2 from '@/assets/blackWater/wuqungongye/2.png'
import wuqungongye3 from '@/assets/blackWater/wuqungongye/3.png'
import wuqungongye4 from '@/assets/blackWater/wuqungongye/4.png'

// gongyiyun 采样点图片
import gongyiyun1 from '@/assets/blackWater/gongyiyun/1.jpg'
import gongyiyun2 from '@/assets/blackWater/gongyiyun/2.jpg'
import gongyiyun3 from '@/assets/blackWater/gongyiyun/3.jpg'
import gongyiyun4 from '@/assets/blackWater/gongyiyun/4.jpg'

// zhongxinwo1 采样点图片
import zhongxinwo11 from '@/assets/blackWater/zhongxinwo1/1.jpg'
import zhongxinwo12 from '@/assets/blackWater/zhongxinwo1/2.jpg'
import zhongxinwo13 from '@/assets/blackWater/zhongxinwo1/3.jpg'
import zhongxinwo14 from '@/assets/blackWater/zhongxinwo1/4.jpg'

// zhongxinwo2 采样点图片
import zhongxinwo21 from '@/assets/blackWater/zhongxinwo2/1.jpg'
import zhongxinwo22 from '@/assets/blackWater/zhongxinwo2/2.jpg'
import zhongxinwo23 from '@/assets/blackWater/zhongxinwo2/3.jpg'

// huaxiongboli 采样点图片
import huaxiongboli1 from '@/assets/blackWater/huaxiongboli/1.jpg'
import huaxiongboli2 from '@/assets/blackWater/huaxiongboli/2.jpg'
import huaxiongboli3 from '@/assets/blackWater/huaxiongboli/3.jpg'

// danboli 采样点图片
import danboli1 from '@/assets/blackWater/danboli/1.jpg'
import danboli2 from '@/assets/blackWater/danboli/2.jpg'
import danboli3 from '@/assets/blackWater/danboli/3.jpg'

// chendongyong2 采样点图片
import chendongyong21 from '@/assets/blackWater/chendongyong2/1.jpg'
import chendongyong22 from '@/assets/blackWater/chendongyong2/2.jpg'
import chendongyong23 from '@/assets/blackWater/chendongyong2/3.jpg'

// ==================== 常量配置 ====================

/**
 * 采样点图片映射配置
 * key: 采样点文件夹名
 * value: 对应的图片资源数组
 */
const SAMPLING_POINT_IMAGES: { [key: string]: string[] } = {
	// 草场采样点图片
	caochang: [caochang1, caochang2, caochang3],

	// 悦居尚林采样点图片
	yuejushanglin: [
		yuejushanglin1,
		yuejushanglin2,
		yuejushanglin3,
		yuejushanglin4,
		yuejushanglin5,
		yuejushanglin6,
	],

	// 双鱼象宝采样点图片
	shuangyuxiangbao: [
		shuangyuxiangbao1,
		shuangyuxiangbao2,
		shuangyuxiangbao3,
		shuangyuxiangbao4,
		shuangyuxiangbao5,
		shuangyuxiangbao6,
		shuangyuxiangbao7,
	],

	// 红岗工业园采样点图片
	hongganggongyeyuan: [
		hongganggongyeyuan1,
		hongganggongyeyuan2,
		hongganggongyeyuan3,
		hongganggongyeyuan4,
	],

	// 万庆2采样点图片
	wanqing2: [wanqing21, wanqing22, wanqing23, wanqing24, wanqing25],

	// 友伦五金采样点图片
	youlunwujin: [youlunwujin1, youlunwujin2, youlunwujin3, youlunwujin4, youlunwujin5],

	// 团结涌采样点图片
	tuanjieyong: [tuanjieyong1, tuanjieyong2, tuanjieyong3, tuanjieyong4],

	// 华都工业园采样点图片
	huadougongyeyuan: [huadougongyeyuan1, huadougongyeyuan2, huadougongyeyuan3, huadougongyeyuan4],

	// 务群工业采样点图片
	wuqungongye: [wuqungongye1, wuqungongye2, wuqungongye3, wuqungongye4],

	// 公益云量仓储采样点图片
	gongyiyun: [gongyiyun1, gongyiyun2, gongyiyun3, gongyiyun4],

	// 中心涡涌狮岭村段1采样点图片
	zhongxinwo1: [zhongxinwo11, zhongxinwo12, zhongxinwo13, zhongxinwo14],

	// 中心涡涌狮岭村段2采样点图片
	zhongxinwo2: [zhongxinwo21, zhongxinwo22, zhongxinwo23],

	// 华雄玻璃西边河涌采样点图片
	huaxiongboli: [huaxiongboli1, huaxiongboli2, huaxiongboli3],

	// 丹伯里金属制品采样点图片
	danboli: [danboli1, danboli2, danboli3],

	// 陈洞涌2采样点图片
	chendongyong2: [chendongyong21, chendongyong22, chendongyong23],
}

/**
 * 地图配置常量
 */
const MAP_CONFIG = {
	// 南海区标注坐标
	REGION_COORDINATES: [112.99581310968908, 23.104943063551403],
	// 地图边界范围 [左, 下, 右, 上]
	BOUNDS: [112.74659569820975, 22.748022916194472, 113.30861056607125, 23.433295295120853],
	// 瓦片图层URL
	TILE_LAYER_URL: 'http://183.238.194.83:7080/services/nanhai_202501_GF2/tiles/{z}/{x}/{y}.png',
	// 黑臭水体图层URL
	BLACK_ODOR_LAYER_URL:
		'http://183.238.194.83:7080/services/lishui_202501_BOI/tiles/{z}/{x}/{y}.png',
	// 黑臭水体图层URL2
	BLACK_ODOR_LAYER_URL2:
		'http://183.238.194.83:7080/services/shishan_20250127_BOI/tiles/{z}/{x}/{y}.png',
}

/**
 * 样式配置常量
 */
const STYLE_CONFIG = {
	// 采样点图标缩放比例
	MARKER_SCALE: 0.5,
	// 文字偏移距离
	TEXT_OFFSET_Y: -25,
	// 图层z-index
	SAMPLING_POINTS_Z_INDEX: 1000,
}

// ==================== 变量定义 ====================

/**
 * 全局状态管理
 */
const layersStore = MapLayersStore()
const common = commonStore()
const { list } = useBlackWater()

/**
 * 地图图层变量
 */
let blackOdorLayer: Layer | undefined // 黑臭水体图层
let blackOdorLayer2: Layer | undefined // 黑臭水体图层2
let samplingPointLayer: VectorLayer<VectorSource> | undefined // 采样点图层
let samplingPointSource: VectorSource | undefined // 采样点数据源
let nanhaiLayer: Layer | undefined // 里水镇图层

/**
 * 悬停状态跟踪
 */
let currentHoveredFeature: Feature | null = null // 当前悬停的采样点feature

/**
 * 图片预览相关状态
 */
const imageDialogVisible = ref(false) // 图片预览弹窗显示状态
const currentPoint = ref<any>(null) // 当前选中的采样点数据
const imageList = ref<string[]>([]) // 当前采样点的图片列表
const currentImageIndex = ref(0) // 当前显示的图片索引

/**
 * 工具栏状态
 */
const active = ref(true) // 黑臭水体图层显示状态
const samplingPointActive = ref(true) // 采样点图层显示状态

/**
 * 计算属性
 */
const currentImage = computed(() => {
	return imageList.value[currentImageIndex.value] || ''
})

// ==================== 工具函数 ====================

/**
 * 根据图片路径加载对应采样点的图片列表
 * @param imgPath 图片路径
 * @returns 图片URL数组
 */
function loadImages(imgPath: string): string[] {
	try {
		// 从imgPath中提取文件夹名称
		const folderName = imgPath.split('/').filter(Boolean).pop() || ''

		console.log('正在加载图片，文件夹名:', folderName)

		// 从配置中获取对应文件夹的图片
		const images = SAMPLING_POINT_IMAGES[folderName] || []

		console.log(`采样点 ${folderName} 找到 ${images.length} 张图片`)

		return images
	} catch (error) {
		console.error('加载图片失败:', error)
		return []
	}
}

// ==================== 采样点管理 ====================

/**
 * 创建采样点标记样式
 * @param samplingPointName 采样点名称
 * @param isHover 是否处于悬停状态（用于放大图标和改变文字颜色）
 * @returns OpenLayers样式对象
 */
function createSamplingPointStyle(
	samplingPointName: string,
	isHover: boolean = false,
	type: 'red' | 'yellow' | 'blue' = 'blue'
): Style {
	const scale = isHover ? STYLE_CONFIG.MARKER_SCALE * 1.1 : STYLE_CONFIG.MARKER_SCALE
	const font = isHover ? '16px 微软雅黑' : '12px 微软雅黑'
	const textColor = type === 'red' ? '#a70102' : type === 'yellow' ? '#ebd608' : '#233de2'
	const strokeColor = type === 'red' ? '#ffffff' : type === 'yellow' ? '#333333' : '#ffffff'

	return new Style({
		image: new Icon({
			src: type === 'red' ? markerIconRed : type === 'yellow' ? markerIconYellow : markerIconBlue,
			scale: scale,
		}),
		text: new Text({
			text: samplingPointName,
			stroke: new Stroke({
				color: strokeColor,
				width: 1,
			}),
			fill: new Fill({
				color: textColor,
			}),
			font: font,
			offsetY: STYLE_CONFIG.TEXT_OFFSET_Y,
			backgroundFill: new Fill({
				color: 'rgba(0, 0, 0, 0.25)',
			}),
		}),
	})
}

/**
 * 添加采样点标记到地图
 * 为每个采样点创建标记并添加到地图图层中
 */
function addSamplingPoints() {
	// 初始化采样点数据源和图层
	if (!samplingPointSource) {
		samplingPointSource = new VectorSource({
			wrapX: false,
		})
		samplingPointLayer = new VectorLayer({
			source: samplingPointSource,
			zIndex: STYLE_CONFIG.SAMPLING_POINTS_Z_INDEX, // 确保在最上层
		})
		samplingPointLayer.set('name', 'samplingPoints')
		samplingPointLayer.setVisible(samplingPointActive.value) // 设置默认可见性
		MapUtility.instance().MapControl?.addLayer(samplingPointLayer)
	}

	// 确保数据源已初始化
	const source = samplingPointSource
	if (!source) {
		console.error('采样点数据源初始化失败')
		return
	}

	// 清空现有标记
	source.clear()

	// 为每个采样点创建标记
	list.value.forEach((item) => {
		// 地图使用 EPSG:4326 投影，直接使用经纬度坐标
		const point = new Point([item.longitude, item.latitude])
		const feature = new Feature(point)

		// 设置要素属性
		feature.set('samplingPoint', item.samplingPoint)
		feature.set('data', item)

		// 设置样式
		const style = createSamplingPointStyle(item.samplingPoint, false, item.type)
		feature.setStyle(style)

		// 添加到数据源
		source.addFeature(feature)
	})
}

// ==================== 事件处理 ====================

/**
 * 处理地图点击事件
 * 当点击采样点时显示对应的图片预览
 * @param e 地图点击事件对象
 */
function handleMapClick(e: any) {
	const map = MapUtility.instance().MapControl
	if (!map) return

	// 确保采样点图层已初始化
	if (!samplingPointSource || !samplingPointLayer) {
		console.warn('采样点图层未初始化')
		return
	}

	// 获取点击位置的要素
	const features = map.getFeaturesAtPixel(e.pixel, {
		hitTolerance: 5,
		layerFilter: (layer) => layer.get('name') === 'samplingPoints',
	})

	if (features && features.length > 0) {
		const feature = features[0]
		const pointData = feature.get('data')

		if (pointData) {
			currentPoint.value = pointData
			showImageDialog(pointData)
		}
	}
}

/**
 * 处理鼠标移动事件
 * 为采样点提供鼠标悬停效果（鼠标样式和放大效果）
 * @param e 鼠标移动事件对象
 */
function handleMouseMove(e: any) {
	const map = MapUtility.instance().MapControl
	if (!map) return

	// 获取鼠标位置的要素
	const features = map.getFeaturesAtPixel(e.pixel, {
		layerFilter: (layer) => layer.get('name') === 'samplingPoints',
	})

	// 检查鼠标是否悬停在采样点上
	const hit = features && features.length > 0

	// 切换鼠标样式
	map.getTargetElement().style.cursor = hit ? 'pointer' : ''

	// 处理采样点放大效果
	handleSamplingPointHover(hit, e.pixel)
}

/**
 * 处理采样点悬停放大效果
 * 确保每次只有一个采样点处于悬停状态
 * @param isHovering 是否悬停在采样点上
 * @param pixel 鼠标位置像素坐标
 */
function handleSamplingPointHover(isHovering: boolean, pixel: [number, number]) {
	if (!samplingPointSource) return

	if (isHovering) {
		// 鼠标悬停在采样点上
		const features = MapUtility.instance().MapControl?.getFeaturesAtPixel(pixel, {
			layerFilter: (layer) => layer.get('name') === 'samplingPoints',
		})

		if (features && features.length > 0) {
			const newHoveredFeature = features[0] as Feature

			// 如果悬停的feature发生变化
			if (currentHoveredFeature !== newHoveredFeature) {
				// 恢复之前悬停的feature样式
				if (currentHoveredFeature) {
					const prevPointData = currentHoveredFeature.get('data')
					if (prevPointData) {
						const normalStyle = createSamplingPointStyle(
							prevPointData.samplingPoint,
							false,
							prevPointData.type
						)
						currentHoveredFeature.setStyle(normalStyle)
					}
				}

				// 设置新的悬停feature
				currentHoveredFeature = newHoveredFeature
				const pointData = newHoveredFeature.get('data')

				if (pointData) {
					// 鼠标悬停时放大1.1倍并改变文字颜色
					const hoverStyle = createSamplingPointStyle(pointData.samplingPoint, true, pointData.type)
					newHoveredFeature.setStyle(hoverStyle)
				}
			}
		}
	} else {
		// 鼠标不在采样点上 - 恢复当前悬停的feature样式
		if (currentHoveredFeature) {
			const pointData = currentHoveredFeature.get('data')
			if (pointData) {
				const normalStyle = createSamplingPointStyle(pointData.samplingPoint, false, pointData.type)
				currentHoveredFeature.setStyle(normalStyle)
			}
			currentHoveredFeature = null
		}
	}
}

/**
 * 重置所有采样点样式为原始状态
 */
function resetAllSamplingPointsStyle() {
	if (!samplingPointSource) return

	// 遍历所有采样点要素，恢复原始样式
	samplingPointSource.getFeatures().forEach((feature: Feature) => {
		const pointData = feature.get('data')
		if (pointData) {
			const normalStyle = createSamplingPointStyle(pointData.samplingPoint, false, pointData.type)
			feature.setStyle(normalStyle)
		}
	})
}

// ==================== 图片预览管理 ====================

/**
 * 显示图片预览弹窗
 * @param pointData 采样点数据
 */
function showImageDialog(pointData: any) {
	imageDialogVisible.value = true
	currentImageIndex.value = 0

	// 加载图片
	const images = loadImages(pointData.imgPath)
	imageList.value = images

	console.log(`采样点 ${pointData.samplingPoint} 找到 ${images.length} 张图片:`, images)

	if (images.length === 0) {
		console.info(`采样点 ${pointData.samplingPoint} 暂无图片`)
		// 可以在这里设置一个默认的提示图片或者空状态
	}
}

/**
 * 切换到上一张图片
 */
function prevImage() {
	if (currentImageIndex.value > 0) {
		currentImageIndex.value--
	}
}

/**
 * 切换到下一张图片
 */
function nextImage() {
	if (currentImageIndex.value < imageList.value.length - 1) {
		currentImageIndex.value++
	}
}

// ==================== 地图初始化 ====================

/**
 * 创建南海区标注图层
 * 在地图上添加南海区文字标注
 */
function createRegionLabelLayer(): VectorLayer<VectorSource> {
	const regionPoint = new Point(MAP_CONFIG.REGION_COORDINATES)
	const regionFeature = new Feature(regionPoint)
	regionFeature.set('name', '南海区')

	const regionLayer = new VectorLayer({
		source: new VectorSource({
			features: [regionFeature],
		}),
		style: new Style({
			text: new Text({
				text: '南海区',
				fill: new Fill({
					color: 'yellow',
				}),
				font: '16px 微软雅黑',
			}),
		}),
	})
	regionLayer.set('name', 'nanhai')
	return regionLayer
}

/**
 * 清理旧的区域图层
 * 移除已存在的region图层，避免重复添加
 */
function cleanupRegionLayers() {
	MapUtility.instance()
		.MapControl?.getLayers()
		.forEach((layer) => {
			if (layer.get('name') === 'region') {
				MapUtility.instance().MapControl?.removeLayer(layer)
			}
		})
}

/**
 * 设置地图视图范围
 * 将地图视野调整到南海区边界范围
 */
function setMapViewBounds() {
	const map = MapUtility.instance().MapControl
	map?.getView().fit(MAP_CONFIG.BOUNDS)
}

/**
 * 初始化地图
 * 设置地图的基本图层、标注和事件监听
 */
async function initMap() {
	// 初始化地图实例
	await MapUtility.instance().InitMap('map')

	// 清理旧的区域图层
	cleanupRegionLayers()

	// 添加底图和专题图层
	await MapUtility.instance().addBlackBg('./nanhai_jiezhen.json')
	await MapUtility.instance().addShadeByUrl('./nanhai_jiezhen.json')
	await MapUtility.instance().addRegionByUrl('./nanhai_jiezhen.json', 'yellow')
	MapUtility.instance().addXyzLayer(MAP_CONFIG.TILE_LAYER_URL)

	// 添加黑臭水体图层
	blackOdorLayer = MapUtility.instance().addXyzLayer(MAP_CONFIG.BLACK_ODOR_LAYER_URL)
	blackOdorLayer2 = MapUtility.instance().addXyzLayer(MAP_CONFIG.BLACK_ODOR_LAYER_URL2)
	blackOdorLayer.setVisible(true)
	blackOdorLayer2.setVisible(true)

	await MapUtility.instance().addRegionByUrl('./nanhai_jiezhen.json')

	nanhaiLayer = await MapUtility.instance().addRegionByUrl('./nanhai_black_odor.json', 'red', 2)
	nanhaiLayer.setVisible(true)

	// 添加南海区标注
	// const regionLayer = createRegionLabelLayer()
	// MapUtility.instance().MapControl?.addLayer(regionLayer)

	// 添加采样点标记
	addSamplingPoints()

	// 设置地图视图范围
	setMapViewBounds()

	// 绑定事件监听
	MapUtility.instance().MapControl?.on('singleclick', handleMapClick)
	MapUtility.instance().MapControl?.on('pointermove', handleMouseMove)
}

// ==================== 工具栏控制 ====================

/**
 * 切换黑臭水体图层显示状态
 */
const changeBlackOdorVisible = () => {
	active.value = !active.value
	blackOdorLayer?.setVisible(active.value)
	blackOdorLayer2?.setVisible(active.value)
	nanhaiLayer?.setVisible(active.value)
}

/**
 * 切换采样点图层显示状态
 */
const changeSamplingPointVisible = () => {
	samplingPointActive.value = !samplingPointActive.value
	samplingPointLayer?.setVisible(samplingPointActive.value)
}

// ==================== 生命周期 ====================

onMounted(() => {
	initMap()
})

onUnmounted(() => {
	// 重置全局状态
	layersStore.$reset()
	common.$reset()
})
</script>

<style lang="scss" scoped>
#map {
	height: 100vh; // 全屏高度
	width: 100vw; // 全屏宽度
	background-color: rgb(0, 25, 46); // 深蓝色背景
}

// ==================== 图片预览弹窗样式 ====================

/**
 * 图片预览弹窗容器
 */
.image-preview-container {
	background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); // 蓝色渐变背景
	border-radius: 8px;
	overflow: hidden;
}

/**
 * 弹窗头部样式
 */
.image-preview-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	height: 48px;
	padding: 0 32px;
	background: rgba(0, 0, 0, 0.3); // 半透明黑色背景
	border-bottom: 1px solid rgba(255, 255, 255, 0.1);

	h3 {
		color: #fff;
		margin: 0;
		font-size: 20px;
		font-weight: 500;
	}

	.image-preview-header-right {
		height: 100%;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		padding-bottom: 4px;
		margin: 0 24px;
		flex: 1;
		gap: 20px;
		span {
			// color: #fff;
			font-size: 14px;
			font-weight: 500;
		}
	}

	.close-btn {
		cursor: pointer;
		color: #fff;
		font-size: 32px;
		line-height: 1;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 4px;
		transition: background-color 0.3s;

		&:hover {
			background-color: rgba(255, 255, 255, 0.2);
		}
	}
}

/**
 * 图片内容区域样式
 */
.image-preview-content {
	position: relative;
	padding: 12px 24px;
	min-height: 500px;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

/**
 * 图片展示区域样式
 */
.image-wrapper {
	width: 100%;
	height: 75vh; // 占视窗高度的75%
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 12px;

	img {
		height: 100%;
		object-fit: contain; // 保持图片比例
		border-radius: 8px;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
	}

	.image-info {
		display: flex;
		flex-direction: column;
		gap: 10px;
		color: #fff;
		font-size: 14px;
		font-weight: 500;
		margin-left: 18px;
	}
}

/**
 * 图片控制按钮区域样式
 */
.image-controls {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 30px;
}

/**
 * 切换图片按钮样式
 */
.arrow-btn {
	width: 36px;
	height: 36px;
	padding-bottom: 4px;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.2);
	border: 2px solid rgba(255, 255, 255, 0.3);
	color: #fff;
	font-size: 24px;
	cursor: pointer;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s;

	&:hover:not(.disabled) {
		background: rgba(255, 255, 255, 0.3);
		border-color: rgba(255, 255, 255, 0.5);
		transform: scale(1.1);
	}

	&.disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}
}

/**
 * 图片计数器样式
 */
.image-counter {
	color: #fff;
	font-size: 18px;
	font-weight: 500;
	padding: 4px 16px;
	background: rgba(0, 0, 0, 0.3);
	border-radius: 16px;
}

/**
 * 空状态样式
 */
.image-preview-empty {
	padding: 60px 30px;
	text-align: center;
	color: #fff;
	font-size: 18px;
}
</style>

<style lang="scss">
.image-preview-modal {
	// width: 90vw;
	max-width: 1200px;

	.n-modal__mask {
		background-color: rgba(0, 0, 0, 0.8); // 深色遮罩
	}

	.n-modal {
		// width: 100%;
	}
}
</style>
