# App icon

The MyMakanRoute app icon: the mascot from the SRD slides above the "MyMakanRoute" wordmark
("Makan" in orange), on the app background `#0b0b0b` with a soft orange glow.

| Source (1024 x 1024) | Used for |
| --- | --- |
| `icon.svg` | iPhone and web home screen (`web/public/apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) and the mobile app icon (`mobile/assets/icon.png`) |
| `maskable.svg` | Android home screen for the web app (`web/public/icon-maskable-512.png`): everything sits inside the central circle that Android may crop to |
| `adaptive-foreground.svg` | Android adaptive icon for the mobile app (`mobile/assets/adaptive-icon.png`, transparent, background colour set in `app.json`) |

The text uses the Poppins Bold font, so render the SVGs on a computer that has Poppins installed,
for example `rsvg-convert -w 1024 -h 1024 icon.svg -o icon.png`.
