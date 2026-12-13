# Spatial Homeostat V3
Run `python3 -m http.server 8003` in this folder and open http://localhost:8003. No dependencies.

Learning Lab: drag or rotate your chair, submit once per occupant, and observe the six-dimensional memory and automatic adaptation. New group uses current memory. The comparison is always visible and uses the same deterministic candidate sequence. Fast learning defaults to EMA 0.35; cumulative mode recomputes the average of recorded observations plus a neutral prior on the next submission. Memory influence controls layout scoring independently.

Design Application: select one of three test lounges, set occupants and influence, and generate paired layouts. Only relational preferences transfer; original coordinate heatmap does not. Metrics are geometric proxies, not measured satisfaction. The search is heuristic, not globally optimal; animation paths are not collision checked. Maps are schematic, not building-code verified. V3 uses a separate localStorage key.

Checks: Node syntax, valid layouts for 2–8 occupants on all four maps, EMA and deterministic zero-influence baseline. Browser interaction remains to be tested.
