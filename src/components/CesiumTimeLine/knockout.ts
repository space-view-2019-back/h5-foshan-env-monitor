import knockout from './knockout-3.5.1.ts';
import knockout_es5 from './knockout-es5.ts';
import SvgPathBindingHandler from './SvgPathBindingHandler.ts';

// install the Knockout-ES5 plugin
knockout_es5.attachToKo(knockout);

// Register all Cesium binding handlers
SvgPathBindingHandler.register(knockout);

export default knockout;
