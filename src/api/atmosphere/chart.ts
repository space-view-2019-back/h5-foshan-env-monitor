import defHttp from '@/service/index'

enum Api {
	CurveChartURL = '/atmosphere/forecast',
	getAtmosphereSiteYaogan = '/atmosphere/atmosphereSiteYaogan',
}

// 站点预测
export const getCurveChartApi = (data: any) => {
	return defHttp.get({
		url: Api.CurveChartURL,
		data,
	})
}

// 大气参数遥感曲线
export const getAtmosphereSiteYaogan = (data: any) => {
	return defHttp.post({
		url: Api.getAtmosphereSiteYaogan,
		data,
	})
}
