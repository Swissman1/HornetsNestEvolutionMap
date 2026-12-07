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

lyr_OSMStandard.setVisible(true);lyr_LakewoodDam_modified.setVisible(true);
var layersList = [lyr_OSMStandard,lyr_LakewoodDam_modified];
