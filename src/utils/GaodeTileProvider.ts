import gcoord from 'gcoord'
import * as Cesium from 'cesium'

class GaoDeMercatorProjection extends Cesium.WebMercatorProjection {
	project(cartographic, result) {
		const correct = gcoord.transform(
			[Cesium.Math.toDegrees(cartographic.longitude), Cesium.Math.toDegrees(cartographic.latitude)],
			gcoord.WGS84,
			gcoord.GCJ02
		)
		cartographic.longitude = Cesium.Math.toRadians(correct[0])
		cartographic.latitude = Cesium.Math.toRadians(correct[1])
		return super.project(cartographic, result)
	}
	unproject(cartesian, result) {
		result = super.unproject(cartesian, result)
		const correct = gcoord.transform(
			[Cesium.Math.toDegrees(result.longitude), Cesium.Math.toDegrees(result.latitude)],
			gcoord.GCJ02,
			gcoord.WGS84
		)
		result.longitude = Cesium.Math.toRadians(correct[0])
		result.latitude = Cesium.Math.toRadians(correct[1])
		return result
	}
}
class GaoDeMercatorTilingScheme extends Cesium.WebMercatorTilingScheme {
	constructor(options) {
		super(options)
		this._projection = new GaoDeMercatorProjection(this.ellipsoid)
	}
}

export class GaoDeImageryProvider extends Cesium.UrlTemplateImageryProvider {
	constructor(options = {}) {
		var templateUrl =
			'http://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&{p}&lang=zh_cn&size=1&scl=1&style=8'
		// var templateUrl = "//webst{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&{p}"
		var myUrl = templateUrl //.replace(/\{p\}/g, param)
		console.log(myUrl)

		super(
			Object.assign(
				{},
				{
					url: myUrl,
					subdomains: '1234',
					minimumLevel: 1,
					maximumLevel: 18,
					tilingScheme: new GaoDeMercatorTilingScheme(options),
				},
				options
			)
		)
	}
}
