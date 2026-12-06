
  var showAllMissingRoads = true;

const map = initQgisMap({
  center: [35.247, -80.877],
  initialZoom: 14.2,
  minZoom: 12,
  maxExtentMultiplier: 3,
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