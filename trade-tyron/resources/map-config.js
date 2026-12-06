
  var showAllMissingRoads = true;

const map = initQgisMap({
  center: [35.2251, -80.841],
  initialZoom: 11.7,
  minZoom: 9.5,
  maxExtentMultiplier: 2,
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