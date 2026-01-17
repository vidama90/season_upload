METHOD get_season_stock_summary.
  " Using CDS view to replace the original ABAP logic
  " Input: iv_upload_id
  " Output: et_stock
  
  " Clear return table
  CLEAR et_stock.
  
  " Select from CDS view with parameter
  SELECT * FROM z_c_mda_season_stock_summary( p_uploadid = @iv_upload_id )
    INTO TABLE @DATA(lt_cds_result).
    
  IF sy-subrc = 0.
    " Map CDS view result to output structure
    LOOP AT lt_cds_result INTO DATA(ls_cds_result).
      DATA(ls_stock) = VALUE zmda_season_master_stock_s(
        brand = ls_cds_result-brand
        current_season = ls_cds_result-currentseason
        current_collection = ls_cds_result-currentcollection  
        new_season = ls_cds_result-newseason
        new_collection = ls_cds_result-newcollection
        sum_stock = ls_cds_result-sumstock
        sum_cost = ls_cds_result-sumcost
      ).
      
      APPEND ls_stock TO et_stock.
    ENDLOOP.
  ENDIF.
  
ENDMETHOD.
