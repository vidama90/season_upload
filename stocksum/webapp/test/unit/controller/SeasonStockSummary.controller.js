/*global QUnit*/

sap.ui.define([
	"com/atg/mda/stocksum/controller/SeasonStockSummary.controller"
], function (Controller) {
	"use strict";

	QUnit.module("SeasonStockSummary Controller");

	QUnit.test("I should test the SeasonStockSummary controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
