sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "com/atg/mda/seasonupload/utils/ExcelHelper",
    "com/atg/mda/seasonupload/service/TemplateService"
], (Controller, MessageBox, MessageToast, JSONModel, History, ExcelHelper, TemplateService) => {
    "use strict";

    return Controller.extend("com.atg.mda.seasonupload.controller.SeasonUpload", {
        
        onInit() {
            // Get router and route parameters
            this.oRouter = this.getOwnerComponent().getRouter();
            //this.oRouter.getRoute("RouteSeasonUpload").attachPatternMatched(this.onRouteMatched, this);
            
            // Initialize view model
            // this.oViewModel = new JSONModel({
            //     department: "",
            //     fileName: "",
            //     fileSelected: false,
            //     validationResults: []
            // });
            this.oViewModel =  this.getOwnerComponent().getModel("view")
            
            // Ensure the view model is set on the view
            this.getView().setModel(this.oViewModel, "view");
            
            this.validateAndSetDepartment(this.oViewModel.getProperty("/department"));
            
            // Set initial page title after view is rendered
            const sDepartment = this.oViewModel.getProperty("/department") || "ATI";
            this.updatePageTitle(sDepartment);

            // Initialize Excel helper
            this.oExcelHelper = new ExcelHelper();
            
            // Initialize Template service
            this.oTemplateService = new TemplateService();
            
            // Store selected file reference
            this.selectedFile = null;
            
            // Department template mapping
            this.departmentTemplates = {
                "ATI": "ATI_Fashion.xlsx",
                "OUN": "Ounass_Fashion.xlsx", 
                "BEA": "Beauty.xlsx"
            };
            
            // Maximum file size in bytes (10MB)
            this.maxFileSize = 10 * 1024 * 1024;
        },

        /**
         * Helper method to safely get the selected file from UploadSet
         * @returns {File|null} The selected file or null if none selected
         */
        getSelectedFile() {
            // Return stored file reference if available
            if (this.selectedFile) {
                return this.selectedFile;
            }
            
            // Fallback: try to get file from UploadSet
            const oUploadSet = this.byId("uploadSet");
            const aItems = oUploadSet.getItems();
            if (aItems && aItems.length > 0) {
                this.selectedFile = aItems[0].getFileObject();
                return this.selectedFile;
            }
            
            return null;
        },

        onRouteMatched(oEvent) {
            // Get department parameter from route
            const oArgs = oEvent.getParameter("arguments");
            const oQuery = oArgs["?query"] || {};
            const sDepartment = oQuery.department;
            
            this.validateAndSetDepartment(sDepartment);
        },

        validateAndSetDepartment(sDepartment) {
            const validDepartments = ["ATI", "OUN", "BEA"];
            
            // Set ATI as default department if none provided
            if (!sDepartment) {
                sDepartment = "ATI";
                MessageToast.show("No department specified. Using ATI as default.");
            }
            
            if (!validDepartments.includes(sDepartment)) {
                MessageBox.error(this.getResourceBundle().getText("invalidDepartment"));
                return;
            }
            
            // Get department display text
            const sDepartmentText = this.getDepartmentDisplayText(sDepartment);
            
            // Set department in view model and display
            this.oViewModel.setProperty("/department", sDepartment);
            this.byId("departmentText").setText(sDepartmentText);
            
            // Update page title based on department
            this.updatePageTitle(sDepartment);
        },

        onDownloadTemplate() {
            const sDepartment = this.oViewModel.getProperty("/department");
            
            if (!sDepartment) {
                MessageToast.show(this.getResourceBundle().getText("invalidDepartment"));
                return;
            }

            // Map UI department code to template key
            const templateKey = this.getTemplateKey(sDepartment);
            if (!templateKey) {
                MessageToast.show("Template not available for this department");
                return;
            }

            // Show loading message
            MessageToast.show("Preparing template download...");
            
            // Use template service to get download URL
            this.oTemplateService.getTemplateUrl(templateKey)
                .then((templateInfo) => {
                    // Create download link for template
                    const oLink = document.createElement("a");
                    oLink.href = templateInfo.url;
                    oLink.download = templateInfo.filename;
                    oLink.style.display = "none";
                    document.body.appendChild(oLink);
                    oLink.click();
                    document.body.removeChild(oLink);
                    
                    // Clean up blob URL if it was created
                    if (templateInfo.isBlob) {
                        setTimeout(() => {
                            window.URL.revokeObjectURL(templateInfo.url);
                        }, 1000);
                    }
                    
                    MessageToast.show(`Template downloaded: ${templateInfo.filename}`);
                })
                .catch((error) => {
                    console.error("Template download failed:", error);
                    
                    // Fallback: Show message with manual instructions
                    const sMessage = `Template download failed. Please contact your system administrator to obtain the ${sDepartment} template file.`;
                    MessageBox.warning(sMessage, {
                        title: "Template Download Failed",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: MessageBox.Action.OK
                    });
                });
        },

        onFileChange(oEvent) {
            // UploadSet uses afterItemAdded event with different parameter structure
            const oItem = oEvent.getParameter("item");
            
            if (!oItem) {
                this.resetFileSelection();
                return;
            }
            
            const oFile = oItem.getFileObject();
            console.log("File added - UploadSet item:", oItem);
            console.log("File added - File object:", oFile);
            
            if (!oFile) {
                this.resetFileSelection();
                return;
            }
            
            // Validate file type
            const sFileName = oFile.name;
            const sFileExtension = sFileName.split('.').pop().toLowerCase();
            
            if (!["xlsx", "xls"].includes(sFileExtension)) {
                MessageBox.error(this.getResourceBundle().getText("invalidFileType"));
                this.resetFileSelection();
                return;
            }
            
            // Validate file size
            if (oFile.size > this.maxFileSize) {
                MessageBox.error(this.getResourceBundle().getText("fileSizeLimitExceeded"));
                this.resetFileSelection();
                return;
            }
            
            // Store the selected file reference
            this.selectedFile = oFile;
            
            // Update view model
            this.oViewModel.setProperty("/fileName", sFileName);
            this.oViewModel.setProperty("/fileSelected", true);
            this.oViewModel.setProperty("/isValidated", false);
            
            // Remove the item from UploadSet to hide progress bar
            // We've already stored the file reference, so we don't need the item anymore
            const oUploadSet = this.byId("uploadSet");
            oUploadSet.removeItem(oItem);
            
            // Enable submit button directly
            this.byId("submitBtn").setEnabled(true);
            
            // Hide previous results
            this.byId("resultsPanel").setVisible(false);
            
            MessageToast.show(`File selected: ${sFileName}`);
        },

        onTypeMissmatch(oEvent) {
            MessageBox.error(this.getResourceBundle().getText("invalidFileType"));
            this.resetFileSelection();
        },

        onFileSizeExceed(oEvent) {
            MessageBox.error(this.getResourceBundle().getText("fileSizeLimitExceeded"));
            this.resetFileSelection();
        },

        resetFileSelection() {
            // Clear stored file reference
            this.selectedFile = null;
            
            // Clear uploaded FileId
            this.uploadedFileId = null;
            
            this.oViewModel.setProperty("/fileName", "");
            this.oViewModel.setProperty("/fileSelected", false);
            this.byId("submitBtn").setEnabled(false);
            this.byId("resultsPanel").setVisible(false);
            
            // Clean up error log download button if it exists
            const existingButton = this.byId("errorLogDownloadBtn");
            if (existingButton) {
                existingButton.destroy();
            }
            
            // Clear UploadSet
            const oUploadSet = this.byId("uploadSet");
            oUploadSet.removeAllItems();
        },



        onSubmitFile() {
            const oFile = this.getSelectedFile();
            
            if (!oFile) {
                MessageBox.error(this.getResourceBundle().getText("noFileSelected"));
                return;
            }
            
            // Show upload progress
            this.showUploadStatus(this.getResourceBundle().getText("uploadInProgress"), true);
            
            // Upload file using the file upload service
            this.uploadFileToService(oFile);
        },

        uploadFileToService(oFile) {
            console.log("🚀 Starting file upload to Files entity...");
            
            // Use the correct file upload service with Files entity
            const oFileUploadModel = this.getView().getModel("fileUploadService");
            if (oFileUploadModel) {
                console.log("📁 Uploading to fileUploadService -> Files entity...");
                this.uploadFileUsingODataModel(oFile);
            } else {
                console.log("❌ fileUploadService model not available");
                MessageBox.error("File upload failed: fileUploadService not available. Please check service configuration.");
                this.hideUploadStatus();
            }
        },

        fetchCSRFTokenAndUpload(oFile, oModel) {
            // Get CSRF token from the OData model
            const sServiceUrl = oModel.sServiceUrl || "/sap/opu/odata/sap/Z_UI_CA_FILEUPLOAD_O2/";
            
            // Fetch CSRF token
            jQuery.ajax({
                url: sServiceUrl,
                type: "GET",
                headers: {
                    "X-CSRF-Token": "Fetch"
                },
                success: (data, textStatus, xhr) => {
                    const sCSRFToken = xhr.getResponseHeader("X-CSRF-Token");
                    if (sCSRFToken) {
                        this.performFileUpload(oFile, sCSRFToken, sServiceUrl);
                    } else {
                        MessageBox.error("Failed to fetch CSRF token");
                        this.hideUploadStatus();
                    }
                },
                error: (xhr, textStatus, errorThrown) => {
                    console.error("CSRF token fetch failed:", errorThrown);
                    MessageBox.error("Failed to fetch security token: " + errorThrown);
                    this.hideUploadStatus();
                }
            });
        },

        performFileUpload(oFile, sCSRFToken, sServiceUrl) {
            console.log("🔄 Processing Excel file and removing first row for manual upload...");
            
            // Process Excel file to remove first row before upload
            this.processExcelAndRemoveFirstRow(oFile)
                .then((processedFileData) => {
                    // Generate unique FileId
                    const sFileId = this.generateFileId();
                    
                    // Create payload according to Files entity structure
                    const oPayload = {
                        FileId: sFileId,
                        RicefId: "MDA-W-0001", 
                        Attachment: processedFileData.base64Content,
                        MimeType: oFile.type || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                        FileName: oFile.name
                    };
                    
                    console.log("📝 Manual upload payload:", {
                        FileId: oPayload.FileId,
                        RicefId: oPayload.RicefId,
                        FileName: oPayload.FileName,
                        MimeType: oPayload.MimeType,
                        AttachmentSize: processedFileData.base64Content.length,
                        OriginalRows: processedFileData.originalRowCount,
                        ProcessedRows: processedFileData.processedRowCount
                    });
                    
                    // Upload to Files entity
                    this.uploadToFilesEntity(oPayload, sCSRFToken, sServiceUrl);
                })
                .catch((error) => {
                    console.error("❌ Excel processing failed:", error);
                    MessageBox.error("Failed to process Excel file: " + error.message);
                    this.hideUploadStatus();
                });
        },

        /**
         * Upload to Files entity using manual AJAX
         * @private
         */
        uploadToFilesEntity(oPayload, sCSRFToken, sServiceUrl) {
            const sUploadUrl = sServiceUrl + "Files";
            
            console.log(`📤 Uploading to Files entity: ${sUploadUrl}`);
            
            jQuery.ajax({
                url: sUploadUrl,
                type: "POST",
                data: JSON.stringify(oPayload),
                contentType: "application/json",
                headers: {
                    "X-CSRF-Token": sCSRFToken,
                    "Accept": "application/json"
                },
                success: (data, textStatus, xhr) => {
                    console.log("✅ Files entity upload success:", data);
                    
                    // Store FileId for later deletion
                    if (oPayload.FileId) {
                        this.uploadedFileId = oPayload.FileId;
                        console.log("💾 Stored FileId for deletion:", this.uploadedFileId);
                    }
                    
                    this.onUploadSuccess(data);
                },
                error: (xhr, textStatus, errorThrown) => {
                    console.error("❌ Files entity upload failed:", {
                        status: xhr.status,
                        statusText: xhr.statusText,
                        responseText: xhr.responseText
                    });
                    this.onUploadError(xhr, errorThrown);
                }
            });
        },

        /**
         * Alternative upload method using OData model (with automatic CSRF handling)
         * @private
         */
        uploadFileUsingODataModel(oFile) {
            const oModel = this.getView().getModel("fileUploadService");
            
            if (!oModel) {
                MessageBox.error("File upload service not available");
                this.hideUploadStatus();
                return;
            }
            
            console.log("🔄 Processing Excel file and removing first row...");
            
            // Process Excel file to remove first row before upload
            this.processExcelAndRemoveFirstRow(oFile)
                .then((processedFileData) => {
                    // Generate unique FileId 
                    const sFileId = this.generateFileId();
                    
                    // Create entity data according to Files entity structure
                    const oFileData = {
                        FileId: sFileId,
                        RicefId: "MDA-W-0001",
                        Attachment: processedFileData.base64Content,
                        MimeType: oFile.type || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                        FileName: oFile.name
                    };
                    
                    console.log("📝 Creating Files entity with processed data:", {
                        FileId: oFileData.FileId,
                        RicefId: oFileData.RicefId,
                        FileName: oFileData.FileName,
                        MimeType: oFileData.MimeType,
                        AttachmentSize: processedFileData.base64Content.length,
                        OriginalRows: processedFileData.originalRowCount,
                        ProcessedRows: processedFileData.processedRowCount
                    });
                    
                    // Create the Files entity
                    oModel.create("/Files", oFileData, {
                        success: (oData, oResponse) => {
                            console.log("✅ Files entity created successfully:", oData);
                            
                            // Store FileId for later deletion
                            if (oFileData.FileId) {
                                this.uploadedFileId = oFileData.FileId;
                                console.log("💾 Stored FileId for deletion:", this.uploadedFileId);
                            }
                            
                            this.onUploadSuccess(oData);
                        },
                        error: (oError) => {
                            console.log("❌ Files entity creation failed, trying manual CSRF approach:", oError);
                            // Fallback to manual CSRF approach only once
                            this.fetchCSRFTokenAndUpload(oFile, oModel);
                        }
                    });
                })
                .catch((error) => {
                    console.error("❌ Excel processing failed:", error);
                    MessageBox.error("Failed to process Excel file: " + error.message);
                    this.hideUploadStatus();
                });
        },

        /**
         * Debug service metadata to see available entity sets
         * @private
         */
        debugServiceMetadata(oModel) {
            try {
                const oMetadata = oModel.getServiceMetadata();
                if (oMetadata && oMetadata.dataServices && oMetadata.dataServices.schema) {
                    const aEntitySets = [];
                    oMetadata.dataServices.schema.forEach(schema => {
                        if (schema.entityContainer && schema.entityContainer.entitySet) {
                            schema.entityContainer.entitySet.forEach(entitySet => {
                                aEntitySets.push(entitySet.name);
                            });
                        }
                    });
                    console.log("Available entity sets in service:", aEntitySets);
                }
            } catch (error) {
                console.log("Could not read service metadata:", error);
            }
        },



        onUploadSuccess(data) {
            this.hideUploadStatus();
            
            const oResultMessage = this.byId("resultMessage");
            oResultMessage.setText("File uploaded successfully. Processing Excel data...");
            oResultMessage.setType("Success");
            
            // Call processExcel on main service after successful file upload
            this.callProcessExcel(data);
        },

        /**
         * Call processExcel method on main service using Action approach only
         * @private
         */
        callProcessExcel(uploadData) {
            const oMainModel = this.getView().getModel(); // Main service model
            
            if (!oMainModel) {
                MessageBox.error("Main service not available for Excel processing");
                return;
            }
            
            // Show processing status
            this.showUploadStatus("Processing Excel data...", true);
            
            // Extract FileId from response (handle different OData response formats)
            let sFileId = null;
            
            // Method 1: Direct property
            if (uploadData && uploadData.FileId) {
                sFileId = uploadData.FileId;
                console.log("🔍 DEBUGGING: Found FileId directly:", sFileId, typeof sFileId);
            }
            
                        
            if (!sFileId) {
                console.error("❌ No FileId found in upload response after all methods:");
                console.error("Upload response structure:", uploadData);
                MessageBox.error("Could not extract FileId from upload response");
                this.hideUploadStatus();
                return;
            }
            
            const sDepartmentCode = this.getDepartmentCode();
            
                    
            // Format FileId as GUID for the Action call
            const sCleanFileId = sFileId ? String(sFileId).trim() : '';
        
            
            // Create action payload with GUID FileId
            const oActionData = {
                FileId: sCleanFileId,
                Department: sDepartmentCode
            };
            
            // Call processExcel function using OData model's callFunction method
            oMainModel.callFunction("/processExcel", {
                method: "POST",
                urlParameters: {
                    FileId: sCleanFileId,
                    Department: sDepartmentCode
                },
                success: (oData, oResponse) => {
                    console.log("✅ processExcel completed successfully!");
                    console.log("✅ Response data:", JSON.stringify(oData, null, 2));
                    console.log("✅ Response headers:", oResponse);
                    this.onProcessExcelSuccess(oData);
                },
                error: (oError) => {
                    console.log("❌ processExcel failed!");
                    console.log("❌ Error details:", JSON.stringify(oError, null, 2));
                    console.log("❌ Error message:", oError.message);
                    console.log("❌ Error response:", oError.responseText);
                    this.onProcessExcelError(oError);
                }
            });
        },

        /**
         * Get department display text for UI
         * @private
         */
        getDepartmentDisplayText(sDepartment) {
            switch (sDepartment) {
                case "ATI":
                    return "ATI";
                case "OUN":
                    return "Ounass";
                case "BEA":
                    return "Beauty";
                default:
                    return sDepartment;
            }
        },

        /**
         * Update page title based on department
         * @private
         */
        updatePageTitle(sDepartment) {
            const sResourceKey = `title${sDepartment}`;
            let sTitle = this.getResourceBundle().getText(sResourceKey);
            
            console.log("🏷️ Updating page title for department:", sDepartment);
            console.log("🏷️ Resource key:", sResourceKey);
            console.log("🏷️ Title from i18n:", sTitle);
            
            // Fallback to default title if department-specific title not found
            if (!sTitle || sTitle === sResourceKey) {
                sTitle = this.getResourceBundle().getText("title");
                console.log("🏷️ Using fallback title:", sTitle);
            }
            
            // Update the title in the view model for data binding
            this.oViewModel.setProperty("/pageTitle", sTitle);
            console.log("🏷️ Title updated in view model to:", sTitle);
        },

        getTemplateKey(sDepartment) {
            // Map UI department codes to TemplateService keys
            switch (sDepartment) {
                case "ATI":
                    return "ATI";
                case "OUN":
                    return "Ounass";
                case "BEA":
                    return "Beauty";
                default:
                    return null;
            }
        },

        /**
         * Get department code for processExcel call
         * @private
         */
        getDepartmentCode() {
            const sDepartment = this.oViewModel.getProperty("/department");
            
            // Map department names to codes as specified
            switch (sDepartment) {
                case "ATI":
                    return "DEPARTMENT1";
                case "OUN":
                    return "DEPARTMENT2";
                case "BEA":
                    return "DEPARTMENT3";
                default:
                    console.warn("Unknown department:", sDepartment, "- using DEPARTMENT1 as default");
                    return "DEPARTMENT1";
            }
        },



        /**
         * Handle successful Excel processing
         * @private
         */
        onProcessExcelSuccess(data) {
            this.hideUploadStatus();
            
            console.log("📊 processExcel response data:", data);
            
            const oResultMessage = this.byId("resultMessage");
            
            // Check if there's error log data in Filestream/FileStream field
            let sFilestream = null;
            
            // Check for FileStream (capital S) - as seen in your response
            if (data && data.FileStream) {
                sFilestream = data.FileStream;
                console.log("🔍 Found FileStream (capital S) field with data");
            } 
            // Check for Filestream (lowercase s) - alternative
            else if (data && data.Filestream) {
                sFilestream = data.Filestream;
                console.log("🔍 Found Filestream (lowercase s) field with data");
            } 
            // Check nested d object - FileStream
            else if (data && data.d && data.d.FileStream) {
                sFilestream = data.d.FileStream;
                console.log("🔍 Found FileStream in d object");
            }
            // Check nested d object - Filestream
            else if (data && data.d && data.d.Filestream) {
                sFilestream = data.d.Filestream;
                console.log("🔍 Found Filestream in d object");
            } 
            // Check processExcel nested object - FileStream
            else if (data && data.processExcel && data.processExcel.FileStream) {
                sFilestream = data.processExcel.FileStream;
                console.log("🔍 Found FileStream in processExcel object");
            }
            // Check processExcel nested object - Filestream
            else if (data && data.processExcel && data.processExcel.Filestream) {
                sFilestream = data.processExcel.Filestream;
                console.log("🔍 Found Filestream in processExcel object");
            }
            // Check results array
            else if (data && data.results && data.results.length > 0) {
                if (data.results[0].FileStream) {
                    sFilestream = data.results[0].FileStream;
                    console.log("🔍 Found FileStream in results array");
                } else if (data.results[0].Filestream) {
                    sFilestream = data.results[0].Filestream;
                    console.log("🔍 Found Filestream in results array");
                }
            }
            
            console.log("🔍 FileStream field found:", sFilestream ? "Yes (length: " + sFilestream.length + ")" : "No");
            
            if (sFilestream && sFilestream.trim() !== "") {
                console.log("⚠️ Error log file found in Filestream field");
                
                // File processed but has errors - provide download link for error log
                oResultMessage.setText("File processed with errors. Check the error log for details.");
                oResultMessage.setType("Warning");
                
                // Create download link for error log
                this.createErrorLogDownload(sFilestream);
                
                // Delete the uploaded file after processing
                this.deleteUploadedFile();
                
                MessageBox.warning("File processed but contains errors. An error log has been generated - please download it to see the details.", {
                    title: "Processing Completed with Errors",
                    onClose: () => {
                        // Don't reset form so user can see the error log link
                    }
                });
            } else {
                console.log("✅ No errors found - clean processing");
                
                // Clean processing - no errors
                oResultMessage.setText("File uploaded and processed successfully!");
                oResultMessage.setType("Success");
                
                // Delete the uploaded file after successful processing
                this.deleteUploadedFile();
                
                MessageBox.success("File uploaded and Excel data processed successfully!", {
                    onClose: () => {
                        // Reset form after successful processing
                        this.resetFileSelection();
                    }
                });
            }
        },
        
        /**
         * Create download link for error log file
         * @private
         */
        createErrorLogDownload(sBase64FileContent) {
            try {
                console.log("📝 Creating error log download link...");
                
                // Convert base64 to blob
                const byteCharacters = atob(sBase64FileContent);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { 
                    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
                });
                
                // Create download URL
                const downloadUrl = window.URL.createObjectURL(blob);
                
                // Generate filename with timestamp
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
                const filename = `ErrorLog_${timestamp}.xlsx`;
                
                // Update UI to show download link
                const oResultMessage = this.byId("resultMessage");
                const currentText = oResultMessage.getText();
                
                // Create download link element
                const downloadLink = document.createElement('a');
                downloadLink.href = downloadUrl;
                downloadLink.download = filename;
                downloadLink.style.display = 'none';
                document.body.appendChild(downloadLink);
                
                // Add download button to results panel
                this.addErrorLogDownloadButton(downloadUrl, filename);
                
                // Also provide immediate download option
                MessageToast.show("Error log is ready for download");
                
                console.log("✅ Error log download link created:", filename);
                
            } catch (error) {
                console.error("❌ Failed to create error log download:", error);
                MessageToast.show("Failed to create error log download");
            }
        },
        
        /**
         * Add download button for error log to the results panel
         * @private
         */
        addErrorLogDownloadButton(downloadUrl, filename) {
            try {
                const oResultsPanel = this.byId("resultsPanel");
                
                // Remove any existing error log button
                const existingButton = this.byId("errorLogDownloadBtn");
                if (existingButton) {
                    existingButton.destroy();
                }
                
                // Create download button with proper alignment
                const oDownloadButton = new sap.m.Button({
                    id: this.createId("errorLogDownloadBtn"),
                    text: "Download Error Log",
                    icon: "sap-icon://download",
                    type: "Emphasized",
                    class: "sapUiSmallMarginTop sapUiSmallMarginBegin",
                    press: () => {
                        // Trigger download
                        const link = document.createElement('a');
                        link.href = downloadUrl;
                        link.download = filename;
                        link.style.display = 'none';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        
                        MessageToast.show(`Downloading ${filename}`);
                    }
                });
                
                // Get the VBox content from results panel to add button with proper alignment
                if (oResultsPanel) {
                    const aContent = oResultsPanel.getContent();
                    if (aContent.length > 0 && aContent[0].getMetadata().getName() === "sap.m.VBox") {
                        // Add button to the VBox for proper alignment with other content
                        aContent[0].addItem(oDownloadButton);
                    } else {
                        // Fallback: add directly to panel
                        oResultsPanel.addContent(oDownloadButton);
                    }
                    oResultsPanel.setVisible(true);
                }
                
            } catch (error) {
                console.error("❌ Failed to add download button:", error);
            }
        },

        /**
         * Handle Excel processing error
         * @private
         */
        onProcessExcelError(error) {
            this.hideUploadStatus();
            
            const oResultMessage = this.byId("resultMessage");
            oResultMessage.setText("File uploaded but Excel processing failed");
            oResultMessage.setType("Warning");
            
            let sErrorMessage = "Excel processing failed";
            
            if (error.responseJSON && error.responseJSON.error && error.responseJSON.error.message) {
                sErrorMessage += ": " + error.responseJSON.error.message.value;
            } else if (error.message) {
                sErrorMessage += ": " + error.message;
            }
            
            console.error("Excel processing error details:", error);
            
            // Delete the uploaded file even if processing failed
            this.deleteUploadedFile();
            
            MessageBox.warning(sErrorMessage + "\n\nFile was uploaded but could not be processed. Please contact administrator.");
        },

        onUploadError(xhr, error) {
            this.hideUploadStatus();
            
            const oResultMessage = this.byId("resultMessage");
            oResultMessage.setText(this.getResourceBundle().getText("fileUploadError"));
            oResultMessage.setType("Error");
            
            let sErrorMessage = this.getResourceBundle().getText("fileUploadError");
            
            // Handle specific error types
            if (xhr.status === 403) {
                if (xhr.responseText && xhr.responseText.includes("CSRF")) {
                    sErrorMessage = "Security token validation failed. Please refresh the page and try again.";
                } else {
                    sErrorMessage = "Access denied. Please check your permissions.";
                }
            } else if (xhr.status === 413) {
                sErrorMessage = "File size too large. Please use a smaller file.";
            } else if (xhr.status === 500) {
                sErrorMessage = "Server error occurred. Please contact administrator.";
            } else if (xhr.responseJSON && xhr.responseJSON.error && xhr.responseJSON.error.message) {
                sErrorMessage += ": " + xhr.responseJSON.error.message.value;
            } else if (xhr.responseText) {
                try {
                    const oError = JSON.parse(xhr.responseText);
                    if (oError.error && oError.error.message) {
                        sErrorMessage += ": " + oError.error.message;
                    }
                } catch (e) {
                    sErrorMessage += ": " + xhr.responseText.substring(0, 100);
                }
            }
            
            console.error("Upload error details:", {
                status: xhr.status,
                statusText: xhr.statusText,
                responseText: xhr.responseText,
                error: error
            });
            
            MessageBox.error(sErrorMessage);
        },

        showUploadStatus(sText, bShowProgress) {
            const oStatusBox = this.byId("uploadStatusBox");
            const oStatusText = this.byId("uploadStatusText");
            const oProgress = this.byId("uploadProgress");
            
            oStatusText.setText(sText);
            oProgress.setVisible(bShowProgress);
            oStatusBox.setVisible(true);
            
            if (bShowProgress) {
                oProgress.setPercentValue(0);
                this.animateProgress();
            }
        },

        hideUploadStatus() {
            this.byId("uploadStatusBox").setVisible(false);
        },

        animateProgress() {
            const oProgress = this.byId("uploadProgress");
            let iPercent = 0;
            
            const oInterval = setInterval(() => {
                iPercent += Math.random() * 15;
                if (iPercent >= 100) {
                    iPercent = 100;
                    clearInterval(oInterval);
                }
                oProgress.setPercentValue(iPercent);
            }, 200);
        },

        getResourceBundle() {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();
        },

        /**
         * Navigate to Material Variants Tree
         */
        onOpenMaterialTree() {
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("MaterialVariantsTree");
            
            console.log("🌳 Navigating to Material Variants Tree");
        },

        /**
         * Debug method to inspect the OData service metadata
         * Call this in browser console: sap.ui.getCore().byId("application-com.atg.mda.seasonupload-display-component---SeasonUpload").getController().inspectServiceMetadata()
         */
        inspectServiceMetadata() {
            const oModel = this.getView().getModel("fileUploadService");
            
            if (!oModel) {
                console.log("❌ File upload model not found");
                return;
            }
            
            console.log("📊 Service URL:", oModel.sServiceUrl);
            
            try {
                const oMetadata = oModel.getServiceMetadata();
                
                if (!oMetadata) {
                    console.log("❌ Service metadata not available");
                    return;
                }
                
                console.log("✅ Service metadata loaded");
                
                if (oMetadata.dataServices && oMetadata.dataServices.schema) {
                    console.log("\n📋 Available Entity Sets:");
                    
                    oMetadata.dataServices.schema.forEach((schema, schemaIndex) => {
                        console.log(`\nSchema ${schemaIndex}:`);
                        
                        if (schema.entityContainer && schema.entityContainer.entitySet) {
                            schema.entityContainer.entitySet.forEach(entitySet => {
                                console.log(`  • ${entitySet.name} (type: ${entitySet.entityType})`);
                            });
                        }
                        
                        if (schema.entityType) {
                            console.log(`\n📝 Entity Types:`);
                            schema.entityType.forEach(entityType => {
                                console.log(`  • ${entityType.name}`);
                                if (entityType.property) {
                                    console.log(`    Properties: ${entityType.property.map(p => p.name).join(', ')}`);
                                }
                            });
                        }
                    });
                } else {
                    console.log("❌ No schema information found in metadata");
                }
                
            } catch (error) {
                console.log("❌ Error reading service metadata:", error);
            }
        },



        /**
         * Process Excel file and remove first row (header)
         * @private
         */
        processExcelAndRemoveFirstRow(oFile) {
            return new Promise((resolve, reject) => {
                console.log("🔄 Reading Excel file to remove first row...");
                
                const fileReader = new FileReader();
                fileReader.onload = (e) => {
                    try {
                        const arrayBuffer = e.target.result;
                        
                        // Use ExcelHelper or direct processing with libraries like xlsx
                        // For now, we'll use a simple approach - read as binary and process
                        this.oExcelHelper.processExcelAndRemoveFirstRow(arrayBuffer)
                            .then((processedData) => {
                                // Convert processed data to base64
                                const base64Content = btoa(String.fromCharCode(...new Uint8Array(processedData.processedArrayBuffer)));
                                
                                resolve({
                                    base64Content: base64Content,
                                    originalRowCount: processedData.originalRowCount,
                                    processedRowCount: processedData.processedRowCount
                                });
                            })
                            .catch((error) => {
                                // Fallback: if processing fails, use original file but log warning
                                console.warn("⚠️ Could not process Excel file, using original:", error);
                                const originalBase64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
                                resolve({
                                    base64Content: originalBase64,
                                    originalRowCount: "unknown",
                                    processedRowCount: "unknown (original file used)"
                                });
                            });
                    } catch (error) {
                        reject(new Error("Failed to read Excel file: " + error.message));
                    }
                };
                
                fileReader.onerror = (error) => {
                    reject(new Error("File reading failed: " + error));
                };
                
                // Read file as ArrayBuffer for Excel processing
                fileReader.readAsArrayBuffer(oFile);
            });
        },

        /**
         * Generate unique FileId for Files entity
         * @private
         */
        generateFileId() {
            // Generate GUID (RFC 4122 version 4)
            return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                const r = Math.random() * 16 | 0;
                const v = c == 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
        },
        
        /**
         * Delete the uploaded file from the Files entity
         * @private
         */
        deleteUploadedFile() {
            // Get the FileId that was used for upload
            const sFileId = this.uploadedFileId;
            
            if (!sFileId) {
                console.log("ℹ️ No FileId available for file deletion");
                return;
            }
            
            console.log("🗑️ Deleting uploaded file with FileId:", sFileId);
            
            const oFileUploadModel = this.getView().getModel("fileUploadService");
            if (!oFileUploadModel) {
                console.log("❌ File upload service not available for deletion");
                return;
            }
            
            // Delete the file from Files entity - pass all key fields
            // FileId is of type Edm.Guid, so use guid'value' format
            const sDeletePath = `/Files(FileId=guid'${sFileId}',RicefId='MDA-W-0001')`;
            
            console.log("🗑️ Delete path:", sDeletePath);
            
            oFileUploadModel.remove(sDeletePath, {
                success: () => {
                    console.log("✅ File deleted successfully from Files entity");
                    // Clear the stored FileId
                    this.uploadedFileId = null;
                },
                error: (oError) => {
                    console.log("⚠️ Failed to delete file from Files entity:", oError);
                    // Try alternative delete path formats if the first one fails
                    this.tryAlternativeDeletePaths(sFileId);
                }
            });
        },
        
        /**
         * Try alternative delete path formats
         * @private
         */
        tryAlternativeDeletePaths(sFileId) {
            const oFileUploadModel = this.getView().getModel("fileUploadService");
            
            // Alternative formats to try
            const alternativePaths = [
                `/Files(guid'${sFileId}')`, // Only FileId with GUID format
                `/Files('${sFileId}')`, // Only FileId with string format
                `/Files(${sFileId})`, // FileId without quotes
                `/Files(FileId=guid'${sFileId}')`, // Explicit FileId parameter with GUID
                `/Files(FileId='${sFileId}')`, // Explicit FileId parameter with quotes
                `/Files(FileId=${sFileId})` // FileId parameter without quotes
            ];
            
            this.tryDeleteWithPaths(oFileUploadModel, alternativePaths, 0, sFileId);
        },
        
        /**
         * Try delete with different path formats
         * @private
         */
        tryDeleteWithPaths(oModel, paths, index, sFileId) {
            if (index >= paths.length) {
                console.log("⚠️ All delete path formats failed");
                // Clear the stored FileId anyway as cleanup
                this.uploadedFileId = null;
                return;
            }
            
            const sDeletePath = paths[index];
            console.log(`🔄 Trying delete path ${index + 1}:`, sDeletePath);
            
            oModel.remove(sDeletePath, {
                success: () => {
                    console.log(`✅ File deleted successfully with path format ${index + 1}`);
                    // Clear the stored FileId
                    this.uploadedFileId = null;
                },
                error: (oError) => {
                    console.log(`❌ Delete path format ${index + 1} failed:`, oError);
                    this.tryDeleteWithPaths(oModel, paths, index + 1, sFileId);
                }
            });
        },

        /**
         * Handle navigation back - integrates with Fiori Launchpad shell
         */
        onNavBack() {
            const oHistory = History.getInstance();
            const sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                // Use browser history if available
                window.history.go(-1);
            } else {
                // Navigate to Fiori Launchpad home
                const oCrossAppNavigator = sap.ushell && sap.ushell.Container && sap.ushell.Container.getService("CrossApplicationNavigation");
                if (oCrossAppNavigator) {
                    oCrossAppNavigator.toExternal({
                        target: {
                            shellHash: "#"
                        }
                    });
                } else {
                    // Fallback: reload the page (will show FLP if running in shell)
                    window.location.href = window.location.origin + window.location.pathname;
                }
            }
        }

    });
});