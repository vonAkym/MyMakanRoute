// The MyMakanRoute mascot (orange map pin with a spoon and fork, from the SRD slides).
// One PNG (assets/mascot.png, 840 x 1040, rendered from assets/mascot.svg) drawn at a fixed
// aspect ratio, so it is never stretched or cropped. The web twin uses web/src/assets/mascot.svg.

import { Image } from "react-native";

export const MASCOT_ASPECT = 420 / 520; // width / height of the artwork
export const mascotSource = require("../../assets/mascot.png");

export default function Mascot({ height = 96, style, onLoadEnd }) {
  return (
    <Image
      source={mascotSource}
      style={[{ width: height * MASCOT_ASPECT, height }, style]}
      resizeMode="contain"
      fadeDuration={0} // Android: no fade, so the hand-off from the native splash is seamless
      onLoadEnd={onLoadEnd}
      accessibilityIgnoresInvertColors
      accessible={false}
    />
  );
}
