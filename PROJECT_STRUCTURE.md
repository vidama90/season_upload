# Project Structure: Material Season Upload (MDA)

## Directory Structure

```
com.atg.mda.seasonupload/
├── README.md                           # Project documentation
├── src/                               # Source code directory
│   ├── ddic/                         # Data Dictionary objects
│   │   └── zmda_seasons_matnr_cds.ddls   # CDS view definition
│   ├── includes/                     # ABAP include files
│   │   └── zmda_seasons_matnr_types.abap # Type definitions and constants
│   └── ztables/                      # Custom table definitions
│       └── zmda_seasons_matnr.tabl.xml   # Table definition (XML format)
└── sql/                              # SQL reference scripts
    └── zmda_seasons_matnr_ddl.sql        # SQL DDL reference
```

## File Descriptions

### Core Table Definition
- **zmda_seasons_matnr.tabl.xml**: Main table definition in SAP XML format
  - Contains complete DD02V and DD03P structures
  - Defines all fields, data types, and table properties
  - Client-dependent table with proper key structure

### ABAP Development Objects
- **zmda_seasons_matnr_types.abap**: ABAP type definitions
  - Structure type for the table
  - Table type for internal processing
  - Constants for status values
  - Comprehensive documentation

### Data Dictionary Extensions
- **zmda_seasons_matnr_cds.ddls**: CDS view for enhanced data access
  - Provides readable status descriptions
  - Optimized for reporting and analytics
  - Includes computed fields for better usability

### Reference Documentation
- **zmda_seasons_matnr_ddl.sql**: SQL reference script
  - Contains sample queries
  - Provides SQL equivalent for documentation
  - Includes analytical query examples

## Development Standards

### Naming Convention
- **Z prefix**: All custom objects start with 'Z'
- **MDA**: Material Data Application identifier
- **Descriptive names**: Clear, self-documenting field names

### Documentation Standards
- **Inline comments**: All ABAP code includes comments
- **Field descriptions**: Every field has meaningful description
- **Status codes**: Documented constants for all status values

### File Organization
- **Logical grouping**: Files organized by object type
- **Clear hierarchy**: Source code separated by functionality
- **Reference materials**: Documentation and examples in dedicated folders

## Usage Guidelines

1. **Import the table definition** using SE11 or ADT
2. **Activate the table** in the target system
3. **Create associated objects** (CDS view, types) as needed
4. **Configure authorizations** for the table access
5. **Test with sample data** before production use

## Related SAP Objects

- **FSH_SEASONS_MAT**: Source table for old season data
- **Standard Fashion Management**: Integration points
- **Upload processing programs**: To be developed separately
- **Batch job programs**: To be developed separately
