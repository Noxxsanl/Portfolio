import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Client components are rendered on the server too; only register the plugin in the browser.
if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
