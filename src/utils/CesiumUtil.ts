import * as Cesium from 'cesium'
import Service from '../service'
import { wmsHost as host } from '@/service/request/config'
import { GaoDeImageryProvider } from './GaodeTileProvider'

export default class CesiumMapUtil {
	static m_util
	public viewer: Cesium.Viewer | undefined
	static instance(): CesiumMapUtil {
		if (!this.m_util) {
			this.m_util = new CesiumMapUtil()
		}
		return this.m_util
	}
	public Init(containerId: string) {
		const viewer = new Cesium.Viewer('map-container', {
			baseLayerPicker: false,
			fullscreenButton: false,
			geocoder: false,
			homeButton: false,
			timeline: false,
			vrButton: false,
			navigationHelpButton: false,
			animation: false,
			infoBox: false,
			// terrainProvider: Cesium.createWorldTerrain(),
			// imageryProvider: arcgis,
		})
		// 去除logo
		//@ts-ignore
		viewer.cesiumWidget.creditContainer.style.display = 'none'
		viewer.clock.onTick.addEventListener(function () {
			if (viewer.camera.pitch > 0) {
				viewer.scene.screenSpaceCameraController.enableTilt = false
			}
		})
		var mousePosition, startMousePosition
		var handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas)
		handler.setInputAction(function (movement) {
			mousePosition = startMousePosition = Cesium.Cartesian3.clone(movement.position)
			handler.setInputAction(function (movement) {
				mousePosition = movement.endPosition
				var y = mousePosition.y - startMousePosition.y
				if (y > 0) {
					viewer.scene.screenSpaceCameraController.enableTilt = true
				}
			}, Cesium.ScreenSpaceEventType.MOUSE_MOVE)
		}, Cesium.ScreenSpaceEventType.RIGHT_DOWN)
		viewer.camera.flyTo({
			destination: Cesium.Cartesian3.fromDegrees(112.807, 23.107, 200000),
			orientation: {
				heading: Cesium.Math.toRadians(0.0),
				pitch: Cesium.Math.toRadians(-90.0),
			},
			duration: 0,
		})
		this.viewer = viewer
		// this.addWmsLayer({
		// 	host,
		// 	layerName: 'Base_foshan_202205',
		// 	styles: '',
		// })
	}
	public addWmsLayer(option: AddLayerOptions, layerIndex?: number) {
		const wmsProvider = new Cesium.WebMapServiceImageryProvider({
			url: option.host,
			layers: option.layerName,
			parameters: {
				FORMAT: 'image/png',
				layers: option.layerName,
				STYLES: option.styles,
				tiled: true,
				SRS: 'EPSG:4326',
				TRANSPARENT: true,
			},
		})
		const index = layerIndex == undefined ? 0 : layerIndex
		return this.viewer?.imageryLayers.addImageryProvider(
			wmsProvider,
			this.viewer.imageryLayers.length - index
		)
	}

	public addXyzLayer(url: string) {
		const custom = new Cesium.UrlTemplateImageryProvider({
			// url: 'https://tiles.qxsjcloud.com/services/qijiang22/tiles/{z}/{x}/{y}.png',
			url,
		})
		this.viewer?.imageryLayers.addImageryProvider(custom)
	}

	public setTerrain(url: string) {
		const terrainProvider = new Cesium.CesiumTerrainProvider({
			url,
		})

		this.viewer!.terrainProvider = terrainProvider
		// this.viewer!.scene.globe.terrainExaggeration = 2
	}

	public addRegion() {
		this.addWmsLayer({
			host,
			layerName: 'bound',
			styles: '',
			format: 'png',
		})
	}

	public addAmap_Cia_Roadnet() {
		return this.viewer?.imageryLayers.addImageryProvider(
			new GaoDeImageryProvider(),
			this.viewer.imageryLayers.length - 2
		)
	}
}
