/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["com/atg/mda/stocksum/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
