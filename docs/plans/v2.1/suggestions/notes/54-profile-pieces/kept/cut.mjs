import { createRequire } from "node:module";
const require = createRequire("/tmp/claude-0/s/915017191801/scratchpad/wt-54/package.json");
const sharp = require("sharp");
await sharp("/tmp/claude-0/s/915017191801/scratchpad/wt-54/public/covers/authors/apostle-philip.v1.jpg").extract({ left: 66, top: 0, width: 440, height: 440 }).jpeg({ quality: 92 }).toFile("face.jpg");
