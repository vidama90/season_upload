sap.ui.define([
    "sap/ui/test/Opa5",
    "sap/ui/test/actions/Press",
    "sap/ui/test/actions/EnterText",
    "sap/ui/test/matchers/PropertyStrictEquals"
], function (Opa5, Press, EnterText, PropertyStrictEquals) {
    "use strict";

    Opa5.createPageObjects({
        onSeasonUploadPage: {
            actions: {
                iPressDownloadTemplate: function () {
                    return this.waitFor({
                        id: "downloadTemplateBtn",
                        actions: new Press(),
                        errorMessage: "Could not find download template button"
                    });
                },

                iSelectFile: function (sFileName) {
                    return this.waitFor({
                        id: "fileUploader",
                        actions: function (oFileUploader) {
                            // Simulate file selection
                            var oEvent = {
                                getParameter: function () {
                                    return [{
                                        name: sFileName,
                                        size: 1024 * 1024, // 1MB
                                        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                    }];
                                }
                            };
                            oFileUploader.getController().onFileChange(oEvent);
                        },
                        errorMessage: "Could not find file uploader"
                    });
                },

                iPressValidateFile: function () {
                    return this.waitFor({
                        id: "validateBtn",
                        actions: new Press(),
                        errorMessage: "Could not find validate button"
                    });
                },

                iPressSubmitFile: function () {
                    return this.waitFor({
                        id: "submitBtn",
                        actions: new Press(),
                        errorMessage: "Could not find submit button"
                    });
                }
            },

            assertions: {
                iShouldSeeDepartment: function (sDepartment) {
                    return this.waitFor({
                        id: "departmentText",
                        matchers: new PropertyStrictEquals({
                            name: "text",
                            value: sDepartment
                        }),
                        success: function () {
                            Opa5.assert.ok(true, "Department " + sDepartment + " is displayed");
                        },
                        errorMessage: "Department is not displayed correctly"
                    });
                },

                iShouldSeeDownloadButton: function () {
                    return this.waitFor({
                        id: "downloadTemplateBtn",
                        matchers: new PropertyStrictEquals({
                            name: "enabled",
                            value: true
                        }),
                        success: function () {
                            Opa5.assert.ok(true, "Download template button is enabled");
                        },
                        errorMessage: "Download template button is not enabled"
                    });
                },

                iShouldSeeFileSelected: function () {
                    return this.waitFor({
                        id: "validateBtn",
                        matchers: new PropertyStrictEquals({
                            name: "enabled",
                            value: true
                        }),
                        success: function () {
                            Opa5.assert.ok(true, "Validate button is enabled after file selection");
                        },
                        errorMessage: "Validate button is not enabled"
                    });
                },

                iShouldSeeValidationResults: function () {
                    return this.waitFor({
                        id: "resultsPanel",
                        matchers: new PropertyStrictEquals({
                            name: "visible",
                            value: true
                        }),
                        success: function () {
                            Opa5.assert.ok(true, "Validation results panel is visible");
                        },
                        errorMessage: "Validation results panel is not visible"
                    });
                },

                iShouldSeeSubmitEnabled: function () {
                    return this.waitFor({
                        id: "submitBtn",
                        matchers: new PropertyStrictEquals({
                            name: "enabled",
                            value: true
                        }),
                        success: function () {
                            Opa5.assert.ok(true, "Submit button is enabled");
                        },
                        errorMessage: "Submit button is not enabled"
                    });
                }
            }
        }
    });
});
