const devices = [
  [375, 667, 2], [414, 896, 2], [375, 812, 3], [414, 896, 3],
  [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3],
  [402, 874, 3], [420, 912, 3], [440, 956, 3],
];

export const startupImages = devices.map(([w, h, ratio]) => ({
  url: `/splash/splash-${w * ratio}x${h * ratio}.png`,
  media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`,
}));