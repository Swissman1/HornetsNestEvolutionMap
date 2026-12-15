var wms_layers = [];


        var lyr_OSMStandard = new ol.layer.Tile({
            'title': 'Open Street Map',
            'opacity': 1.000000,
            
            
            source: new ol.source.XYZ({
            attributions: '  <a class="attribute" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors, CC-BY-SA</a>',
                url: 'http://tile.openstreetmap.org/{z}/{x}/{y}.png'
            })
        });
var lyr_LakewoodDam_modified = new ol.layer.Image({
        opacity: 0.75,
        
    title: 'Lakewood Map<br />' ,
        
        
        source: new ol.source.ImageStatic({
            url: "./LakewoodDam_modified.png",
            attributions: ' ',
            projection: 'EPSG:3857',
            
            alwaysInRange: true,
            imageExtent: [-9004871.869439, 4195905.435586, -9001487.969555, 4199370.323507]
        })
    });

var lyr_HoskinsLine = new ol.layer.Vector({
    title: 'Hoskins-Chandwick Line',
    opacity: 1,
    source: new ol.source.Vector({
        features: new ol.format.GeoJSON({
            dataProjection: 'EPSG:4326',
            featureProjection: 'EPSG:3857'
        }).readFeatures(json_hoskins_line)
    }),
    style: function(feature, resolution) {
        var labelText = feature.get('Name') || '';
        var labelFont = '10px sans-serif';
        var labelFill = new ol.style.Fill({color: '#000000'});
        var placement = 'point';
        var bufferColor = '#ffffff';
        var bufferWidth = 1;

        return [
            new ol.style.Style({
                stroke: new ol.style.Stroke({
                    color: 'rgba(153,153,45,1.0)',
                    lineCap: 'square',
                    lineJoin: 'bevel',
                    width: 9.12
                }),
                text: createTextStyle(feature, resolution, labelText, labelFont,
                                      labelFill, placement, bufferColor,
                                      bufferWidth)
            }),
            new ol.style.Style({
                stroke: new ol.style.Stroke({
                    color: 'rgba(153,153,45,1.0)',
                    lineCap: 'butt',
                    lineJoin: 'miter',
                    width: 7.03
                })
            }),
            new ol.style.Style({
                stroke: new ol.style.Stroke({
                    color: 'rgba(30,22,230,1.0)',
                    lineCap: 'square',
                    lineJoin: 'bevel',
                    width: 3.3587782
                })
            })
        ];
    }
});

lyr_OSMStandard.setVisible(true);lyr_LakewoodDam_modified.setVisible(true);lyr_HoskinsLine.setVisible(true);
var layersList = [lyr_OSMStandard,lyr_LakewoodDam_modified,lyr_HoskinsLine];
