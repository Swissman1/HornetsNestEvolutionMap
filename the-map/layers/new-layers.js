var wms_layers = [];

// *** IMPORTANT: Ensure your 'map' object is accessible here. ***
// This variable MUST point to your actual ol.Map instance.
// For example, if your map is created as:
// var map = new ol.Map({ ... });
// Make sure 'map' is globally available or passed in.

var filterMinYear = 1770;
var filterMaxYear =2026;


var estimatedOldColors = [  
    { yearRatio: 0.0, color: [15, 95, 5] },
  { yearRatio: 0.4, color: [150, 180, 90] },
  { yearRatio: 1, color: [20, 60, 110] },]

// NEW HELPER: Put this at the top level
function getFeatureYear(feature, propName) {
    const cacheKey = '_cached_year_' + propName;
    let cached = feature.get(cacheKey);
    if (cached !== undefined) return cached;

    const val = feature.get(propName);
    if (!val) {
        feature.set(cacheKey, null);
        return null;
    }
    const year = new Date(val).getFullYear();
    feature.set(cacheKey, year);
    return year;
}
// Helper function to interpolate between two colors (RGB interpolation)
// Colors should be in [R, G, B] format (0-255)
function interpolateColor(color1, color2, factor) {
    let result = color1.slice(); // Create a copy
    for (let i = 0; i < 3; i++) {
        result[i] = Math.round(result[i] + factor * (color2[i] - result[i]));
    }
    return 'rgb(' + result.join(',') + ')';
}
function getRoadColorForYear(year, minYear, maxYear) {
    // Normalize the year to a 0-1 range
    const normalizedYear = (year - minYear) / (maxYear - minYear);


    var colorStops =[
    { yearRatio: 0.0, color: [0, 208, 0] },     
  { yearRatio: 0.25, color: [15, 95, 5] },
  { yearRatio: 0.42, color: [20, 60, 110] },
    { yearRatio: 0.55, color: [154, 5, 50] },
    { yearRatio: 1, color: [240, 240, 40] }
];


    if (normalizedYear <= colorStops[0].yearRatio) {
        return 'rgb(' + colorStops[0].color.join(',') + ')';
    }
    if (normalizedYear >= colorStops[colorStops.length - 1].yearRatio) {
        return 'rgb(' + colorStops[colorStops.length - 1].color.join(',') + ')';
    }

    for (let i = 0; i < colorStops.length - 1; i++) {
        const stop1 = colorStops[i];
        const stop2 = colorStops[i + 1];

        if (normalizedYear >= stop1.yearRatio && normalizedYear < stop2.yearRatio) {
            const factor = (normalizedYear - stop1.yearRatio) / (stop2.yearRatio - stop1.yearRatio);
            return interpolateColor(stop1.color, stop2.color, factor);
        }
    }
    return '#333333'; // Fallback default color
}
function getRailColorForYear(year, minYear, maxYear) {
    // Normalize the year to a 0-1 range
    const normalizedYear = (year - minYear) / (maxYear - minYear);

    // Define your color stops (year percentage and corresponding RGB color)
    // You can add more color stops for more complex gradients
    const colorStops =[
{ yearRatio: 0.0, color: [80, 100, 0] },
    { yearRatio: 0.30, color: [120, 195, 0] }, // <-- Bright Lime Green Pop for focus area
    { yearRatio: 0.44, color: [80, 120, 60] },
    { yearRatio: 0.87, color: [50, 150, 150] },
    { yearRatio: 1, color: [0, 210, 255] } // <-- Bright Blue End
];

    if (normalizedYear <= colorStops[0].yearRatio) {
        return 'rgb(' + colorStops[0].color.join(',') + ')';
    }
    if (normalizedYear >= colorStops[colorStops.length - 1].yearRatio) {
        return 'rgb(' + colorStops[colorStops.length - 1].color.join(',') + ')';
    }

    for (let i = 0; i < colorStops.length - 1; i++) {
        const stop1 = colorStops[i];
        const stop2 = colorStops[i + 1];

        if (normalizedYear >= stop1.yearRatio && normalizedYear < stop2.yearRatio) {
            const factor = (normalizedYear - stop1.yearRatio) / (stop2.yearRatio - stop1.yearRatio);
            return interpolateColor(stop1.color, stop2.color, factor);
        }
    }
    return '#333333'; // Fallback default color
}
// This helper function creates a style function for each layer.
// It wraps your original layer-specific style (e.g., style_Pre1800Roads)
// and applies visibility rules based on the feature's "Road Type" attribute and the current zoom level.
function createDynamicAnnexStyle(layerBaseStyle) {
    return function(feature, resolution) {
        // Ensure 'map' is defined before trying to access its view
        if (!map) {
            console.warn("Map object is not defined. Cannot apply zoom-based styling.");
            // If map is not available, return the base style without zoom/type checks
            return typeof layerBaseStyle === 'function' ? layerBaseStyle(feature, resolution) : layerBaseStyle;
        }
        const roadAdd = feature.get('effdate');


        let featureYear = null;
        if(roadAdd){
            featureYear = getFeatureYear(feature, 'effdate');
            isVisible =   featureYear >= filterMinYear && featureYear <= filterMaxYear;
           

        }
        if (isVisible) {
             // Get the base style
            let style = typeof layerBaseStyle === 'function' ? layerBaseStyle(feature, resolution) : layerBaseStyle;

            // Ensure style is an array of styles, or convert it to one
            let stylesArray = Array.isArray(style) ? style : [style];
            return stylesArray;
        } else {
            return null; // Hide the feature if it's not visible at the current zoom/road type
        }
    };
}
// This helper function creates a style function for each layer.
// It wraps your original layer-specific style (e.g., style_Pre1800Roads)
// and applies visibility rules based on the feature's "Road Type" attribute and the current zoom level.
function createDynamicRailStyle(layerBaseStyle) {
    const styleCache = new Map();
    return function(feature, resolution) {
        // Ensure 'map' is defined before trying to access its view
        if (!map) {
            console.warn("Map object is not defined. Cannot apply zoom-based styling.");
            // If map is not available, return the base style without zoom/type checks
            return typeof layerBaseStyle === 'function' ? layerBaseStyle(feature, resolution) : layerBaseStyle;
        }

        const type = feature.get('type');
        const currentZoom = map.getView().getZoom();

        let isVisible = (type === 'Main') ? (currentZoom >= 6) : (currentZoom >= 11.5);
        if (!isVisible) return null;

        let featureYear = getFeatureYear(feature, 'First Seen');
            if (featureYear !== null) {
                if (featureYear < filterMinYear || featureYear > filterMaxYear) return null;
            isVisible =   featureYear >= filterMinYear && featureYear <= filterMaxYear;
            const railRemove = getFeatureYear(feature, 'Last Seen');
            if (railRemove !== null && typeof showAllMissingRoads !== 'undefined' && !showAllMissingRoads) {
                if (railRemove < filterMinYear || railRemove < filterMaxYear) return null;
            }
        }
    
 
        const width = (type === 'Main') ? 4.5 : 2.2;
        const color = (featureYear !== null) ? getRailColorForYear(featureYear, 1770, 2025) : '#ca82baff';
        const cacheId = `${color}_${width}`;
        if (!styleCache.has(cacheId)) {
        styleCache.set(cacheId, [
            new ol.style.Style({
                stroke: new ol.style.Stroke({ color: color, width: width })
            })
        ]);
    }
    return styleCache.get(cacheId);
    };
}
function createDynamicCountyStyle(layerBaseStyle) {
    return function(feature, resolution) {
        // Ensure 'map' is defined before trying to access its view
        if (!map) {
            console.warn("Map object is not defined. Cannot apply zoom-based styling.");
            // If map is not available, return the base style without zoom/type checks
            return typeof layerBaseStyle === 'function' ? layerBaseStyle(feature, resolution) : layerBaseStyle;
        }
              let isVisible = true;
        const Add = feature.get('dateAdded');
        const Remove = feature.get('dateRem');
        let featureYear = null;
        if(isVisible && Add){
            featureYear = getFeatureYear(feature, 'dateAdded');
            isVisible =   featureYear >= filterMinYear && featureYear <= filterMaxYear;
            if(isVisible && Remove){
                const removeYear = getFeatureYear(feature, 'dateRem');
                isVisible =  removeYear >= filterMinYear && removeYear >= filterMaxYear;

            }

        }
        if (isVisible) {
             // Get the base style
            let style = typeof layerBaseStyle === 'function' ? layerBaseStyle(feature, resolution) : layerBaseStyle;

            // Ensure style is an array of styles, or convert it to one
            let stylesArray = Array.isArray(style) ? style : [style];
            return stylesArray;
        } else {
            return null; // Hide the feature if it's not visible at the current zoom/road type
        }
    };
}
// This helper function creates a style function for each layer.
// It wraps your original layer-specific style (e.g., style_Pre1800Roads)
// and applies visibility rules based on the feature's "Road Type" attribute and the current zoom level.
function createDynamicRoadStyle(layerBaseStyle) {
    // 1. Initialize caches outside the returned rendering loop
    const styleCache = new Map();
    
    const zoomThresholds = {
        'Highway': 7, 
        'Freeway': 8, 
        'Major Road': 9.5, 
        'Trunk Road': 9.0,
        'Collecting Residential Road': 10.0,
        'Minor Road': 11.7, 
        'RAMP': 12.65, 
        'Neighborhood Road': 12.6
    };

    const widthMap = {
        'Main': 7.7, 'Highway': 8, 'Freeway': 7, 'Major Road': 5.3, 'Minor Road': 3.0,
        'RAMP': 3.2, 'Collecting Residential Road': 4.4, 'Trunk Road': 5.0, 'Neighborhood Road': 2.7
    };
    return function(feature, resolution) {
        // Ensure 'map' is defined before trying to access its view
        if (!map) {
            console.warn("Map object is not defined. Cannot apply zoom-based styling.");
            // If map is not available, return the base style without zoom/type checks
            return typeof layerBaseStyle === 'function' ? layerBaseStyle(feature, resolution) : layerBaseStyle;
        }

        const roadType = feature.get('Road Type'); // Get the "Road Type" attribute from the feature
        const currentZoom = map.getView().getZoom();;
        const zoomThreshold = zoomThresholds[roadType] || 12.5;
        if (currentZoom < zoomThreshold) return null;

        const featureYear = getFeatureYear(feature, 'First Seen');
        if (featureYear !== null) {
            if (featureYear < filterMinYear || featureYear > filterMaxYear) return null;

            const roadRemove = getFeatureYear(feature, 'Last Seen');
            if (roadRemove !== null && typeof showAllMissingRoads !== 'undefined' && !showAllMissingRoads) {
                if (roadRemove < filterMinYear || roadRemove < filterMaxYear) return null;
            }
        }

        const typeClass = feature.get('Road Type');
        const width = widthMap[typeClass] || 2.9;
        const color = (featureYear !== null) ? getRoadColorForYear(featureYear, 1770, 2025) : '#333333';

        const cacheId = `${color}_${width}`;

        if (!styleCache.has(cacheId)) {
            styleCache.set(cacheId, [
                new ol.style.Style({
                    stroke: new ol.style.Stroke({ color: color, width: width, alpha: 0.2 })
                }),
                new ol.style.Style({stroke:  new ol.style.Stroke({ color: '#4a4a4a', width: 0.3+ width*0.03, alpha: 1 })}),
            ]);
        }
        return styleCache.get(cacheId);
    };
}
// This helper function creates a style function for each layer.
// It wraps your original layer-specific style (e.g., style_Pre1800Roads)
// and applies visibility rules based on the feature's "Road Type" attribute and the current zoom level.
function createDynamicEstimateRoadStyle(layerBaseStyle) {
    // 1. Initialize caches outside the returned rendering loop
    const styleCache = new Map();
    

    return function(feature, resolution) {
        // Ensure 'map' is defined before trying to access its view
        if (!map) {
            console.warn("Map object is not defined. Cannot apply zoom-based styling.");
            // If map is not available, return the base style without zoom/type checks
            return typeof layerBaseStyle === 'function' ? layerBaseStyle(feature, resolution) : layerBaseStyle;
        }

        const currentZoom = map.getView().getZoom();
        
        // const zoomThreshold = zoomThresholds[roadType] || 12.5;
        // if (currentZoom < zoomThreshold) return null;

        const featureYear = getFeatureYear(feature, 'First Seen');
        if (featureYear !== null) {
            if (featureYear < filterMinYear || featureYear > filterMaxYear) return null;

            const roadRemove = getFeatureYear(feature, 'Last Seen');
            if (roadRemove !== null && typeof showAllMissingRoads !== 'undefined' && !showAllMissingRoads) {
                if (roadRemove < filterMinYear || roadRemove < filterMaxYear) return null;
            }
        }

        const width =  9.9;
        const color = (featureYear !== null) ? getRoadColorForYear(featureYear, 1770, 2025) : '#486566';

        const cacheId = `${color}_${width}`;

        if (!styleCache.has(cacheId)) {
            styleCache.set(cacheId, [
                new ol.style.Style({
                    stroke: new ol.style.Stroke({ color: color, width: width })
                })
            ]);
        }
        return styleCache.get(cacheId);
    };
}
var lyr_OpenStreetmap_0 = new ol.layer.Tile({
    'title': 'Open Street map',
    'opacity': 1.000000,
    source: new ol.source.XYZ({
        attributions: ' &nbsp &middot; <a class="attribute" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors, CC-BY-SA</a>',
        url: 'http://tile.openstreetmap.org/{z}/{x}/{y}.png'
    })
});
var lyr_stadia = new ol.layer.Tile({
    'title': 'Base Map',
    'opacity': 1.000000,
    source: new ol.source.XYZ({
        attributions: ' &nbsp &middot; <a class="attribute" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors, CC-BY-SA</a>',
        url: 'https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}@2x.png?api_key=ce03ba7c-01c6-4dc4-ad8f-05920d5c9bea'
    })
});

// Refactored: Reusable function for vector layer creation
function createVectorLayer(params) {
    const format = new ol.format.GeoJSON();
    const features = format.readFeatures(params.jsonData, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857'
    });
    const source = new ol.source.Vector({
        attributions: ' ',
        features: features,
        useSpatialIndex: true
    });
    return new ol.layer.Vector({
        declutter: false,
        source: source,
        style: params.style,
        popuplayertitle: params.popuplayertitle,
        interactive: true,
        title: params.title
    });
}

var lyr_Roads = createVectorLayer({
    jsonData: json_FullRoads,
    style: createDynamicRoadStyle(style_FullRoads),
    popuplayertitle: 'Road',
    title: 'Existing roads'
 });
var lyr_MissingRoads = createVectorLayer({
    jsonData: json_MissingRoads,
    style: createDynamicRoadStyle(style_MissingRoads),
    popuplayertitle: 'Removed road',
    title: 'Missing roads'
 });
 var lyr_Counties = createVectorLayer({
    jsonData: json_CountyLines,
    style: createDynamicCountyStyle(style_Counties),
    popuplayertitle: 'County Line',
    title: 'County Line'
 });
 var lyr_MissingRail = createVectorLayer({
    jsonData: json_MissingRail,
    style: createDynamicRailStyle(style_MissingRail),
    popuplayertitle: 'Removed Rail',
    title: 'Missing Rail'
 });
 var lyr_Rail = createVectorLayer({
    jsonData: json_Railroads,
    style: createDynamicRailStyle(style_Railroads),
    popuplayertitle: 'Rail',
    title: 'Railroads'
 });
var lyr_Annex = createVectorLayer({
    jsonData: json_Annexation_History,
    style: createDynamicAnnexStyle( style_Annexation_History),
    popuplayertitle: 'Annexation History',
    title: 'Annexation History'
})
var lyr_Estimated = createVectorLayer({
    jsonData: json_EstimatedOld,
    style: createDynamicEstimateRoadStyle(style_FullRoads),
    popuplayertitle: 'Estimated Road Paths',
    title: 'Estimated Road Paths'
})
var group_Roads = new ol.layer.Group({
    layers: [
        lyr_Roads, lyr_MissingRoads, lyr_Estimated

    ],
    fold: 'open',
    title: 'Roads'
});
var group_Rail = new ol.layer.Group({
    layers: [
        lyr_Rail, lyr_MissingRail
    ],
    fold: 'open',
    title: 'Rail'
}) 
lyr_Estimated.setOpacity(0.4)
lyr_Annex.setOpacity(0.6)
lyr_OpenStreetmap_0.setVisible(true);
lyr_stadia.setVisible(true);


var layersList = [lyr_stadia,lyr_Counties,lyr_Annex,group_Rail,group_Roads];
// Ensure "Road Type" field alias is set for all road layers if it's new
//lyr_Sevensisters.set('fieldAliases', {'Name': 'Name', 'Year': 'Year', });
//lyr_Pointsofinterest.set('fieldAliases', {'Title': 'Title', 'Desc.': 'Desc.', 'Added by': 'Added by', 'Date': 'Date', 'Source': 'Source', 'id': 'id', });
lyr_MissingRoads.set('fieldAliases', {'First Seen': 'First Seen', 'Name': 'Name', 'Last Seen': 'Last Seen', 'Road Type': 'Road Type', });
lyr_Estimated.set('fieldAliases', {'First Seen': 'First Seen', 'Name': 'Name', 'Last Seen': 'Last Seen', 'Road Type': 'Road Type', });
lyr_Roads.set('fieldAliases', {'First Seen': 'First Seen', 'Name': 'Name', 'Road Type': 'Road Type', });
lyr_Rail.set('fieldAliases', {'operator':'Operator','First Seen': 'First Seen', 'type':'Type', 'operator': 'Operator' });
lyr_MissingRail.set('fieldAliases', {'First Seen': 'First Seen', 'Last Seen': 'Last Seen', 'type': 'Type'  });
lyr_Annex.set('fieldAliases', {'effdate': 'Annexation Date', 'munic_name': 'Name', });
//lyr_Pointsofinterest.set('fieldImages', {'Title': 'TextEdit', 'Desc.': 'TextEdit', 'Added by': 'TextEdit', 'Date': 'DateTime', 'Source': 'TextEdit', 'id': 'TextEdit', });
lyr_MissingRoads.set('fieldImages', {'First Seen': 'DateTime', 'Last Seen': 'DateTime', 'Name': 'TextEdit', 'Road Type': '', });
lyr_Estimated.set('fieldImages', {'First Seen': 'DateTime', 'Last Seen': 'DateTime', 'Name': 'TextEdit', 'Road Type': '', });
lyr_Roads.set('fieldImages', {'First Seen': 'DateTime', 'Name': 'TextEdit', 'Road Type': 'TextEdit', });
lyr_MissingRail.set('fieldImages', {'First Seen': 'DateTime',  'Last Seen': 'DateTime', 'type': 'TextEdit', });
lyr_Rail.set('fieldImages', {'First Seen': 'DateTime',  'operator': 'TextEdit','type': 'TextEdit', });
lyr_Annex.set('fieldImages',{'munic_name':'TextEdit','effdate': 'DateTime'})
//lyr_Sevensisters.set('fieldLabels', {'Name': 'inline label - visible with data', 'Year': 'inline label - visible with data', });
//lyr_Pointsofinterest.set('fieldLabels', {'Title': 'inline label - visible with data', 'Desc.': 'inline label - visible with data', 'Added by': 'inline label - visible with data', 'Date': 'inline label - visible with data', 'Source': 'inline label - visible with data', 'id': 'inline label - visible with data', });
lyr_Estimated.set('fieldLabels', {'First Seen': 'inline label - visible with data',  'Last Seen': 'inline label - visible with data', 
    'Name': 'inline label - visible with data' });

lyr_MissingRoads.set('fieldLabels', {'First Seen': 'inline label - visible with data',  'Last Seen': 'inline label - visible with data', 'Name': 'inline label - visible with data','Road Type': 'inline label - visible with data', });
lyr_Roads.set('fieldLabels', {'First Seen': 'inline label - visible with data', 'Name': 'inline label - visible with data', 'Road Type': 'inline label - visible with data', });
lyr_MissingRail.set('fieldLabels', {'First Seen': 'inline label - visible with data', 'Last Seen': 'inline label - visible with data', 'type': 'inline label - visible with data' });
lyr_MissingRail.set('fieldLabels', {'effdate': 'inline label - visible with data', 'munic_name': 'inline label - visible with data' });
lyr_Rail.set('fieldLabels', {'First Seen': 'inline label - visible with data', 'type': 'inline label - visible with data','operator': 'inline label - visible with data' });
lyr_Annex.set('fieldLabels', {'munic_name': 'inline label - visible with data', 'effdate': 'inline label - visible with data'});
lyr_Roads.on('precompose', function(evt) {
    evt.context.globalCompositeOperation = 'normal';
});
lyr_Rail.on('precompose', function(evt) {
    evt.context.globalCompositeOperation = 'normal';
});
function getEstimatedOldColorForYear(year, minYear, maxYear) {
    const alpha = 0.1005
    const normalizedYear = (year - minYear) / (maxYear - minYear);
    const colorStops = estimatedOldColors.slice().sort((a, b) => a.yearRatio - b.yearRatio);

    if (normalizedYear <= colorStops[0].yearRatio) {
        const rgb = colorStops[0].color;
        return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
    }

    if (normalizedYear >= colorStops[colorStops.length - 1].yearRatio) {
        const rgb = colorStops[colorStops.length - 1].color;
        return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
    }

    for (let i = 0; i < colorStops.length - 1; i++) {
        const stop1 = colorStops[i];
        const stop2 = colorStops[i + 1];

        if (normalizedYear >= stop1.yearRatio && normalizedYear < stop2.yearRatio) {
            const factor = (normalizedYear - stop1.yearRatio) / (stop2.yearRatio - stop1.yearRatio);
            const rgb = interpolateColor(stop1.color, stop2.color, factor).match(/\d+/g).map(Number);
            return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
        }
    }

    return `rgba(51, 51, 51, ${alpha})`;
}

function getEstimatedOldRoadStyleForYear(year, minYear, maxYear, baseWidth = 5, alpha = 0.35) {
    const color = getEstimatedOldColorForYear(year, minYear, maxYear, alpha);

    return new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: color,
            width: baseWidth,
            lineCap: 'round',
            lineJoin: 'round'
        })
    });
}
