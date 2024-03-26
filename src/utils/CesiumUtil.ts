import * as Cesium from 'cesium'
import Service from '../service'
import { wmsHost as host } from '@/service/request/config'
import { GaoDeImageryProvider } from './GaodeTileProvider'
import CesiumWind from '@/cesium-wind'
import CesiumNavigation from 'cesium-navigation-es6'

const cesium_token =
	'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJjZDgxNzBhNS1hOTRiLTQ3MDktYjAzNi03NDVkMGY2YzQ4NzUiLCJpZCI6MzM1MzAsImlhdCI6MTU5ODg2MTc0OX0.hKEx-raTxAbjjZk7KI5TP3uHRtQC2vssoPz7SFh2zpU'

export default class CesiumMapUtil {
	static m_util
	public viewer: Cesium.Viewer | undefined
	//contour fileds
	readonly minHeight = -414.0 // approximate dead sea elevation
	readonly maxHeight = 8777.0 // approximate everest elevation
	readonly contourColor = Cesium.Color.RED.clone()
	private contourUniforms: any = {}
	private shadingUniforms: any = {}
	private viewModel = {
		enableContour: true,
		contourSpacing: 50.0,
		contourWidth: 2.0,
		selectedShading: 'none',
		changeColor: function () {
			CesiumMapUtil.instance().contourUniforms.color = Cesium.Color.fromRandom(
				{ alpha: 1.0 },
				CesiumMapUtil.instance().contourColor
			)
		},
	}
	static instance(): CesiumMapUtil {
		if (!this.m_util) {
			this.m_util = new CesiumMapUtil()
		}
		return this.m_util
	}
	public Init(containerId: string) {
		Cesium.Ion.defaultAccessToken = cesium_token
		const viewer = new Cesium.Viewer(containerId, {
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

		var options = {
			// 用于在使用重置导航重置地图视图时设置默认视图控制。接受的值是Cesium.Cartographic 和Cesium.Rectangle.
			// defaultResetView: Cesium.Cartographic.fromDegrees(115, 30, 2000000),
			enableCompass: true,
			enableZoomControls: false,
			enableDistanceLegend: true,
			enableCompassOuterRing: true,
		}
		new CesiumNavigation(this.viewer, options)
	}

	private getElevationContourMaterial() {
		// Creates a composite material with both elevation shading and contour lines
		return new Cesium.Material({
			fabric: {
				type: 'ElevationColorContour',
				materials: {
					contourMaterial: {
						type: 'ElevationContour',
					},
					elevationRampMaterial: {
						type: 'ElevationRamp',
					},
				},
				components: {
					diffuse:
						'contourMaterial.alpha == 0.0 ? elevationRampMaterial.diffuse : contourMaterial.diffuse',
					alpha: 'max(contourMaterial.alpha, elevationRampMaterial.alpha)',
				},
			},
			translucent: false,
		})
	}
	private getColorRamp(selectedShading) {
		var elevationRamp = [0.0, 0.045, 0.1, 0.15, 0.37, 0.54, 1.0]
		var slopeRamp = [0.0, 0.29, 0.5, Math.sqrt(2) / 2, 0.87, 0.91, 1.0]
		var aspectRamp = [0.0, 0.2, 0.4, 0.6, 0.8, 0.9, 1.0]
		var ramp = document.createElement('canvas')
		ramp.width = 100
		ramp.height = 1
		var ctx = ramp.getContext('2d')

		var values
		if (selectedShading === 'elevation') {
			values = elevationRamp
		} else if (selectedShading === 'slope') {
			values = slopeRamp
		} else if (selectedShading === 'aspect') {
			values = aspectRamp
		}
		if (!ctx) return
		var grd = ctx.createLinearGradient(0, 0, 100, 0)
		grd.addColorStop(values[0], '#000000') //black
		grd.addColorStop(values[1], '#2747E0') //blue
		grd.addColorStop(values[2], '#D33B7D') //pink
		grd.addColorStop(values[3], '#D33038') //red
		grd.addColorStop(values[4], '#FF9742') //orange
		grd.addColorStop(values[5], '#ffd700') //yellow
		grd.addColorStop(values[6], '#ffffff') //white

		ctx.fillStyle = grd
		ctx.fillRect(0, 0, 100, 1)

		return ramp
	}
	public updateMaterial(hasContour: boolean) {
		var selectedShading = this.viewModel.selectedShading
		var globe = CesiumMapUtil.instance().viewer!.scene.globe
		var material
		if (hasContour) {
			if (selectedShading === 'elevation') {
				material = this.getElevationContourMaterial()
				this.shadingUniforms = material.materials.elevationRampMaterial.uniforms
				this.shadingUniforms.minimumHeight = this.minHeight
				this.shadingUniforms.maximumHeight = this.maxHeight
				this.contourUniforms = material.materials.contourMaterial.uniforms
			} else {
				material = Cesium.Material.fromType('ElevationContour')
				this.contourUniforms = material.uniforms
			}
			this.contourUniforms.width = this.viewModel.contourWidth
			this.contourUniforms.spacing = this.viewModel.contourSpacing
			this.contourUniforms.color = this.contourColor
		} else if (selectedShading === 'elevation') {
			material = Cesium.Material.fromType('ElevationRamp')
			this.shadingUniforms = material.uniforms
			this.shadingUniforms.minimumHeight = this.minHeight
			this.shadingUniforms.maximumHeight = this.maxHeight
		}
		if (selectedShading !== 'none') {
			this.shadingUniforms.image = this.getColorRamp(selectedShading)
		}
		globe.material = material
	}

	public loadContour() {
		this.viewer!.scene.globe.enableLighting = true

		var viewModel = {
			enableContour: true,
			contourSpacing: 50.0,
			contourWidth: 2.0,
			selectedShading: 'none',
			changeColor: function () {
				CesiumMapUtil.instance().contourUniforms.color = Cesium.Color.fromRandom(
					{ alpha: 1.0 },
					CesiumMapUtil.instance().contourColor
				)
			},
		}
		this.updateMaterial(true)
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
		// const terrainProvider = new Cesium.CesiumTerrainProvider({
		// 	url,
		// })
		// const terrainProvider = Cesium.createWorldTerrain()
		// this.viewer!.terrainProvider = terrainProvider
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

	public async loadWind() {
		const windOptions = {
			colorScale: ['rgb(255,255, 255)'],
			frameRate: 16,
			maxAge: 60,
			globalAlpha: 0.9,
			velocityScale: 1 / 400,
			paths: 2000,
			lineWidth: 2,
		}

		return await fetch('/wind.json')
			.then((res) => res.json())
			.then((res) => {
				const windLayer = new CesiumWind(res, { windOptions })
				windLayer.addTo(this.viewer)
				return windLayer
			})
	}
}
