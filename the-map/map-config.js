showAllMissingRoads = false;

const map = initQgisMap({
  center: [35.2251, -80.841],
  initialZoom: 11.5,
  minZoom: 5.8,
  maxZoom:19,
  maxExtentMultiplier: 20,
    layerSwitcherOptions: {
      showMissingRoads: false,
      onMissingRoadsChange: function(isChecked) {
        showAllMissingRoads = isChecked;
        const view = map.getView();
        const center = view.getCenter();
        view.setCenter([center[0] + (Math.random() - 0.5), center[1]]);
      }
    }
  });

  map.addControl(new ol.control.FullScreen({
  tipLabel: 'Toggle full-screen'
}));