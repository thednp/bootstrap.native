import { OriginalEvent } from "@thednp/shorty";
import { BaseOptions } from "./baseComponent.ts";

export interface DropdownOptions extends BaseOptions {
  offset: number;
  display:
    // | string
    "dynamic" | "static";
}

export interface DropdownEvent extends OriginalEvent {
  readonly type:
    // | string
    | "show.bs.dropdown"
    | "shown.bs.dropdown"
    | "hide.bs.dropdown"
    | "hidden.bs.dropdown"
    | "updated.bs.dropdown";
}
