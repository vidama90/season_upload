/*global QUnit*/

sap.ui.define([
	"com/atg/mda/seasonupload/controller/SeasonUpload.controller"
], function (Controller) {
	"use strict";

	QUnit.module("SeasonUpload Controller");

	QUnit.test("I should test the SeasonUpload controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
