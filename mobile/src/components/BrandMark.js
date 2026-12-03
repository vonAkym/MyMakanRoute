// Circle "M" mark + wordmark, like BrandMark.jsx on the web.

import { View } from "react-native";
import { s, Txt } from "./ui";

// Circle "M" mark + wordmark, like BrandMark on the web.
export default function BrandMark({ size = 34, wordmark = true }) {
  return (
    <View style={s.row}>
      <View style={[s.mark, { width: size, height: size, borderRadius: size / 2 }]}>
        <Txt weight="medium" style={{ fontSize: size * 0.5, lineHeight: size * 0.62 }}>
          M
        </Txt>
      </View>
      {wordmark && (
        <Txt weight="medium" style={s.wordmark}>
          MYMAKANROUTE
        </Txt>
      )}
    </View>
  );
}
