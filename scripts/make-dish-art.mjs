import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public", "dishes");

const PALETTES = {
  breakfast: ["#f7e8c3", "#eed49b"],
  meals: ["#f6ddc3", "#eec5a2"],
  snacks: ["#f6d2c3", "#eeb5a2"],
  drinks: ["#d9e9de", "#c2dbcf"],
  desserts: ["#f3ddcf", "#ecc7b6"],
};

function frame(background, art) {
  const [a, b] = PALETTES[background];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/>
      <stop offset="1" stop-color="${b}"/>
    </linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f4f6f4"/>
      <stop offset="0.45" stop-color="#cfd7d1"/>
      <stop offset="0.7" stop-color="#eef1ee"/>
      <stop offset="1" stop-color="#b8c3bb"/>
    </linearGradient>
    <filter id="plate" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#17211c" flood-opacity="0.2"/>
    </filter>
    <filter id="lift" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#17211c" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <circle cx="672" cy="86" r="180" fill="#ffffff" opacity="0.2"/>
  <circle cx="96" cy="556" r="150" fill="#ffffff" opacity="0.14"/>
  <circle cx="718" cy="552" r="70" fill="#ffffff" opacity="0.1"/>
  <ellipse cx="400" cy="446" rx="272" ry="96" fill="#17211c" opacity="0.08"/>
  <circle cx="400" cy="312" r="218" fill="#ffffff" filter="url(#plate)"/>
  <circle cx="400" cy="312" r="197" fill="none" stroke="#17211c" stroke-opacity="0.07" stroke-width="3"/>
  ${art}
</svg>`;
}

function bowl(cx, cy, r, outer, inner, rim = "rgba(23,33,28,0.08)") {
  return `<g filter="url(#lift)">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${outer}"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 8}" fill="${inner}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${rim}" stroke-width="3"/>
  </g>`;
}

function steam(x, y, scale = 1, color = "#ffffff", opacity = 0.6) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="7" stroke-linecap="round">
    <path d="M0 30 C -16 12, 16 -2, 0 -22"/>
    <path d="M28 26 C 12 8, 44 -6, 28 -30"/>
  </g>`;
}

const arts = {
  "idli.jpg": frame(
    "breakfast",
    `<g>
      <ellipse cx="320" cy="392" rx="86" ry="20" fill="#d9c9a5" opacity="0.55"/>
      <ellipse cx="486" cy="392" rx="86" ry="20" fill="#d9c9a5" opacity="0.55"/>
      <ellipse cx="404" cy="272" rx="86" ry="20" fill="#d9c9a5" opacity="0.5"/>
      <g filter="url(#lift)">
        <ellipse cx="318" cy="330" rx="78" ry="58" fill="#fdfaf1"/>
        <ellipse cx="487" cy="330" rx="78" ry="58" fill="#fdfaf1"/>
        <ellipse cx="402" cy="230" rx="78" ry="58" fill="#fdfaf1"/>
      </g>
      <ellipse cx="318" cy="316" rx="52" ry="30" fill="#ffffff" opacity="0.75"/>
      <ellipse cx="487" cy="316" rx="52" ry="30" fill="#ffffff" opacity="0.75"/>
      <ellipse cx="402" cy="216" rx="52" ry="30" fill="#ffffff" opacity="0.75"/>
      ${bowl(196, 408, 62, "#3f342a", "#b56a31", "rgba(255,255,255,0.25)")}
      ${bowl(612, 408, 54, "#e8efe6", "#6f9a5a", "rgba(23,33,28,0.1)")}
      <g fill="#d9a94f">
        <circle cx="600" cy="392" r="3"/><circle cx="622" cy="404" r="3"/>
        <circle cx="606" cy="418" r="3"/>
      </g>
    </g>`,
  ),
  "masala-dosa.jpg": frame(
    "breakfast",
    `<g>
      <ellipse cx="400" cy="414" rx="212" ry="34" fill="#c99a4c" opacity="0.35"/>
      <g filter="url(#lift)">
        <path d="M246 404 Q276 226 524 214 Q548 314 482 414 Z" fill="#e0a33c"/>
        <path d="M270 396 Q300 244 506 232 Q520 308 466 396 Z" fill="#efc268"/>
        <path d="M286 386 Q316 260 484 248 Q492 302 448 386 Z" fill="#f6d995" opacity="0.8"/>
      </g>
      <g fill="#b8742e" opacity="0.5">
        <circle cx="342" cy="330" r="5"/><circle cx="408" cy="300" r="4"/>
        <circle cx="370" cy="366" r="4"/><circle cx="452" cy="330" r="5"/>
      </g>
      ${bowl(620, 420, 62, "#e9efdf", "#c58a3a", "rgba(23,33,28,0.1)")}
      <g fill="#8a5a22">
        <circle cx="606" cy="408" r="7"/><circle cx="632" cy="414" r="6"/>
        <circle cx="618" cy="434" r="6"/>
      </g>
      ${bowl(188, 424, 48, "#e9efdf", "#5c8a4a", "rgba(23,33,28,0.1)")}
    </g>`,
  ),
  "poori-masala.jpg": frame(
    "breakfast",
    `<g>
      <ellipse cx="400" cy="420" rx="196" ry="30" fill="#c99a4c" opacity="0.3"/>
      <g filter="url(#lift)">
        <circle cx="336" cy="306" r="96" fill="#e5ac4a"/>
        <circle cx="336" cy="306" r="80" fill="#f2c66d"/>
        <circle cx="306" cy="276" r="26" fill="#f9dd9c" opacity="0.75"/>
        <circle cx="476" cy="352" r="78" fill="#e5ac4a"/>
        <circle cx="476" cy="352" r="63" fill="#f2c66d"/>
        <circle cx="454" cy="330" r="20" fill="#f9dd9c" opacity="0.75"/>
      </g>
      ${bowl(608, 404, 66, "#e9efdf", "#b8752e", "rgba(23,33,28,0.1)")}
      <g fill="#8a5a22">
        <circle cx="590" cy="394" r="7"/><circle cx="618" cy="400" r="6"/>
        <circle cx="604" cy="420" r="6"/><circle cx="626" cy="424" r="4"/>
      </g>
      <g fill="#3f6d33">
        <ellipse cx="196" cy="378" rx="26" ry="9" transform="rotate(-24 196 378)"/>
        <ellipse cx="178" cy="398" rx="22" ry="8" transform="rotate(-10 178 398)"/>
      </g>
    </g>`,
  ),
  "medu-vada.jpg": frame(
    "breakfast",
    `<g>
      <ellipse cx="400" cy="416" rx="180" ry="28" fill="#a3702f" opacity="0.28"/>
      <g filter="url(#lift)">
        <circle cx="336" cy="318" r="88" fill="#9a5f2e"/>
        <circle cx="336" cy="318" r="72" fill="#c1874b"/>
        <circle cx="336" cy="318" r="26" fill="#f6ead6"/>
        <circle cx="484" cy="368" r="70" fill="#9a5f2e"/>
        <circle cx="484" cy="368" r="56" fill="#c1874b"/>
        <circle cx="484" cy="368" r="20" fill="#f6ead6"/>
      </g>
      <g fill="#6f4220" opacity="0.5">
        <circle cx="300" cy="286" r="4"/><circle cx="362" cy="300" r="3"/>
        <circle cx="458" cy="342" r="4"/><circle cx="504" cy="376" r="3"/>
      </g>
      ${bowl(196, 414, 52, "#e9efdf", "#5c8a4a", "rgba(23,33,28,0.1)")}
      ${bowl(608, 430, 46, "#3f342a", "#b56a31", "rgba(255,255,255,0.2)")}
    </g>`,
  ),
  "veg-meals.jpg": frame(
    "meals",
    `<g>
      <ellipse cx="400" cy="330" rx="260" ry="180" fill="#356b3f" opacity="0.9"/>
      <ellipse cx="400" cy="330" rx="250" ry="172" fill="#3f7a48"/>
      <ellipse cx="400" cy="330" rx="232" ry="156" fill="none" stroke="#2e5c36" stroke-width="4"/>
      <g filter="url(#lift)">
        <circle cx="310" cy="306" r="94" fill="#fbf7ea"/>
        <circle cx="310" cy="306" r="76" fill="#ffffff"/>
      </g>
      <g fill="#e8e1cd">
        <circle cx="280" cy="286" r="4"/><circle cx="318" cy="276" r="3"/>
        <circle cx="344" cy="300" r="4"/><circle cx="292" cy="320" r="3"/>
        <circle cx="326" cy="336" r="4"/>
      </g>
      ${bowl(496, 240, 52, "#fbf7ea", "#c86a2a", "rgba(23,33,28,0.1)")}
      ${bowl(534, 350, 46, "#fbf7ea", "#a8412f", "rgba(23,33,28,0.1)")}
      ${bowl(456, 410, 50, "#fbf7ea", "#54823f", "rgba(23,33,28,0.1)")}
      ${bowl(620, 302, 44, "#fbf7ea", "#f0d8a4", "rgba(23,33,28,0.1)")}
      <g fill="#f8f2de">
        <circle cx="612" cy="290" r="3"/><circle cx="628" cy="308" r="3"/>
        <circle cx="600" cy="312" r="3"/>
      </g>
    </g>`,
  ),
  "chicken-biryani.jpg": frame(
    "meals",
    `<g>
      <ellipse cx="376" cy="394" rx="188" ry="32" fill="#a35a24" opacity="0.3"/>
      <g filter="url(#lift)">
        <ellipse cx="372" cy="328" rx="160" ry="112" fill="#d98c33"/>
        <ellipse cx="372" cy="310" rx="140" ry="92" fill="#eab155"/>
        <ellipse cx="354" cy="290" rx="104" ry="64" fill="#f4ce82"/>
      </g>
      <g fill="#f8e3b4">
        <ellipse cx="296" cy="304" rx="14" ry="6" transform="rotate(-18 296 304)"/>
        <ellipse cx="336" cy="268" rx="12" ry="5" transform="rotate(12 336 268)"/>
        <ellipse cx="390" cy="286" rx="14" ry="5" transform="rotate(-8 390 286)"/>
        <ellipse cx="424" cy="324" rx="12" ry="5" transform="rotate(20 424 324)"/>
        <ellipse cx="318" cy="340" rx="13" ry="5" transform="rotate(-4 318 340)"/>
        <ellipse cx="368" cy="330" rx="11" ry="5" transform="rotate(14 368 330)"/>
      </g>
      <g filter="url(#lift)">
        <path d="M430 286 Q488 254 522 296 Q536 350 486 366 Q442 360 430 320 Z" fill="#8f4a22"/>
        <path d="M450 292 Q492 276 512 306 Q516 336 486 344 Q456 340 448 316 Z" fill="#b56a34"/>
        <path d="M512 290 Q540 302 542 326" fill="none" stroke="#f2ddb8" stroke-width="10" stroke-linecap="round"/>
      </g>
      ${bowl(600, 424, 58, "#fbf7ea", "#f6f0e2", "rgba(23,33,28,0.1)")}
      <g fill="#54823f">
        <circle cx="586" cy="412" r="4"/><circle cx="612" cy="420" r="3"/>
        <circle cx="596" cy="434" r="3"/>
      </g>
    </g>`,
  ),
  "veg-fried-rice.jpg": frame(
    "meals",
    `<g>
      <ellipse cx="400" cy="396" rx="186" ry="30" fill="#a3782f" opacity="0.26"/>
      <g filter="url(#lift)">
        <ellipse cx="400" cy="330" rx="168" ry="106" fill="#e3b95a"/>
        <ellipse cx="386" cy="308" rx="146" ry="84" fill="#f0d077"/>
        <ellipse cx="366" cy="292" rx="104" ry="56" fill="#f7de96"/>
      </g>
      <g>
        <circle cx="300" cy="292" r="7" fill="#4f7d3b"/>
        <circle cx="344" cy="270" r="6" fill="#d98c33"/>
        <circle cx="402" cy="282" r="7" fill="#4f7d3b"/>
        <circle cx="448" cy="312" r="6" fill="#d98c33"/>
        <circle cx="330" cy="328" r="6" fill="#4f7d3b"/>
        <circle cx="386" cy="338" r="7" fill="#d98c33"/>
        <circle cx="466" cy="272" r="5" fill="#4f7d3b"/>
        <circle cx="280" cy="330" r="5" fill="#d98c33"/>
      </g>
      <g stroke="#3f6d33" stroke-width="6" stroke-linecap="round">
        <path d="M494 352 l22 -18"/>
        <path d="M310 350 l20 -12"/>
      </g>
      ${bowl(636, 408, 44, "#e9efdf", "#c86a2a", "rgba(23,33,28,0.1)")}
    </g>`,
  ),
  "curd-rice.jpg": frame(
    "meals",
    `<g>
      <ellipse cx="400" cy="400" rx="170" ry="26" fill="#a3b49c" opacity="0.3"/>
      <g filter="url(#lift)">
        <ellipse cx="400" cy="330" rx="158" ry="108" fill="#f4f2e6"/>
        <ellipse cx="386" cy="310" rx="136" ry="86" fill="#ffffff"/>
      </g>
      <g fill="#c13b3b">
        <circle cx="336" cy="290" r="8"/><circle cx="410" cy="270" r="7"/>
        <circle cx="466" cy="324" r="8"/><circle cx="364" cy="348" r="6"/>
        <circle cx="426" cy="356" r="5"/><circle cx="300" cy="330" r="5"/>
      </g>
      <g fill="#c9a23c">
        <circle cx="378" cy="316" r="3"/><circle cx="446" cy="300" r="3"/>
        <circle cx="396" cy="362" r="3"/>
      </g>
      <g fill="#3f6d33">
        <ellipse cx="470" cy="278" rx="18" ry="7" transform="rotate(-28 470 278)"/>
        <ellipse cx="300" cy="360" rx="16" ry="6" transform="rotate(16 300 360)"/>
      </g>
      <g stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.8">
        <path d="M492 352 q14 -10 26 -2" fill="none"/>
        <path d="M290 286 q12 -8 22 0" fill="none"/>
      </g>
    </g>`,
  ),
  "samosa.jpg": frame(
    "snacks",
    `<g>
      <ellipse cx="400" cy="414" rx="184" ry="28" fill="#a35a24" opacity="0.28"/>
      <g filter="url(#lift)">
        <path d="M286 392 L368 232 L450 392 Z" fill="#c1853a"/>
        <path d="M300 378 L368 256 L436 378 Z" fill="#e0a755"/>
        <path d="M324 366 L368 288 L412 366 Z" fill="#efc27c" opacity="0.7"/>
      </g>
      <g stroke="#8a5a22" stroke-width="5" stroke-linecap="round" opacity="0.55">
        <path d="M330 262 l10 -8"/><path d="M360 246 l12 -6"/>
        <path d="M394 252 l10 8"/>
      </g>
      <g filter="url(#lift)">
        <path d="M420 416 L502 268 L580 416 Z" fill="#b97832"/>
        <path d="M438 404 L502 292 L566 404 Z" fill="#d99b4d"/>
      </g>
      ${bowl(620, 430, 46, "#e9efdf", "#b83a2c", "rgba(23,33,28,0.1)")}
      <g fill="#3f6d33">
        <ellipse cx="204" cy="360" rx="20" ry="7" transform="rotate(-32 204 360)"/>
      </g>
    </g>`,
  ),
  "bajji.jpg": frame(
    "snacks",
    `<g>
      <ellipse cx="400" cy="412" rx="178" ry="28" fill="#a3782f" opacity="0.26"/>
      <g filter="url(#lift)">
        <ellipse cx="322" cy="310" rx="82" ry="58" transform="rotate(-16 322 310)" fill="#d69a45"/>
        <ellipse cx="454" cy="288" rx="78" ry="54" transform="rotate(14 454 288)" fill="#c9873a"/>
        <ellipse cx="406" cy="386" rx="86" ry="56" transform="rotate(-4 406 386)" fill="#e0a755"/>
      </g>
      <g fill="#8a5a22" opacity="0.45">
        <circle cx="290" cy="292" r="4"/><circle cx="348" cy="330" r="3"/>
        <circle cx="432" cy="270" r="4"/><circle cx="478" cy="304" r="3"/>
        <circle cx="382" cy="398" r="4"/><circle cx="440" cy="384" r="3"/>
      </g>
      <g filter="url(#lift)">
        <path d="M522 356 Q584 332 606 370 Q584 398 534 392 Z" fill="#c13b3b"/>
        <path d="M606 370 q22 8 14 30" fill="none" stroke="#3f6d33" stroke-width="9" stroke-linecap="round"/>
      </g>
      ${bowl(196, 420, 46, "#e9efdf", "#5c8a4a", "rgba(23,33,28,0.1)")}
    </g>`,
  ),
  "french-fries.jpg": frame(
    "snacks",
    `<g>
      <ellipse cx="400" cy="430" rx="170" ry="26" fill="#a35a24" opacity="0.24"/>
      <g filter="url(#lift)">
        <rect x="338" y="196" width="34" height="238" rx="14" fill="#e8b34a" transform="rotate(-18 355 315)"/>
        <rect x="376" y="180" width="34" height="248" rx="14" fill="#f2c96d" transform="rotate(-8 393 304)"/>
        <rect x="414" y="184" width="34" height="242" rx="14" fill="#e8b34a" transform="rotate(6 431 305)"/>
        <rect x="450" y="204" width="34" height="226" rx="14" fill="#f2c96d" transform="rotate(18 467 317)"/>
        <rect x="354" y="236" width="32" height="216" rx="14" fill="#f7d98c" transform="rotate(-28 370 344)"/>
        <rect x="438" y="242" width="32" height="210" rx="14" fill="#e8b34a" transform="rotate(28 454 347)"/>
      </g>
      ${bowl(612, 408, 62, "#e9efdf", "#b83a2c", "rgba(23,33,28,0.1)")}
      <g fill="#ffffff" opacity="0.65">
        <circle cx="340" cy="242" r="3"/><circle cx="416" cy="220" r="3"/>
        <circle cx="470" cy="260" r="3"/>
      </g>
    </g>`,
  ),
  "veg-cutlet.jpg": frame(
    "snacks",
    `<g>
      <ellipse cx="400" cy="424" rx="172" ry="26" fill="#a35a24" opacity="0.26"/>
      <g filter="url(#lift)">
        <circle cx="338" cy="318" r="96" fill="#9a5f2e"/>
        <circle cx="338" cy="318" r="80" fill="#bd7d3d"/>
        <circle cx="476" cy="354" r="80" fill="#9a5f2e"/>
        <circle cx="476" cy="354" r="65" fill="#bd7d3d"/>
      </g>
      <g fill="#e8c493" opacity="0.8">
        <circle cx="302" cy="284" r="4"/><circle cx="330" cy="270" r="3"/>
        <circle cx="374" cy="296" r="4"/><circle cx="352" cy="338" r="3"/>
        <circle cx="308" cy="342" r="4"/><circle cx="452" cy="326" r="3"/>
        <circle cx="496" cy="342" r="4"/><circle cx="466" cy="382" r="3"/>
      </g>
      <g fill="#3f6d33">
        <ellipse cx="254" cy="398" rx="22" ry="8" transform="rotate(-20 254 398)"/>
        <ellipse cx="236" cy="380" rx="16" ry="6" transform="rotate(-40 236 380)"/>
      </g>
      ${bowl(620, 438, 42, "#e9efdf", "#b83a2c", "rgba(23,33,28,0.1)")}
    </g>`,
  ),
  "filter-coffee.jpg": frame(
    "drinks",
    `<g>
      <ellipse cx="400" cy="448" rx="184" ry="34" fill="#17211c" opacity="0.12"/>
      <g filter="url(#lift)">
        <ellipse cx="400" cy="422" rx="132" ry="32" fill="#d7dfd8"/>
        <ellipse cx="400" cy="416" rx="120" ry="26" fill="#f1f4f0"/>
      </g>
      <g filter="url(#lift)">
        <path d="M330 240 L470 240 L452 400 Q400 420 348 400 Z" fill="url(#steel)"/>
        <ellipse cx="400" cy="240" rx="70" ry="18" fill="#b0722f"/>
        <ellipse cx="400" cy="238" rx="62" ry="14" fill="#6b3f1d"/>
        <ellipse cx="400" cy="236" rx="44" ry="9" fill="#d8a05a" opacity="0.55"/>
        <path d="M348 300 Q400 316 452 300" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="5"/>
      </g>
      ${steam(400, 176, 1, "#ffffff", 0.75)}
      <g fill="#8a5a22" opacity="0.5">
        <circle cx="604" cy="390" r="5"/><circle cx="628" cy="404" r="4"/>
        <circle cx="196" cy="388" r="4"/><circle cx="220" cy="402" r="5"/>
      </g>
    </g>`,
  ),
  "masala-tea.jpg": frame(
    "drinks",
    `<g>
      <ellipse cx="400" cy="430" rx="170" ry="28" fill="#17211c" opacity="0.12"/>
      <g filter="url(#lift)">
        <ellipse cx="400" cy="408" rx="124" ry="28" fill="#d7dfd8"/>
        <path d="M312 286 Q400 260 488 286 L466 400 Q400 422 334 400 Z" fill="#f2efe4"/>
        <ellipse cx="400" cy="286" rx="88" ry="20" fill="#b56a31"/>
        <ellipse cx="400" cy="284" rx="78" ry="16" fill="#8f4a22"/>
        <path d="M488 312 q62 4 50 46 q-10 32 -48 22" fill="none" stroke="#f2efe4" stroke-width="18" stroke-linecap="round"/>
      </g>
      ${steam(400, 210, 0.9, "#ffffff", 0.8)}
      <g fill="#6b4226">
        <circle cx="374" cy="280" r="3"/><circle cx="414" cy="286" r="2.5"/>
        <circle cx="392" cy="292" r="2.5"/>
      </g>
      <g fill="#3f6d33">
        <ellipse cx="598" cy="378" rx="22" ry="8" transform="rotate(-24 598 378)"/>
        <ellipse cx="612" cy="398" rx="18" ry="7" transform="rotate(10 612 398)"/>
      </g>
      <g fill="#c9a23c" opacity="0.8">
        <circle cx="204" cy="380" r="3"/><circle cx="220" cy="396" r="2.5"/>
      </g>
    </g>`,
  ),
  "fresh-lime-soda.jpg": frame(
    "drinks",
    `<g>
      <ellipse cx="400" cy="446" rx="156" ry="28" fill="#17211c" opacity="0.12"/>
      <g filter="url(#lift)">
        <path d="M326 214 L474 214 L456 424 Q400 444 344 424 Z" fill="#ffffff" fill-opacity="0.55" stroke="#ffffff" stroke-opacity="0.8" stroke-width="4"/>
        <path d="M338 300 L462 300 L448 416 Q400 432 352 416 Z" fill="#cfe3a8" opacity="0.9"/>
        <ellipse cx="400" cy="300" rx="62" ry="14" fill="#e3efc8" opacity="0.8"/>
      </g>
      <g fill="#ffffff" opacity="0.75">
        <circle cx="380" cy="330" r="5"/><circle cx="418" cy="352" r="4"/>
        <circle cx="392" cy="378" r="5"/><circle cx="430" cy="398" r="4"/>
        <circle cx="364" cy="356" r="4"/><circle cx="404" cy="410" r="3"/>
      </g>
      <g filter="url(#lift)">
        <circle cx="486" cy="262" r="52" fill="#cfe06e"/>
        <circle cx="486" cy="262" r="42" fill="#e8f2a8"/>
        <g stroke="#b6cc5c" stroke-width="4">
          <path d="M486 220 L486 304"/><path d="M444 262 L528 262"/>
          <path d="M456 232 L516 292"/><path d="M516 232 L456 292"/>
        </g>
      </g>
      <g stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.8">
        <path d="M320 200 l-16 -18"/><path d="M480 200 l16 -18"/>
      </g>
    </g>`,
  ),
  "badam-milk.jpg": frame(
    "drinks",
    `<g>
      <ellipse cx="400" cy="446" rx="156" ry="28" fill="#17211c" opacity="0.12"/>
      <g filter="url(#lift)">
        <path d="M322 218 L478 218 L458 424 Q400 444 342 424 Z" fill="#ffffff" fill-opacity="0.62" stroke="#ffffff" stroke-opacity="0.85" stroke-width="4"/>
        <path d="M334 268 L466 268 L448 416 Q400 432 352 416 Z" fill="#f2dfb4"/>
        <ellipse cx="400" cy="268" rx="66" ry="15" fill="#f8ecd0"/>
      </g>
      <g fill="#c9862d" opacity="0.8">
        <path d="M378 300 q16 -16 32 0" fill="none" stroke="#c9862d" stroke-width="4"/>
        <path d="M370 338 q22 -18 44 0" fill="none" stroke="#c9862d" stroke-width="4"/>
        <path d="M392 376 q14 -12 28 0" fill="none" stroke="#c9862d" stroke-width="4"/>
      </g>
      <g fill="#e8c493">
        <ellipse cx="416" cy="312" rx="18" ry="9" transform="rotate(18 416 312)"/>
        <ellipse cx="372" cy="356" rx="16" ry="8" transform="rotate(-16 372 356)"/>
        <ellipse cx="432" cy="398" rx="15" ry="8" transform="rotate(12 432 398)"/>
      </g>
      <g fill="#6b4226">
        <circle cx="382" cy="318" r="5"/><circle cx="440" cy="352" r="4"/>
        <circle cx="390" cy="386" r="4"/>
      </g>
      <g fill="#ffffff" opacity="0.7">
        <circle cx="350" cy="240" r="4"/><circle cx="448" cy="246" r="3"/>
      </g>
    </g>`,
  ),
  "gulab-jamun.jpg": frame(
    "desserts",
    `<g>
      <ellipse cx="400" cy="428" rx="170" ry="27" fill="#8a4a22" opacity="0.22"/>
      <g filter="url(#lift)">
        <ellipse cx="400" cy="368" rx="170" ry="78" fill="#d9c3a2"/>
        <ellipse cx="400" cy="358" rx="154" ry="64" fill="#c89452"/>
        <ellipse cx="400" cy="346" rx="140" ry="54" fill="#e5b86c"/>
      </g>
      <g filter="url(#lift)">
        <circle cx="344" cy="330" r="64" fill="#6b3a1c"/>
        <circle cx="344" cy="330" r="54" fill="#8a4a22"/>
        <circle cx="326" cy="312" r="16" fill="#a8602e" opacity="0.8"/>
        <circle cx="464" cy="360" r="56" fill="#6b3a1c"/>
        <circle cx="464" cy="360" r="47" fill="#8a4a22"/>
        <circle cx="448" cy="344" r="13" fill="#a8602e" opacity="0.8"/>
      </g>
      <g fill="#f8e3b4">
        <ellipse cx="300" cy="280" rx="14" ry="6" transform="rotate(-20 300 280)"/>
        <ellipse cx="480" cy="300" rx="12" ry="5" transform="rotate(16 480 300)"/>
        <ellipse cx="402" cy="250" rx="10" ry="5"/>
      </g>
      <g fill="#c9a23c" opacity="0.6">
        <circle cx="278" cy="368" r="4"/><circle cx="520" cy="386" r="3"/>
      </g>
    </g>`,
  ),
  "payasam.jpg": frame(
    "desserts",
    `<g>
      <ellipse cx="400" cy="428" rx="176" ry="28" fill="#8a4a22" opacity="0.2"/>
      <g filter="url(#lift)">
        <ellipse cx="400" cy="360" rx="176" ry="92" fill="#e2d0ae"/>
        <ellipse cx="400" cy="348" rx="160" ry="76" fill="#f2e6cb"/>
        <ellipse cx="400" cy="340" rx="146" ry="64" fill="#e9d4a8"/>
      </g>
      <g fill="#f8ecd0">
        <ellipse cx="332" cy="322" rx="26" ry="15" transform="rotate(-18 332 322)"/>
        <ellipse cx="410" cy="300" rx="24" ry="14" transform="rotate(12 410 300)"/>
        <ellipse cx="466" cy="348" rx="22" ry="13" transform="rotate(-8 466 348)"/>
      </g>
      <g fill="#8a4a22">
        <circle cx="366" cy="366" r="9"/><circle cx="430" cy="376" r="8"/>
        <circle cx="294" cy="352" r="7"/><circle cx="496" cy="312" r="7"/>
      </g>
      <g fill="#c9a23c">
        <circle cx="386" cy="334" r="3"/><circle cx="448" cy="326" r="2.5"/>
        <circle cx="330" cy="382" r="3"/>
      </g>
      <g stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.55">
        <path d="M300 304 q16 -10 34 -2" fill="none"/>
        <path d="M470 388 q16 -8 30 0" fill="none"/>
      </g>
    </g>`,
  ),
};

await mkdir(OUT, { recursive: true });

for (const [name, svg] of Object.entries(arts)) {
  await sharp(Buffer.from(svg))
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(OUT, name));
  console.log(`wrote ${name}`);
}
