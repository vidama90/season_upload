sap.ui.define([
    "sap/ui/test/opaQunit",
    "./SeasonUploadPageObject"
], function (opaTest) {
    "use strict";

    QUnit.module("Season Upload Journey");

    opaTest("Should see department parameter and download template", function (Given, When, Then) {
        // Arrange
        Given.iStartMyApp({
            hash: "#/?department=ATI"
        });

        // Act
        When.onSeasonUploadPage.iPressDownloadTemplate();

        // Assert
        Then.onSeasonUploadPage.iShouldSeeDepartment("ATI");
        Then.onSeasonUploadPage.iShouldSeeDownloadButton();
    });

    opaTest("Should upload and validate Excel file", function (Given, When, Then) {
        // Act
        When.onSeasonUploadPage.iSelectFile("test-data.xlsx");
        When.onSeasonUploadPage.iPressValidateFile();

        // Assert
        Then.onSeasonUploadPage.iShouldSeeFileSelected();
        Then.onSeasonUploadPage.iShouldSeeValidationResults();
    });

    opaTest("Should submit validated file", function (Given, When, Then) {
        // Act
        When.onSeasonUploadPage.iPressSubmitFile();

        // Assert
        Then.onSeasonUploadPage.iShouldSeeSubmitEnabled();

        // Cleanup
        Then.iTeardownMyApp();
    });

    opaTest("Should handle Beauty department", function (Given, When, Then) {
        // Arrange
        Given.iStartMyApp({
            hash: "#/?department=Beauty"
        });

        // Assert
        Then.onSeasonUploadPage.iShouldSeeDepartment("Beauty");

        // Cleanup
        Then.iTeardownMyApp();
    });

    opaTest("Should handle Ounass department", function (Given, When, Then) {
        // Arrange
        Given.iStartMyApp({
            hash: "#/?department=Ounass"
        });

        // Assert
        Then.onSeasonUploadPage.iShouldSeeDepartment("Ounass");

        // Cleanup
        Then.iTeardownMyApp();
    });
});
