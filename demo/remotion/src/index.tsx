import { Composition, registerRoot } from "remotion";
import { Aiget30s } from "./Aiget30s";

const FPS = 24;

registerRoot(() => (
  <Composition
    id="Aiget30s"
    component={Aiget30s}
    durationInFrames={30 * FPS}
    fps={FPS}
    width={1080}
    height={1920}
  />
));
