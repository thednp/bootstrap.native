import getTipTemplate from "./getTipTemplate.ts";
import tooltipString from "../strings/tooltipString.ts";
import { TooltipOptions } from "../interface/tooltip.ts";

const tooltipDefaults: TooltipOptions = {
  template: getTipTemplate(tooltipString),
  title: "",
  customClass: "",
  trigger: "hover focus",
  placement: "top",
  sanitizeFn: undefined,
  animation: true,
  delay: 200,
  container: document.body,
  content: "",
  dismissible: false,
  btnClose: "",
};
export default tooltipDefaults;
