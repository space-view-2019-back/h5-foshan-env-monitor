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
		const arcgis = new Cesium.UrlTemplateImageryProvider({
			// url: 'https://tiles.qxsjcloud.com/services/qijiang22/tiles/{z}/{x}/{y}.png',
			url: '/arcgis/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}',
		})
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
		viewer.camera.flyTo({
			destination: Cesium.Cartesian3.fromDegrees(112.807, 23.107, 200000),
			orientation: {
				heading: Cesium.Math.toRadians(0.0),
				pitch: Cesium.Math.toRadians(-90.0),
			},
			duration: 0,
		})
		this.viewer = viewer
		this.addWmsLayer({
			host,
			layerName: 'Base_foshan_202205',
			styles: '',
		})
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

	public setTerrain() {
		const terrainProvider = new Cesium.CesiumTerrainProvider({
			url: 'http://localhost:9003/terrain/yybEw3Fx',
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

	public loadVectorRegion() {
		const self = this
		Cesium.GeoJsonDataSource.load('/county.json').then(function (dataSource) {
			// Add the GeoJSON data to the viewer
			self.viewer!.dataSources.add(dataSource)

			// Get the entities from the data source
			var entities = dataSource.entities.values
			console.log(entities)

			// Loop through the entities and set their properties
			for (var i = 0; i < entities.length; i++) {
				var entity = entities[i]

				// Set the polygon properties
				entity.polygon.material = Cesium.Color.BLUE.withAlpha(0.5)
				entity.polygon.outlineWidth = 3

				// Set the label properties
				entity.label.text = entity.name
				console.log(entity.name)

				entity.label.font = '16px sans-serif'
				entity.label.fillColor = Cesium.Color.WHITE
				entity.label.outlineColor = Cesium.Color.BLACK
				entity.label.outlineWidth = 2
				entity.label.style = Cesium.LabelStyle.FILL_AND_OUTLINE
				entity.label.pixelOffset = new Cesium.Cartesian2(0, -30)
				entity.label.heightReference = Cesium.HeightReference.NONE
			}
		})
	}
}
