# Build me a reactive UI to monitor data basded on postgresql database

## Provide an option to add company logo and application title.
## Building UI sections

### Provide a YAML based configuration to build UI sections including following features.

- Section Name
- Section Type
- Section Query
- Section Refresh Interval
- Section Columns count 
- Section Columns names
- Section Columns data types
- Section Columns order 

### Based on the sql query select clause, user should be able to select the columns to be shown in the UI and the order of the columns should be based on the order of the columns in the select clause. User should be able to view the data as a graph or a table based on the section type.

## Refreshing individual sections based on set refresh interval

### User should be able to set the refresh interval for each section. The refresh interval should be based on the section refresh interval.

## Provide capability to monitor the overall health of AWS aurora cluster and individual aurora instances automatically. Below items within aurora cluster should be monitored automatically and manually.

- Aurora Cluster Health
- Aurora Instance Health
- Aurora CPU Usage
- Aurora Memory Usage
- Aurora Cluster Parameters
- Aurora Instance Parameters
- Aurora Cluster Events
- Aurora Instance Events
- Aurora Cluster Logs
- Aurora Instance Logs
- Aurora Cluster Metrics
- Aurora Instance Metrics
- Aurora Cluster Alerts
- Aurora Instance Alerts
- Aurora Cluster Notifications
- Aurora Instance Notifications
- Aurora postgres tables health 
- Aurora postgres tables performance    
- Aurora postgres tables locks
- Aurora postgres tables indexes
- Aurora postgres tables statistics
- Aurora postgres invalid objects
- Aurora postgres tablespace    

### Display important information in the UI based on the selected section.
### Provide capability to view below details as a link and open a popup to view the details.

- Aurora Cluster Configuration
- Aurora Instance Configuration

## Provide user capablity to select AWS accounts and regions to monitor in dropdowns and text fields.