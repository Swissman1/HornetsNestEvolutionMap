function initQgisMap(userConfig = {}) {
    const config = Object.assign({
        target: 'map',
        layers: typeof layersList !== 'undefined' ? layersList : [],
        center: null,                // [lat, lon] in degrees
        initialZoom: 12,
        minZoom: 1,
        maxZoom: 28,
        maxExtentMultiplier: null,   // e.g., 2 = 2x the initial viewport width/height
        maxExtent: undefined,        // optional manual override if not using multiplier
        initialExtent: null,         // optional fallback if center isn't provided
        doHighlight: false,
        doHover: false,
        layerSwitcherOptions: {},
        onMapReady: null
    }, userConfig);

    // Convert { sw: [lat, lon], ne: [lat, lon] } or { nw: [lat, lon], se: [lat, lon] } to EPSG:3857
    const normalizeExtent = (bounds) => {
        if (!bounds) return undefined;

        if (Array.isArray(bounds) && bounds.length === 4) {
            const isDegrees = Math.abs(bounds[0]) <= 180 && Math.abs(bounds[1]) <= 90;
            return isDegrees ? ol.proj.transformExtent(bounds, 'EPSG:4326', 'EPSG:3857') : bounds;
        }

        let minLat, maxLat, minLon, maxLon;
        if (bounds.sw && bounds.ne) {
            [minLat, minLon] = bounds.sw;
            [maxLat, maxLon] = bounds.ne;
        } else if (bounds.nw && bounds.se) {
            [maxLat, minLon] = bounds.nw;
            [minLat, maxLon] = bounds.se;
        } else {
            return undefined;
        }

        return ol.proj.transformExtent([minLon, minLat, maxLon, maxLat], 'EPSG:4326', 'EPSG:3857');
    };

    const resolvedCenter = Array.isArray(config.center)
        ? ol.proj.fromLonLat([config.center[1], config.center[0]])
        : undefined;

    let resolvedMaxExtent = normalizeExtent(config.maxExtent);
    const resolvedInitialExtent = normalizeExtent(config.initialExtent);

    var map = new ol.Map({
        target: config.target,
        renderer: 'canvas',
        layers: config.layers,
        view: new ol.View({
            center: resolvedCenter,
            zoom: resolvedCenter ? config.initialZoom : undefined,
            extent: resolvedMaxExtent,
            minZoom: config.minZoom,
            maxZoom: config.maxZoom
        })
    });
    map.addControl(new ol.control.FullScreen({
    tipLabel: 'Toggle full-screen'
    }));
    if (!resolvedCenter && resolvedInitialExtent) {
        map.getView().fit(resolvedInitialExtent, map.getSize());
    }

// Lock pan boundaries to a multiple of the initial viewport once DOM size is known
 const multiplier = typeof config.maxExtentMultiplier === 'number'
        ? config.maxExtentMultiplier
        : (typeof config.maxExtent === 'number' ? config.maxExtent : null);

    if (multiplier && multiplier > 0) {
        const applyMaxExtent = () => {
            const size = map.getSize();
            if (!size || size[0] === 0 || size[1] === 0) return;

            const view = map.getView();
            const baseExtent = view.calculateExtent(size); // initial viewport [minX, minY, maxX, maxY]
            const cx = (baseExtent[0] + baseExtent[2]) / 2;
            const cy = (baseExtent[1] + baseExtent[3]) / 2;

            // Total allowed outer boundary = multiplier * initial viewport
            const maxHalfW = ((baseExtent[2] - baseExtent[0]) / 2) * multiplier;
            const maxHalfH = ((baseExtent[3] - baseExtent[1]) / 2) * multiplier;

            // Clamp center on every pan/zoom so viewport edges never cross the outer boundary
            let clamping = false;
            const clampCenter = () => {
                if (clamping) return;
                const center = view.getCenter();
                const res = view.getResolution();
                const curSize = map.getSize();
                if (!center || !res || !curSize) return;

                const curHalfW = (curSize[0] * res) / 2;
                const curHalfH = (curSize[1] * res) / 2;

                const allowedPadX = Math.max(0, maxHalfW - curHalfW);
                const allowedPadY = Math.max(0, maxHalfH - curHalfH);

                const clampedX = Math.min(cx + allowedPadX, Math.max(cx - allowedPadX, center[0]));
                const clampedY = Math.min(cy + allowedPadY, Math.max(cy - allowedPadY, center[1]));

                if (clampedX !== center[0] || clampedY !== center[1]) {
                    clamping = true;
                    view.setCenter([clampedX, clampedY]);
                    clamping = false;
                }
            };

            view.on('change:center', clampCenter);
            view.on('change:resolution', clampCenter);
            clampCenter();
        };

        map.updateSize();
        if (map.getSize() && map.getSize()[0] > 0) {
            applyMaxExtent();
        } else {
            map.once('postrender', applyMaxExtent);
        }
    }

    // Small screen definition
    var hasTouchScreen = map.getViewport().classList.contains('ol-touch');
    var isSmallScreen = window.innerWidth < 650;

    // Controls containers
    var topLeftContainer = new ol.control.Control({
        element: (() => {
            var el = document.createElement('div');
            el.id = 'top-left-container';
            return el;
        })(),
    });
    map.addControl(topLeftContainer);

    var bottomLeftContainer = new ol.control.Control({
        element: (() => {
            var el = document.createElement('div');
            el.id = 'bottom-left-container';
            return el;
        })(),
    });
    map.addControl(bottomLeftContainer);

    var topRightContainer = new ol.control.Control({
        element: (() => {
            var el = document.createElement('div');
            el.id = 'top-right-container';
            return el;
        })(),
    });
    map.addControl(topRightContainer);

    var bottomRightContainer = new ol.control.Control({
        element: (() => {
            var el = document.createElement('div');
            el.id = 'bottom-right-container';
            return el;
        })(),
    });
    map.addControl(bottomRightContainer);

    // Popup
    var container = document.getElementById('popup');
    var content = document.getElementById('popup-content');
    var closer = document.getElementById('popup-closer');
    var sketch;

    if (closer) {
        closer.onclick = function() {
            container.style.display = 'none';
            closer.blur();
            return false;
        };
    }

    var overlayPopup = new ol.Overlay({
        element: container,
        autoPan: true
    });
    map.addOverlay(overlayPopup);

    var NO_POPUP = 0;
    var ALL_FIELDS = 1;

    function getPopupFields(layerList, layer) {
        var idx = layersList.indexOf(layer) - (layersList.length - popupLayers.length);
        return popupLayers[idx];
    }

    // Highlight collection
    var collection = new ol.Collection();
    var featureOverlay = new ol.layer.Vector({
        map: map,
        source: new ol.source.Vector({
            features: collection,
            useSpatialIndex: false
        }),
        style: [new ol.style.Style({
            stroke: new ol.style.Stroke({
                color: '#f00',
                width: 1
            }),
            fill: new ol.style.Fill({
                color: 'rgba(255,0,0,0.1)'
            }),
        })],
        updateWhileAnimating: true,
        updateWhileInteracting: true
    });

    var doHighlight = config.doHighlight;
    var doHover = config.doHover;

    function createPopupField(currentFeature, currentFeatureKeys, layer) {
        var popupText = '';
        const fieldsToDisplay = layer.get('fieldImages');
        for (const fieldKey in fieldsToDisplay) {
            var popupField = '';

            if (layer.get('fieldLabels')[fieldKey] == "hidden field") {
                continue;
            } else if (layer.get('fieldLabels')[fieldKey] == "inline label - visible with data") {
                if (currentFeature.get(fieldKey) == null) {
                    continue;
                }
            }
            if (layer.get('fieldLabels')[fieldKey] == "inline label - always visible" ||
                layer.get('fieldLabels')[fieldKey] == "inline label - visible with data") {
                popupField += '<th>' + layer.get('fieldAliases')[fieldKey] + '</th><td>';
            } else {
                popupField += '<td colspan="2">';
            }
            if (layer.get('fieldLabels')[fieldKey] == "header label - visible with data") {
                if (currentFeature.get(fieldKey) == null) {
                    continue;
                }
            }
            if (layer.get('fieldLabels')[fieldKey] == "header label - always visible" ||
                layer.get('fieldLabels')[fieldKey] == "header label - visible with data") {
                popupField += '<strong>' + layer.get('fieldAliases')[fieldKey] + '</strong><br />';
            }
            if (layer.get('fieldImages')[fieldKey] != "ExternalResource") {
                popupField += (currentFeature.get(fieldKey) != null ? autolinker.link(currentFeature.get(fieldKey).toLocaleString()) + '</td>' : '');
            } else {
                var fieldValue = currentFeature.get(fieldKey);
                if (/\.(gif|jpg|jpeg|tif|tiff|png|avif|webp|svg)$/i.test(fieldValue)) {
                    popupField += (fieldValue != null ? '<img src="images/' + fieldValue.replace(/[\\\/:]/g, '_').trim() + '" /></td>' : '');
                } else if (/\.(mp4|webm|ogg|avi|mov|flv)$/i.test(fieldValue)) {
                    popupField += (fieldValue != null ? '<video controls><source src="images/' + fieldValue.replace(/[\\\/:]/g, '_').trim() + '" type="video/mp4">Your browser does not support the video tag.</video></td>' : '');
                } else {
                    popupField += (fieldValue != null ? autolinker.link(fieldValue.toLocaleString()) + '</td>' : '');
                }
            }
            if (popupField != '') {
                popupText += '<tr>' + popupField + '</tr>';
            }
        }
        return popupText;
    }

    var highlight;
    var autolinker = new Autolinker({ truncate: { length: 30, location: 'smart' } });

    function onPointerMove(evt) {
        if (!doHover && !doHighlight) {
            return;
        }
        var pixel = map.getEventPixel(evt.originalEvent);
        var coord = evt.coordinate;
        var currentFeature;
        var currentLayer;
        var currentFeatureKeys;
        var clusteredFeatures;
        var clusterLength;
        var popupText = '<ul>';

        map.forEachFeatureAtPixel(pixel, function(feature, layer) {
            if (layer && feature instanceof ol.Feature && (layer.get("interactive") || layer.get("interactive") == undefined)) {
                var doPopup = false;
                for (var k in layer.get('fieldImages')) {
                    if (layer.get('fieldImages')[k] != "Hidden") {
                        doPopup = true;
                    }
                }
                currentFeature = feature;
                currentLayer = layer;
                clusteredFeatures = feature.get("features");
                if (clusteredFeatures) {
                    clusterLength = clusteredFeatures.length;
                }
                if (typeof clusteredFeatures !== "undefined") {
                    if (doPopup) {
                        for (var n = 0; n < clusteredFeatures.length; n++) {
                            currentFeature = clusteredFeatures[n];
                            currentFeatureKeys = currentFeature.getKeys();
                            popupText += '<li><table>';
                            popupText += '<b>' + layer.get('popuplayertitle') + '</b>';
                            const field = createPopupField(currentFeature, currentFeatureKeys, layer);
                            popupText += field != '' ? field : 'No data available';
                            popupText += '</table></li>';
                        }
                    }
                } else {
                    currentFeatureKeys = currentFeature.getKeys();
                    if (doPopup) {
                        popupText += '<li><table>';
                        popupText += '<b>' + layer.get('popuplayertitle') + '</b>';
                        const field = createPopupField(currentFeature, currentFeatureKeys, layer);
                        popupText += field != '' ? field : 'No data available';
                        popupText += '</table></li>';
                    }
                }
            }
        });

        if (popupText == '<ul>') {
            popupText = '';
        } else {
            popupText += '</ul>';
        }

        if (doHighlight) {
            if (currentFeature !== highlight) {
                if (highlight) {
                    featureOverlay.getSource().removeFeature(highlight);
                }
                if (currentFeature) {
                    var featureStyle;
                    if (typeof clusteredFeatures == "undefined") {
                        var style = currentLayer.getStyle();
                        var styleFunction = typeof style === 'function' ? style : function() { return style; };
                        featureStyle = styleFunction(currentFeature)[0];
                    } else {
                        featureStyle = currentLayer.getStyle().toString();
                    }

                    var highlightStyle;
                    if (currentFeature.getGeometry().getType() == 'Point' || currentFeature.getGeometry().getType() == 'MultiPoint') {
                        var radius;
                        if (typeof clusteredFeatures == "undefined") {
                            radius = featureStyle.getImage().getRadius();
                        } else {
                            radius = parseFloat(featureStyle.split('radius')[1].split(' ')[1]) + clusterLength;
                        }

                        highlightStyle = new ol.style.Style({
                            image: new ol.style.Circle({
                                fill: new ol.style.Fill({
                                    color: "#ffff00"
                                }),
                                radius: radius
                            })
                        });
                    } else if (currentFeature.getGeometry().getType() == 'LineString' || currentFeature.getGeometry().getType() == 'MultiLineString') {
                        var featureWidth = featureStyle.getStroke().getWidth();

                        highlightStyle = new ol.style.Style({
                            stroke: new ol.style.Stroke({
                                color: '#ffff00',
                                lineDash: null,
                                width: featureWidth
                            })
                        });
                    } else {
                        highlightStyle = new ol.style.Style({
                            fill: new ol.style.Fill({
                                color: '#ffff00'
                            })
                        });
                    }
                    featureOverlay.getSource().addFeature(currentFeature);
                    featureOverlay.setStyle(highlightStyle);
                }
                highlight = currentFeature;
            }
        }

        if (doHover) {
            if (popupText) {
                content.innerHTML = popupText;
                container.style.display = 'block';
                overlayPopup.setPosition(coord);
            } else {
                container.style.display = 'none';
                if (closer) closer.blur();
            }
        }
    }

    map.on('pointermove', onPointerMove);

    var popupContent = '';
    var popupCoord = null;
    var featuresPopupActive = false;

    function updatePopup() {
        if (popupContent) {
            content.innerHTML = popupContent;
            container.style.display = 'block';
            overlayPopup.setPosition(popupCoord);
        } else {
            container.style.display = 'none';
            if (closer) closer.blur();
        }
    }

    function onSingleClickFeatures(evt) {
        if (doHover || sketch) {
            return;
        }
        if (!featuresPopupActive) {
            featuresPopupActive = true;
        }
        var pixel = map.getEventPixel(evt.originalEvent);
        var coord = evt.coordinate;
        var currentFeature;
        var currentFeatureKeys;
        var clusteredFeatures;
        var popupText = '<ul>';

        map.forEachFeatureAtPixel(pixel, function(feature, layer) {
            if (layer && feature instanceof ol.Feature && (layer.get("interactive") || layer.get("interactive") === undefined)) {
                var doPopup = false;
                for (var k in layer.get('fieldImages')) {
                    if (layer.get('fieldImages')[k] !== "Hidden") {
                        doPopup = true;
                    }
                }
                currentFeature = feature;
                clusteredFeatures = feature.get("features");
                if (typeof clusteredFeatures !== "undefined") {
                    if (doPopup) {
                        for (var n = 0; n < clusteredFeatures.length; n++) {
                            currentFeature = clusteredFeatures[n];
                            currentFeatureKeys = currentFeature.getKeys();
                            popupText += '<li><table>';
                            popupText += '<b>' + layer.get('popuplayertitle') + '</b>';
                            const field = createPopupField(currentFeature, currentFeatureKeys, layer);
                            popupText += field != '' ? field : 'No data available';
                            popupText += '</table></li>';
                        }
                    }
                } else {
                    currentFeatureKeys = currentFeature.getKeys();
                    if (doPopup) {
                        popupText += '<li><table>';
                        popupText += '<b>' + layer.get('popuplayertitle') + '</b>';
                        const field = createPopupField(currentFeature, currentFeatureKeys, layer);
                        popupText += field != '' ? field : 'No data available';
                        popupText += '</table></li>';
                    }
                }
            }
        });

        if (popupText === '<ul>') {
            popupText = '';
        } else {
            popupText += '</ul>';
        }

        popupContent = popupText;
        popupCoord = coord;
        updatePopup();
    }

    function onSingleClickWMS(evt) {
        if (doHover || sketch) {
            return;
        }
        if (!featuresPopupActive) {
            popupContent = '';
        }
        if (typeof wms_layers === 'undefined') {
            return;
        }

        var coord = evt.coordinate;
        var viewProjection = map.getView().getProjection();
        var viewResolution = map.getView().getResolution();

        for (var i = 0; i < wms_layers.length; i++) {
            if (wms_layers[i][1] && wms_layers[i][0].getVisible()) {
                var url = wms_layers[i][0].getSource().getFeatureInfoUrl(
                    evt.coordinate, viewResolution, viewProjection, {
                        'INFO_FORMAT': 'text/html',
                    });
                if (url) {
                    const wmsTitle = wms_layers[i][0].get('popuplayertitle');
                    var ldsRoller = '<div id="lds-roller"><img class="lds-roller-img" style="height: 25px; width: 25px;"></img></div>';

                    popupCoord = coord;
                    popupContent += ldsRoller;
                    updatePopup();

                    var timeoutPromise = new Promise((resolve, reject) => {
                        setTimeout(() => {
                            reject(new Error('Timeout exceeded'));
                        }, 5000);
                    });

                    function tryFetch(urls) {
                        if (urls.length === 0) {
                            return Promise.reject(new Error('All fetch attempts failed'));
                        }
                        return fetch(urls[0])
                            .then((response) => {
                                if (response.ok) {
                                    return response.text();
                                } else {
                                    throw new Error('Fetch failed');
                                }
                            })
                            .catch(() => tryFetch(urls.slice(1)));
                    }

                    const urlsToTry = [
                        url,
                        encodeURIComponent(url),
                        'https://api.allorigins.win/raw?url=' + encodeURIComponent(url)
                    ];

                    Promise.race([tryFetch(urlsToTry), timeoutPromise])
                        .then((html) => {
                            if (html.indexOf('<table') !== -1) {
                                popupContent += '<b>' + wmsTitle + '</b>';
                                popupContent += html + '<p></p>';
                                updatePopup();
                            }
                        })
                        .finally(() => {
                            setTimeout(() => {
                                var loaderIcon = document.querySelector('#lds-roller');
                                if (loaderIcon) loaderIcon.remove();
                            }, 500);
                        });
                }
            }
        }
    }

    map.on('singleclick', onSingleClickFeatures);
    map.on('singleclick', onSingleClickWMS);

    // Get containers
    var topLeftContainerDiv = document.getElementById('top-left-container');
    var bottomLeftContainerDiv = document.getElementById('bottom-left-container');
    var bottomRightContainerDiv = document.getElementById('bottom-right-container');

    // LayerSwitcher
    var layerSwitcher = new ol.control.LayerSwitcher(Object.assign({
        activationMode: 'click',
        startActive: true,
        tipLabel: "Layers",
        target: 'top-right-container',
        collapseLabel: '»',
        collapseTipLabel: 'Close'
    }, config.layerSwitcherOptions));
    map.addControl(layerSwitcher);

    if (hasTouchScreen || isSmallScreen) {
        const hidePanel = () => setTimeout(() => layerSwitcher.hidePanel(), 500);
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', hidePanel);
        } else {
            hidePanel();
        }
    }

    // Attribution
    var bottomAttribution = new ol.control.Attribution({
        collapsible: false,
        collapsed: false,
        className: 'bottom-attribution'
    });
    map.addControl(bottomAttribution);

    var attributionList = document.createElement('li');
    attributionList.innerHTML = `
        <a class="attribute"href="https://openlayers.org/">OpenLayers</a> &middot;
    `;
    var bottomAttributionUl = bottomAttribution.element.querySelector('ul');
    if (bottomAttributionUl) {
        bottomAttribution.element.insertBefore(attributionList, bottomAttributionUl);
    }

    // Disable "popup on hover" or "highlight on hover" if ol-control mouseover
    var preDoHover = doHover;
    var preDoHighlight = doHighlight;
    var isPopupAllActive = false;

    const bindControlHoverListeners = () => {
        if (doHover || doHighlight) {
            var controlElements = document.getElementsByClassName('ol-control');
            for (var i = 0; i < controlElements.length; i++) {
                controlElements[i].addEventListener('mouseover', function() {
                    doHover = false;
                    doHighlight = false;
                });
                controlElements[i].addEventListener('mouseout', function() {
                    doHover = preDoHover;
                    if (isPopupAllActive) { return; }
                    doHighlight = preDoHighlight;
                });
            }
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindControlHoverListeners);
    } else {
        bindControlHoverListeners();
    }

    // Move controls inside containers, in order
    var zoomControl = document.getElementsByClassName('ol-zoom')[0];
    if (zoomControl && topLeftContainerDiv) {
        topLeftContainerDiv.appendChild(zoomControl);
    }
    var geolocateControl = document.getElementsByClassName('geolocate')[0];
    if (geolocateControl && topLeftContainerDiv) {
        topLeftContainerDiv.appendChild(geolocateControl);
    }
    var measureControl = document.getElementsByClassName('measure-control')[0];
    if (measureControl && topLeftContainerDiv) {
        topLeftContainerDiv.appendChild(measureControl);
    }
    var geocoderControl = document.getElementsByClassName('ol-geocoder')[0];
    if (geocoderControl && topLeftContainerDiv) {
        topLeftContainerDiv.appendChild(geocoderControl);
    }
    var searchLayerControl = document.getElementsByClassName('search-layer')[0];
    if (searchLayerControl && topLeftContainerDiv) {
        topLeftContainerDiv.appendChild(searchLayerControl);
    }
    var scaleLineControl = document.getElementsByClassName('ol-scale-line')[0];
    if (scaleLineControl && bottomLeftContainerDiv) {
        scaleLineControl.className += ' ol-control';
        bottomLeftContainerDiv.appendChild(scaleLineControl);
    }
    var attributionControl = document.getElementsByClassName('bottom-attribution')[0];
    if (attributionControl && bottomRightContainerDiv) {
        bottomRightContainerDiv.appendChild(attributionControl);
    }

    // Optional post-initialization hook
    if (typeof config.onMapReady === 'function') {
        config.onMapReady(map);
    }

    return map;
}