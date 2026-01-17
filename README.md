# Season Upload Application

## Overview
The Season Upload Application is a comprehensive SAP Fiori application designed to handle Excel file uploads for material season data updates. The application supports department-specific templates and validation rules for ATI, Ounass, and Beauty departments.

This application provides an integrated solution for:
- Department-specific Excel template downloads
- File upload with comprehensive validation (10MB limit)
- Real-time Excel content validation
- Backend integration via SAP file upload service
- Complete audit trail and error handling

## ZMDA_SEASONS_MATNR Backend Table
The `ZMDA_SEASONS_MATNR` table is designed to store material season data for upload processing and batch job status tracking in SAP systems. This table serves as a staging area for season update operations on materials.

## Table Structure

### Key Fields
| Field Name | Data Type | Length | Description |
|------------|-----------|--------|-------------|
| CLIENT | mandt | 3 | Client (system managed) |
| UPLOAD_ID | abap.char | 10 | Unique upload identifier |
| MATNR | abap.char | 40 | Material number |

### Old Season Data Fields (from FSH_SEASONS_MAT)
| Field Name | Data Type | Length | Description |
|------------|-----------|--------|-------------|
| FSH_SEASON_YEAR_OLD | abap.char | 4 | Old Season Year |
| FSH_SEASON_OLD | abap.char | 10 | Old Season |
| FSH_COLLECTION_OLD | abap.char | 10 | Old Collection |
| FSH_THEME_OLD | abap.char | 10 | Old Theme |

### New Season Data Fields (from Upload File)
| Field Name | Data Type | Length | Description |
|------------|-----------|--------|-------------|
| FSH_SEASON_YEAR | abap.char | 4 | New Season Year |
| FSH_SEASON | abap.char | 10 | New Season |
| FSH_COLLECTION | abap.char | 10 | New Collection |
| FSH_THEME | abap.char | 10 | New Theme |

### Upload Information Fields
| Field Name | Data Type | Length | Description |
|------------|-----------|--------|-------------|
| SEAS_DEPT | abap.char | 20 | Department |
| UPLOAD_DATE | dats | 8 | Upload Date |
| UPDATE_TIME | tims | 6 | Upload Time |
| USER_ID | abap.char | 6 | User ID who performed the upload |

### Status Tracking Fields
| Field Name | Data Type | Length | Description |
|------------|-----------|--------|-------------|
| PROC_STATUS | abap.char | 1 | Processing Status |
| SEASON_UPDATE_STATUS | abap.char | 1 | Season Update Status |
| SEASON_UPDATE_DATE | dats | 8 | Season Update Date |
| SEASON_UPDATE_TIME | abap.char | 10 | Season Update Time |

### Audit Fields (Standard SAP)
| Field Name | Data Type | Description |
|------------|-----------|-------------|
| CREATED_BY | abp_creation_user | User who created the record |
| CREATED_DATE | abp_creation_tstmpl | Timestamp when record was created |
| LAST_CHANGED_BY | abp_locinst_lastchange_user | User who last changed the record |
| LAST_CHANGED_AT | abp_locinst_lastchange_tstmpl | Timestamp of last change |
| LOCAL_LAST_CHANGED_AT | abp_lastchange_tstmpl | Local timestamp of last change |

## Field Aliases in Z_R_MDA_Material_Season

The root CDS view `Z_R_MDA_Material_Season` provides meaningful aliases for database fields:

| Database Field | Alias | Description |
|----------------|-------|-------------|
| client | Client | System client |
| upload_id | UploadId | Upload identifier |
| matnr | MaterialNumber | Material number |
| fsh_season_year_old | OldSeasonYear | Previous season year |
| fsh_season_old | OldSeason | Previous season |
| fsh_collection_old | OldCollection | Previous collection |
| fsh_theme_old | OldTheme | Previous theme |
| fsh_season_year | NewSeasonYear | New season year |
| fsh_season | NewSeason | New season |
| fsh_collection | NewCollection | New collection |
| fsh_theme | NewTheme | New theme |
| seas_dept | Department | Department |
| upload_date | UploadDate | Upload date |
| update_time | UploadTime | Upload time |
| user_id | UserId | User identifier |
| proc_status | ProcessingStatus | Processing status code |
| season_update_status | SeasonUpdateStatus | Season update status code |
| season_update_date | SeasonUpdateDate | Season update date |
| season_update_time | SeasonUpdateTime | Season update time |
| created_by | CreatedBy | Record creator |
| created_date | CreatedDate | Creation timestamp |
| last_changed_by | LastChangedBy | Last modifier |
| last_changed_at | LastChangedAt | Last change timestamp |
| local_last_changed_at | LocalLastChangedAt | Local change timestamp |

### Calculated Fields (Additional)
| Field | Description |
|-------|-------------|
| ProcessingStatusText | Human-readable processing status |
| SeasonUpdateStatusText | Human-readable season update status |
| UploadTiming | Relative upload timing (Today, Yesterday, etc.) |
| HasSeasonChange | Indicator if season data has changed |
| OverallStatus | Combined processing status |

## Status Values

### Processing Status (PROC_STATUS)
- `I` - Initial
- `P` - Processing
- `S` - Success
- `E` - Error

### Season Update Status (SEASON_UPDATE_STATUS)
- `P` - Pending
- `U` - Updated
- `F` - Failed

## Usage

This table is used in the following scenarios:

1. **Upload Processing**: Store uploaded material season data before processing
2. **Batch Job Tracking**: Track the status of season update operations
3. **Audit Trail**: Maintain history of season changes for materials
4. **Error Handling**: Store failed records for reprocessing

## Related Objects

### Core Objects
- **Table Definition**: `zmda_seasons_matnr` - Modern ABAP CDS table definition
- **Root View**: `Z_R_MDA_Material_Season` - Root CDS view with business logic and aliases
- **Consumption View**: `Z_C_MDA_Material_Season` - Projection view for UI consumption
- **Metadata Extension**: `Z_C_MDA_Material_Season.ddlx` - UI annotations and field arrangements

### RAP Framework Objects
- **Behavior Definition**: `zbp_r_mda_material_season` - RAP behavior for CRUD operations
- **Behavior Implementation**: `zbp_r_mda_material_season` - Business logic implementation
- **Service Definition**: `Z_SD_MDA_Material_Season` - OData service definition
- **Service Binding**: `Z_SB_MDA_Material_Season` - OData service binding

### Legacy Objects  
- **Original View**: `ZMDA_SEASONS_MATNR_V` - Original view entity with status descriptions
- **Type Definition**: `zmda_seasons_matnr_types.abap` - Contains ABAP types and constants
- **Upload Program**: `ZMDA_SEASONS_UPLOAD` - File upload functionality
- **Maintenance Program**: `ZMDA_SEASONS_MAINT` - Table maintenance with ALV
- **Batch Program**: `ZMDA_SEASONS_BATCH` - Batch processing for season updates

## Technical Notes

- The table uses client-dependent storage (CLIDEP = X)
- Primary key consists of CLIENT, UPLOAD_ID, and MATNR
- Date fields use SAP standard DATS format (YYYYMMDD)
- Time fields use SAP standard TIMS format (HHMMSS)
- All character fields are left-aligned with trailing spaces

## Installation

1. Create the table using SE11 or ADT
2. Activate the table definition
3. Create associated CDS view and type definitions
4. Configure appropriate authorizations

## Dependencies

- Standard SAP Fashion Management tables (FSH_SEASONS_MAT)
- SAP Fashion Management authorization objects
- Standard SAP data types (MANDT, DATS, TIMS)

---

# Excel Upload Application Features

## Application Features

### 1. Department Parameter Handling
- Receives department parameter from Fiori Launchpad tile via URL
- Supports three departments: ATI, Ounass, Beauty
- Validates department parameter on application initialization
- Example URL: `#SeasonUpload?department=ATI`

### 2. Template Management
- Department-specific Excel templates embedded as base64 in TemplateService
- Templates available:
  - `ATI_Fashion.xlsx` for ATI department
  - `Ounass_Fashion.xlsx` for Ounass department  
  - `Beauty.xlsx` for Beauty department
- One-click template download functionality with proper MIME types
- No deployment issues with binary files - templates always available

### 3. File Upload with Comprehensive Validation
- **File Size Limit**: Maximum 10 MB per upload
- **Supported Formats**: .xlsx, .xls Excel files only
- **Real-time Validation**: File size and type checking before upload
- **Custom Excel Content Validation**: Department-specific business rules
- **Progress Indicators**: Visual feedback during upload and validation

### 4. Department-Specific Validation Rules

#### ATI Department
- **Required Fields**: Material, OldSeason, NewSeason, Brand, Category
- **Season Format**: `SS24`, `AW24` (SS/AW + 2 digits)
- **Business Rules**: Brand and Category validation against master data

#### Ounass Department  
- **Required Fields**: Material, OldSeason, NewSeason, Designer, Collection
- **Season Format**: `S2024`, `W2024` (S/W + 4 digits)
- **Business Rules**: Designer and Collection code validation

#### Beauty Department
- **Required Fields**: Material, OldSeason, NewSeason, Brand, Type
- **Season Format**: `SP24`, `SU24`, `AU24`, `WI24` (SP/SU/AU/WI + 2 digits)
- **Business Rules**: Beauty-specific brand and type validation

### 5. Backend Integration
- **File Upload Service**: `/sap/opu/odata/sap/Z_UI_CA_FILEUPLOAD_O2/`
- **Data Processing**: Creates entries in ZMDA_SEASONS_MATNR table
- **Error Handling**: Comprehensive error reporting with retry capability
- **Audit Trail**: Complete logging of upload activities

## Application Architecture

```
seasonupload/webapp/
├── controller/
│   └── SeasonUpload.controller.js      # Main application logic
├── view/
│   ├── SeasonUpload.view.xml           # Upload interface
│   └── fragments/
│       └── FileUploadDialog.fragment.xml
├── utils/
│   ├── ExcelHelper.js                  # Excel validation utility
│   └── TemplateConverter.js            # Base64 conversion utility
├── css/
│   └── style.css                       # Custom styling
├── service/
│   └── TemplateService.js              # Base64 embedded templates
├── test/                              # Comprehensive test suite
└── i18n/                              # Internationalization
```

## Usage Workflow

### 1. Application Launch
```
Fiori Launchpad Tile → Department Parameter → Application Start
```

### 2. Template Download
```
Department Detection → Template Selection → Download Excel Template
```

### 3. File Upload Process
```
File Selection → Format Validation → Size Check → Excel Content Validation → Backend Submission
```

## Technical Implementation

### Route Configuration
```javascript
{
  "pattern": ":?query:",
  "target": "TargetSeasonUpload"
}
```

### Department Parameter Extraction
```javascript
onRouteMatched(oEvent) {
    const oArgs = oEvent.getParameter("arguments");
    const oQuery = oArgs["?query"] || {};
    const sDepartment = oQuery.department;
    this.validateAndSetDepartment(sDepartment);
}
```

### File Upload Service Integration
```javascript
uploadFileToService(oFile) {
    const oFormData = new FormData();
    oFormData.append("file", oFile);
    oFormData.append("department", this.getDepartment());
    oFormData.append("uploadType", "SEASON_UPLOAD");
    // jQuery.ajax call to file upload service
}
```

## Error Handling Matrix

| Error Type | Validation Point | User Action |
|------------|------------------|-------------|
| File Size > 10MB | Client-side | Select smaller file |
| Invalid File Type | Client-side | Use .xlsx/.xls format |
| Missing Required Fields | Excel Validation | Complete mandatory columns |
| Invalid Season Format | Department Rules | Follow format guidelines |
| Backend Service Error | Server Response | Retry or contact admin |

## Testing Strategy

### Unit Tests
- Controller method validation
- Excel helper utility functions
- Department parameter handling

### Integration Tests (OPA5)
- End-to-end upload workflow
- Error scenario handling
- Multi-department testing

### Performance Tests
- Large file upload (up to 10MB)
- Concurrent user scenarios
- Memory usage optimization

## Deployment Configuration

### Manifest.json Key Settings
```json
{
  "sap.ui5": {
    "dependencies": {
      "libs": {
        "sap.ui.unified": {}
      }
    }
  },
  "dataSources": {
    "fileUploadService": {
      "uri": "/sap/opu/odata/sap/Z_UI_CA_FILEUPLOAD_O2/"
    }
  }
}
```

## Security Considerations
- File type restriction prevents malicious uploads
- File size limits protect against DoS attacks
- Department parameter validation prevents unauthorized access
- Backend service authentication and authorization
- Input sanitization for all user data

## Performance Optimization
- Client-side validation reduces server load
- Progressive file upload with chunking for large files
- Efficient error display with pagination
- Lazy loading of validation results
- Optimized Excel parsing algorithms

## Version History

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0 | 09/09/2025 | System | Initial table creation |
| 2.0 | 09/10/2025 | System | Excel upload application implementation |
