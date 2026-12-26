import { circle, line, GOLD, WIDTH } from './poster.js';

export const FOREST = '#102f2b';
export const NAVY = '#102d43';

function shape(ctx, color, path) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(path));
}

// The two small landscapes share the same horizon and fade into the title's ink.
function sky(ctx, top, horizon, sunX, sunY, disk) {
  const sky = ctx.createLinearGradient(0, 0, 0, 244);
  sky.addColorStop(0, top);
  sky.addColorStop(1, horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(560, 0, WIDTH, 330);
  for (const radius of [103, 83, 65]) circle(ctx, sunX, sunY, radius, '#fff4c315');
  circle(ctx, sunX, sunY, 52, disk);
  for (let i = 0; i < 40; i++) {
    const x = 710 + (i * 193) % 731;
    const y = 8 + (i * 127) % 103;
    circle(ctx, x, y, 0.6 + i % 3 * 0.35, '#fffae4b0');
  }
  shape(ctx, '#fff1c640', 'M729 118 l136 -4 17 -5 37 4 50 5Z M1134 78 l90 -4 47 -7 15 4 30 1 22 4 74 2Z M875 149 l93 -5 36 -6 27 4 93 7Z');
}

function fade(ctx, ink) {
  const shade = ctx.createLinearGradient(560, 0, 953, 0);
  shade.addColorStop(0, ink);
  shade.addColorStop(.3, ink + 'f5');
  shade.addColorStop(1, ink + '00');
  ctx.fillStyle = shade;
  ctx.fillRect(560, 0, 400, 330);
}

const pine = new Path2D('M0 0 L-5 19 -2 18 -10 34 -5 32 -14 49 -8 46 -19 65 -10 62 -22 82 -2 78 -2 100 2 100 2 78 21 82 10 61 17 63 7 45 14 48 4 30 9 33 2 17 5 19Z');
function tree(ctx, x, y, height) {
  ctx.save();
  ctx.translate(x, y - height);
  ctx.scale(height / 100, height / 100);
  ctx.fill(pine);
  ctx.restore();
}

export function mountains(ctx) {
  sky(ctx, '#34635c', '#f2d096', 1083, 124, '#ffd481');
  shape(ctx, '#769181', 'M560 249 L814 148 842 161 901 141 962 177 1012 150 1072 171 1132 144 1281 162 1394 80 1440 114 V330 H560Z');
  shape(ctx, '#446b61', 'M730 268 L943 112 960 123 973 120 1000 151 1034 172 1060 197 1134 129 1154 122 1202 67 1222 83 1234 80 1301 147 1331 137 1440 205 V330 H730Z');
  shape(ctx, '#b3c4a4', 'M747 262 L943 112 919 157 932 153 891 199 921 183 862 233Z M985 257 L1134 129 1154 122 1202 67 1170 132 1182 126 1114 201 1123 169 1070 218Z');
  shape(ctx, '#fff1ce', 'M894 148 L943 112 960 123 973 120 1000 151 971 132 958 137 942 124 929 150 924 135Z M1088 171 L1134 129 1154 122 1202 67 1222 83 1234 80 1284 130 1242 104 1257 127 1210 92 1216 113 1200 85 1167 148 1171 128 1147 146 1151 134Z');
  shape(ctx, '#29584e', 'M752 193 L812 166 896 206 921 201 978 229 1002 216 1091 253 1195 180 1245 158 1260 168 1351 121 1440 142 V330 H752Z');
  shape(ctx, '#608775', 'M810 274 Q954 229 1085 241 L1273 229 1254 302 902 310Z');
  shape(ctx, '#dfc991', 'M1023 243 L1149 239 1085 249 Q1059 253 1114 264 Q1171 278 1042 305 L923 309 Q1145 272 1061 261 Q1015 251 1082 243Z');
  shape(ctx, '#18473e', 'M620 228 Q775 169 902 232 T1059 278 L936 330 H620Z M1079 298 Q1152 221 1279 202 L1440 137 V330 H1010Z');
  for (let i = 0; i < 80; i++) {
    const x = 1150 + i * 4;
    tree(ctx, x, 272 - (x - 1150) * .35, 35 + (i * 29) % 35);
  }
  shape(ctx, FOREST, 'M560 211 C726 193 909 316 1053 307 Q1232 270 1440 222 V330 H560Z');
  for (let i = 0; i < 75; i++) {
    const x = 680 + i * 11;
    tree(ctx, x, 335 - Math.abs(x - 1030) * .16, 35 + (i * 37) % 54);
  }
  for (const [x, h] of [[790, 121], [838, 86], [1287, 137], [1350, 179], [1401, 223], [1441, 141]]) {
    tree(ctx, x, 308, h);
  }
  fade(ctx, FOREST);
}

export function coast(ctx) {
  sky(ctx, '#20496b', '#e9ad86', 981, 153, '#ffdc9a');
  shape(ctx, '#596e83', 'M600 129 L813 162 837 177 868 178 925 203 1033 221 1180 220 1440 175 V330 H600Z');
  shape(ctx, '#305873', 'M600 160 L822 200 899 214 944 236 1440 220 V330 H600Z');
  ctx.fillStyle = '#42728a';
  ctx.fillRect(600, 232, 840, 98);
  for (let i = 0; i < 65; i++) {
    const x = 761 + i * 83 % 643;
    const y = 235 + i * 17 % 89;
    line(ctx, x, y, x + i % 38 + 19, y, '#a1c6cd70', 1.4);
    if (i < 23) line(ctx, 944 + i * 17 % 56, 233 + i * 2.5, 1002 + i * 13 % 41, 233 + i * 2.5, '#ffda92b0', 1.8);
  }
  const beam = ctx.createLinearGradient(735, 0, 1203, 0);
  beam.addColorStop(0, '#ffdf9800');
  beam.addColorStop(1, '#ffdf985e');
  shape(ctx, beam, 'M1203 92 L735 0 735 90 1203 99Z');
  shape(ctx, '#fff0c5', 'M1174 222 L1191 113 H1214 L1230 222Z');
  shape(ctx, '#d66c48', 'M1184 158 L1188 136 1217 136 1220 158Z M1179 192 L1182 171 1222 171 1226 192Z');
  shape(ctx, '#17354c50', 'M1204 114 H1214 L1230 222 H1209Z');
  shape(ctx, NAVY, 'M1184 103 H1221 L1215 115 H1190Z M1186 89 L1202 76 1219 89Z M1189 89 H1216 V104 H1189Z M1197 197 H1206 V221 H1197Z M1199 123 H1205 V131 H1199Z M1201 70 H1204 V81 H1201Z');
  ctx.fillStyle = GOLD;
  ctx.fillRect(1193, 91, 9, 11);
  ctx.fillRect(1205, 91, 7, 11);
  shape(ctx, '#213e54', 'M976 323 L1065 276 1129 255 1150 221 1210 211 1243 222 1349 194 1440 181 V330 H976Z');
  shape(ctx, '#b88262', 'M1059 280 L1129 255 1150 221 1210 211 1243 222 1164 229 1142 255 1178 245 1118 280 1132 267Z M1251 239 L1313 202 1374 191 1318 215 1296 243 1308 218Z');
  shape(ctx, NAVY, 'M560 183 L778 214 827 251 917 269 928 282 1001 308 1072 301 1135 291 1221 259 1287 266 1352 229 1440 226 V330 H560Z');
  for (const [x, y, scale] of [[1062, 96, 1], [1108, 73, .7], [1088, 118, .5]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    shape(ctx, NAVY, 'M-18 -4 Q-9 -6 0 0 Q9 -9 19 -8 Q7 -5 0 5 Q-6 -1 -18 -4');
    ctx.restore();
  }
  fade(ctx, NAVY);
}
