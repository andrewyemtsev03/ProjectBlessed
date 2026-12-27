// What goes into which file, and the materials (t: texture set, f: colour factor, r: roughness factor, glass: transmission)
export const FAMILIES={saints:['hooded','praying','book','lamp','key','bell','headless','bearer','weeper','fallen','feet','hooded_b','praying_b','book_b','key_b'].map(n=>'saint_'+n),
 window:['window','glass_fall_a','glass_fall_b','glass_fall_c','glass_fall_d','tracery_fall_a','tracery_fall_b','tracery_fall_c'],
 remains:['stall_a','stall_b','lectern','candle_stand','candle_stand_up','bell','clapper','hymn_board_a','hymn_board_b','chain_hang','chain_heap','censer','book_open','bones_niche','bones_floor'],
 candles:['row_a','row_b','row_c','row_d','row_e','row_sill','row_end','cluster_a','cluster_b','votive_a','votive_b','votive_c','float_a','float_b','float_c','float_d','wax_curtain_a','wax_curtain_b','wax_pool_a','wax_pool_b']};
export const MATERIALS={stone:{f:[.93,.965,.98]},carved:{},wax:{},wick:{t:'horn',f:[.8,.7,.6]},oak:{},iron:{},bronze:{},lead:{},bone:{},
 glass_red:{t:'glass',f:[.55,.010,.014],glass:.92,two:1,ns:.10},glass_blue:{t:'glass',f:[.018,.055,.33],glass:.92,two:1,ns:.10},glass_green:{t:'glass',f:[.018,.26,.055],glass:.92,two:1,ns:.10},glass_amber:{t:'glass',f:[.70,.33,.07],glass:.92,two:1,ns:.10},glass_pale:{t:'glass',f:[.60,.50,.28],glass:.88,two:1,ns:.10}};
