sap.ui.define([
    "sap/ui/core/UIComponent",
    "com/atg/mda/seasonupload/model/models",
    "sap/ui/model/json/JSONModel"
], (UIComponent, models, JSONModel) => {
    "use strict";

    return UIComponent.extend("com.atg.mda.seasonupload.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // enable routing
            this.getRouter().initialize();

            const oComponentData = this.getComponentData();

            var sDepartment = "ATI"
            if (oComponentData && oComponentData.startupParameters) {
                var paramValue = oComponentData.startupParameters["department"];
                if (paramValue && paramValue.length > 0) {

                    console.log("Launchpad Parameter Value:", paramValue[0]);
                    sDepartment = paramValue[0];
                } else {
                    sDepartment = "ATI";
                }
            }

           var oViewModel = new JSONModel({
                department: "",
                fileName: "",
                fileSelected: false,
                validationResults: []
            });
            oViewModel.setProperty("/department", sDepartment);
            this.setModel(oViewModel, "view");
           
        }
    });
});