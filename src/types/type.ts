export interface FilterState {
  selected?: string[];
  mode?: "range" | "compare";
  operator?: "lt" | "eq" | "gt";
  singleDate?: string;
  from?: string;
  to?: string;
}
