import { traceDataUrl, getSVG } from "@cadit-app/potrace-ts";
import fs from "fs";

// Create a 10x10 transparent image with a 2x2 black square at (4,4)
const base64 = "iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAGUlEQVR42mNkYPhfz0AEYBxVSF+FAH08AQX8Y8E1AAAAAElFTkSuQmCC";
const svg = getSVG(traceDataUrl("data:image/png;base64," + base64, { threshold: 128 }), 1);
console.log(svg);
