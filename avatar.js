(function (root) {
  "use strict";

  const sharedPalette = ["#f3c995", "#f7e9d7", "#d9c7b9", "#a9a7b3", "#9d725d", "#625964", "#e4b7c1", "#b9d1c5", "#fff8ed", "#35333d", "#c7774d", "#e6a1a8", "#c8b1df", "#a6cfe0", "#a9d8b2", "#f4d57d"];
  const originalPalettes = {
    fur: sharedPalette,
    ears: ["#d9989d", "#d5a77f", "#b792ab", "#a6c3b4", "#e8c1be", "#8d7584"],
    markings: ["#d88d66", "#f8f2e7", "#a87560", "#776c7d", "#e4a4b1", "#c5a77f"],
    hair: ["#77545a", "#ba7e69", "#e9c88f", "#594e69", "#c795b2", "#a5bdab", "#efe8df"],
    eyes: ["#7d9d90", "#7896b3", "#b7889b", "#bb955e", "#8d7ba3", "#70595e"],
    eyeRight: ["#7d9d90", "#7896b3", "#b7889b", "#bb955e", "#8d7ba3", "#70595e"],
    mouth: ["#a2686c", "#c47e86", "#71545c", "#d79992", "#98617f"],
    outfit: ["#ae7480", "#87a797", "#d6ac72", "#8d8ca9", "#6f8797", "#efe8df"],
    accessory: ["#e6b968", "#d8959b", "#8a9eae", "#a28dae", "#8ba994", "#faf1df"],
    hat: ["#775f71", "#bd8290", "#8ca399", "#d6ac72", "#8a9bad", "#f0e2d4"],
    paws: ["#d9989d", "#d28f78", "#b7899f", "#a78984", "#e4bcc0"],
    wings: ["#f6eadb", "#c8bfdc", "#b6d6cf", "#e9b5c3", "#8d869c"],
    background: ["#e3e7d6", "#f2ddd6", "#e1dded", "#d6e8e7", "#f1e4c9", "#dcdfe6"]
  };
  const defaultColors = Object.fromEntries(Object.entries(originalPalettes).map(([id, colors]) => [id, colors[0]]));
  const palettes = Object.fromEntries(Object.entries(originalPalettes)
    .map(([id, colors]) => [id, [...new Set([...sharedPalette, ...colors])]]));
  const paletteAliases = {
    earDetail: "accessory", otherEar: "ears", otherEye: "eyes", brows: "hair",
    cheeks: "mouth", facewear: "accessory", horns: "hat",
    aura: "accessory", held: "accessory", tail: "markings", companion: "accessory"
  };
  for (const [id, source] of Object.entries(paletteAliases)) {
    palettes[id] = palettes[source];
    defaultColors[id] = defaultColors[source];
  }
  const categories = [
    { id: "fur", label: "Fur", icon: "◡", options: ["Classic", "Fluffy", "Round", "Tufted"], adjustable: false },
    { id: "ears", label: "Ears", icon: "⋀", options: ["Pointed", "Round", "Folded", "Tufted", "Tall", "Wide", "Floppy", "Short", "Curved", "Long tufts", "Soft tips"], adjustable: true },
    { id: "otherEar", label: "Other ear", icon: "◜", options: ["Matching", "Pointed", "Round", "Folded", "Tufted", "Tall", "Wide", "Floppy", "Short", "Curved", "Long tufts", "Soft tips"], adjustable: false, noColor: true },
    { id: "earDetail", label: "Ear details", icon: "⋆", options: ["None", "Hoops", "Studs", "Tufts", "Dipped", "Stars", "Flowers", "Ribbons", "Stripes", "Dangly"], adjustable: true },
    { id: "markings", label: "Markings", icon: "⌁", options: ["None", "Blaze", "Tabby", "Patch", "Freckles", "Heart", "Mask", "Moon", "Star", "Tuxedo", "Tiger", "Spots", "Diamond"], adjustable: true },
    { id: "hair", label: "Hair", icon: "♧", options: ["None", "Sweep", "Fluff", "Fringe", "Curl", "Side tufts", "Center part", "Spiky", "Waves", "Tuft", "Bangs", "Pigtails"], adjustable: true },
    { id: "eyes", label: "Eyes", icon: "◉", options: ["Sparkle", "Gentle", "Joyful", "Sleepy", "Curious", "Stars", "Hearts", "Dizzy", "Drowsy", "Bright", "Round", "Shy", "Silly", "Surprised", "Sparkly", "Crossed"], adjustable: true },
    { id: "otherEye", label: "Other eye", icon: "◕", options: ["Matching", "Sparkle", "Gentle", "Joyful", "Sleepy", "Curious", "Stars", "Hearts", "Dizzy", "Drowsy", "Bright", "Round", "Shy", "Silly", "Surprised", "Sparkly", "Crossed"], adjustable: false, noColor: true },
    { id: "eyeRight", label: "Eye colors", icon: "◒", options: ["Matching", "Two-tone"], adjustable: false },
    { id: "brows", label: "Brows", icon: "⌒", options: ["None", "Gentle", "Curious", "Worried", "Mischief", "Surprised", "Sleepy", "Angry", "Bouncy"], adjustable: true },
    { id: "mouth", label: "Mouth", icon: "⌣", options: ["Smile", "Happy", "Tiny", "Surprised", "Cheeky", "Grin", "Fangs", "Pout", "Tongue", "Giggle", "Wavy", "Cat smile", "Big laugh", "Side smile", "Mlem", "Ooh"], adjustable: true },
    { id: "cheeks", label: "Expressions", icon: "✿", options: ["None", "Freckles", "Blush", "Tears", "Sparkles", "Hearts", "Sleepy", "Sweat", "Rosy", "Shy", "Fangs", "Bandage"], adjustable: true },
    { id: "outfit", label: "Neckwear", icon: "♢", options: ["None", "Scarf", "Bow", "Bandana", "Collar", "Ruffle", "Necktie", "Star collar", "Kerchief", "Hood", "Ribbon"], adjustable: true },
    { id: "accessory", label: "Extras", icon: "✧", options: ["None", "Flower", "Star", "Bow", "Glasses", "Moon", "Heart clip", "Leaf", "Butterfly", "Cherry", "Sparkle clip", "Cloud", "Planet", "Lightning", "Mushroom", "Daisy", "Clover", "Pumpkin", "Headband", "Bow headband", "Earmuffs"], adjustable: true },
    { id: "facewear", label: "Facewear", icon: "◎", options: ["None", "Round glasses", "Square glasses", "Star glasses", "Heart glasses", "Sunglasses", "Monocle", "Bandage", "Mask", "Visor", "Eye patch", "Tiny glasses"], adjustable: true },
    { id: "horns", label: "Horns", icon: "♈", options: ["None", "Little horns", "Curly horns", "Antlers", "Unicorn", "Nubs", "Twisty", "Crystal", "Leaves"], adjustable: true },
    { id: "hat", label: "Hats", icon: "♤", options: ["None", "Beanie", "Crown", "Witch hat", "Party hat", "Beret", "Flower crown", "Earmuffs", "Pumpkin", "Top hat", "Frog hat", "Halo", "Cap"], adjustable: true },
    { id: "paws", label: "Paws", icon: "♧", options: ["None", "Wave", "Two paws", "Right paw", "Peek", "High five"], adjustable: true },
    { id: "held", label: "Held items", icon: "♧", options: ["None", "Heart", "Flower", "Star wand", "Cookie", "Balloon", "Fish", "Leaf", "Cup", "Present", "Boba", "Ice cream", "Lollipop", "Paintbrush", "Plush bunny"], adjustable: true },
    { id: "wings", label: "Wings", icon: "♡", options: ["None", "Feather", "Round", "Bat", "Butterfly", "Leaf", "Fairy", "Dragon", "Tiny", "Cloud"], adjustable: true },
    { id: "tail", label: "Tail", icon: "∿", options: ["None", "Curly", "Straight", "Fluffy", "Striped", "Heart tip", "Ribbon"], adjustable: true },
    { id: "aura", label: "Effects", icon: "✶", options: ["None", "Sparkles", "Hearts", "Bubbles", "Stars", "Music", "Leaves", "Moonlight", "Confetti", "Flowers"], adjustable: true },
    { id: "companion", label: "Friends", icon: "☁", options: ["None", "Cloud", "Little star", "Ghost", "Tiny bee", "Moon", "Mushroom", "Fish"], adjustable: true },
    { id: "background", label: "Backdrop", icon: "▧", options: ["Plain", "Sunshine", "Confetti", "Halo", "Hearts", "Dots", "Stripes", "Clouds", "Night", "Garden", "Bubbles", "Checker"], adjustable: false }
  ];
  const transformDefaults = () => ({ x: 0, y: 0, scale: 100, rotation: 0 });
  const transformRanges = { x: [-30, 30], y: [-30, 30], scale: [70, 130], rotation: [-20, 20] };

  function defaultState() {
    return Object.fromEntries(categories.map((category) => [category.id, {
      option: 0, color: defaultColors[category.id], transform: transformDefaults()
    }]));
  }

  function validateState(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid character data");
    const output = defaultState();
    for (const category of categories) {
      const part = input[category.id];
      if (!part || !Number.isInteger(part.option) || part.option < 0 || part.option >= category.options.length ||
          !palettes[category.id].includes(part.color) || !part.transform || typeof part.transform !== "object") {
        throw new Error("Invalid character data");
      }
      const transform = {};
      for (const [key, [min, max]] of Object.entries(transformRanges)) {
        const value = part.transform[key];
        if (!Number.isInteger(value) || value < min || value > max) throw new Error("Invalid character adjustment");
        transform[key] = value;
      }
      output[category.id] = { option: part.option, color: part.color, transform };
    }
    return output;
  }

  function migrateLegacyState(input) {
    const lengths = { fur: 4, ears: 4, markings: 4, hair: 6, eyes: 5, eyeRight: 2, mouth: 5, outfit: 5, accessory: 6, hat: 4, paws: 3, wings: 4, background: 5 };
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid character data");
    const upgraded = defaultState();
    for (const [id, length] of Object.entries(lengths)) {
      const part = input[id];
      if (!part || !Number.isInteger(part.option) || part.option < 0 || part.option >= length) {
        throw new Error("Invalid legacy character data");
      }
      upgraded[id] = part;
    }
    return validateState(upgraded);
  }

  function migratePreviousState(input) {
    if (!input || typeof input !== "object" || Array.isArray(input) || Object.hasOwn(input, "otherEar")) {
      throw new Error("Invalid previous character data");
    }
    return validateState({ ...input, otherEar: defaultState().otherEar });
  }

  function randomize(state, includeTransforms, random = Math.random) {
    const result = validateState(state);
    for (const category of categories) {
      const part = result[category.id];
      part.option = Math.floor(random() * category.options.length);
      part.color = palettes[category.id][Math.floor(random() * palettes[category.id].length)];
      if (includeTransforms && category.adjustable) {
        for (const [key, [min, max]] of Object.entries(transformRanges)) {
          part.transform[key] = Math.floor(random() * (max - min + 1)) + min;
        }
      }
    }
    return result;
  }

  function wrap(part, content, centerX = 200, centerY = 200) {
    const t = part.transform;
    return `<g transform="translate(${t.x} ${t.y}) translate(${centerX} ${centerY}) rotate(${t.rotation}) scale(${t.scale / 100}) translate(${-centerX} ${-centerY})">${content}</g>`;
  }

  function render(state) {
    const s = validateState(state);
    const fur = s.fur.color, innerEar = s.ears.color, markings = s.markings.color, hair = s.hair.color, eye = s.eyes.color;
    const rightEye = s.eyeRight.option === 0 ? eye : s.eyeRight.color;
    const mouth = s.mouth.color, outfit = s.outfit.color, accessory = s.accessory.color, hat = s.hat.color, paw = s.paws.color, wing = s.wings.color, bg = s.background.color;
    const ink = "#65545a";
    const heads = [
      "M72 173 Q70 105 145 99 Q200 86 255 99 Q330 105 328 173 Q344 241 309 285 Q276 321 200 326 Q124 321 91 285 Q56 241 72 173Z",
      "M71 174 Q69 105 145 99 Q200 86 255 99 Q331 105 329 174 L339 205 L326 201 L338 226 L323 223 Q333 257 307 287 L320 289 L300 299 Q260 325 200 328 Q140 325 100 299 L80 289 L93 287 Q67 257 77 223 L62 226 L74 201 L61 205Z",
      "M72 177 Q69 103 146 99 Q200 87 254 99 Q331 103 328 177 Q345 238 311 281 Q276 322 200 329 Q124 322 89 281 Q55 238 72 177Z",
      "M71 175 Q69 106 142 101 L130 91 L158 96 L151 82 L179 94 Q227 87 257 101 Q331 106 329 175 Q344 241 309 285 Q276 321 200 326 Q124 321 91 285 Q56 241 71 175Z"
    ];
    const ears = [
      `<path d="M88 160 Q65 122 73 66 Q74 54 87 62 L151 111 M312 160 Q335 122 327 66 Q326 54 313 62 L249 111" fill="${fur}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M91 130 Q84 109 86 80 L129 114 M309 130 Q316 109 314 80 L271 114" fill="${innerEar}" opacity=".8"/>`,
      `<path d="M88 160 Q52 128 67 83 Q77 55 105 74 L151 111 M312 160 Q348 128 333 83 Q323 55 295 74 L249 111" fill="${fur}" stroke="${ink}" stroke-width="5"/><path d="M91 132 Q75 110 81 91 Q88 80 103 91 L128 115 M309 132 Q325 110 319 91 Q312 80 297 91 L272 115" fill="${innerEar}" opacity=".8"/>`,
      `<path d="M88 160 Q63 129 75 84 Q84 55 112 86 L151 111 M312 160 Q337 129 325 84 Q316 55 288 86 L249 111" fill="${fur}" stroke="${ink}" stroke-width="5"/><path d="M76 84 Q97 77 110 100 L89 111Z M324 84 Q303 77 290 100 L311 111Z" fill="${innerEar}" stroke="${ink}" stroke-width="3"/>`,
      `<path d="M88 160 Q65 122 73 66 L80 76 L83 53 L92 67 Q103 73 151 111 M312 160 Q335 122 327 66 L320 76 L317 53 L308 67 Q297 73 249 111" fill="${fur}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M91 130 Q84 109 86 80 L129 114 M309 130 Q316 109 314 80 L271 114" fill="${innerEar}" opacity=".8"/>`
    ];
    const patterns = [
      "",
      `<path d="M183 105 Q200 99 217 105 L225 158 Q211 174 200 176 Q189 174 175 158Z" fill="${markings}" opacity=".72"/>`,
      `<g fill="none" stroke="${markings}" stroke-width="9" stroke-linecap="round" opacity=".8"><path d="M183 108l5 23 M200 104v28 M217 108l-5 23 M86 207l24 7 M88 229l22 4 M314 207l-24 7 M312 229l-22 4"/></g>`,
      `<path d="M79 170 Q91 115 148 109 Q161 136 151 166 Q141 185 116 188 Q96 188 79 181Z" fill="${markings}" opacity=".72"/><ellipse cx="273" cy="254" rx="25" ry="15" fill="${markings}" opacity=".55"/>`
    ];
    const hairstyles = [
      "",
      `<path d="M95 158 Q100 103 157 93 Q207 76 252 96 Q276 106 286 134 Q259 119 231 127 Q200 151 158 137 Q138 154 95 158Z" fill="${hair}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M132 113 Q155 101 174 105" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M111 142 Q105 127 119 116 Q116 96 138 99 Q146 80 165 91 Q181 76 196 89 Q215 76 227 91 Q247 82 255 101 Q276 98 277 119 Q292 131 282 145 Q264 138 251 143 Q230 136 218 150 Q203 139 190 150 Q174 137 160 148 Q143 137 128 148Z" fill="${hair}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`,
      `<path d="M104 146 Q107 96 155 94 Q200 78 245 94 Q293 98 296 146 Q278 149 264 130 Q256 158 238 156 Q223 154 216 135 Q205 160 188 155 Q174 151 170 133 Q159 155 144 153 Q124 149 104 146Z" fill="${hair}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`,
      `<path d="M133 133 Q128 99 164 93 Q194 86 216 101 Q233 112 218 128 Q207 138 195 130 Q184 121 195 111 Q170 115 161 137Z" fill="${hair}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M194 112 Q207 105 212 115" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>`,
      `<path d="M103 139 Q113 103 154 98 Q199 85 246 98 Q287 103 297 139 Q289 173 274 192 L267 153 Q246 139 226 141 Q199 150 174 141 Q154 139 133 153 L126 192 Q111 173 103 139Z" fill="${hair}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`
    ];
    const openEyes = (ry, innerY) => `<g><ellipse cx="145" cy="207" rx="30" ry="${ry}" fill="#fffdf7" stroke="${ink}" stroke-width="4"/><ellipse cx="255" cy="207" rx="30" ry="${ry}" fill="#fffdf7" stroke="${ink}" stroke-width="4"/><ellipse cx="148" cy="${innerY}" rx="21" ry="${ry - 7}" fill="${eye}"/><ellipse cx="258" cy="${innerY}" rx="21" ry="${ry - 7}" fill="${rightEye}"/><ellipse cx="150" cy="${innerY + 1}" rx="11" ry="${ry - 15}" fill="#51454e"/><ellipse cx="260" cy="${innerY + 1}" rx="11" ry="${ry - 15}" fill="#51454e"/><circle cx="140" cy="${innerY - 12}" r="8" fill="#fff"/><circle cx="250" cy="${innerY - 12}" r="8" fill="#fff"/><circle cx="157" cy="${innerY + 13}" r="3.5" fill="#fff" opacity=".85"/><circle cx="267" cy="${innerY + 13}" r="3.5" fill="#fff" opacity=".85"/></g>`;
    const eyes = [
      openEyes(36, 209),
      openEyes(29, 210),
      `<g fill="none" stroke="${eye}" stroke-width="8" stroke-linecap="round"><path d="M117 212 Q145 185 173 212 M227 212 Q255 185 283 212"/></g>`,
      `<g fill="none" stroke="${eye}" stroke-width="7" stroke-linecap="round"><path d="M117 203 Q145 222 173 203 M227 203 Q255 222 283 203"/></g><g stroke="${ink}" stroke-width="3" stroke-linecap="round"><path d="M122 211l-5 7 M132 216l-2 7 M268 216l2 7 M278 211l5 7"/></g>`,
      openEyes(40, 211)
    ];
    const mouths = [
      `<path d="M200 253 Q190 267 180 257 M200 253 Q210 267 220 257"/>`,
      `<path d="M185 255 Q200 282 215 255 Q200 263 185 255Z" fill="${mouth}" stroke="${mouth}"/>`,
      `<path d="M192 256 Q200 260 208 256"/>`,
      `<ellipse cx="200" cy="260" rx="7" ry="9" fill="${mouth}" stroke="none"/>`,
      `<path d="M200 253 Q190 266 180 257 M200 253 Q211 266 220 257"/><path d="M201 262 Q202 276 212 269 L213 263" fill="#e9979d" stroke="${mouth}"/>`
    ];
    const neckwear = [
      "",
      `<path d="M133 301 Q200 329 267 301 L274 326 Q201 355 126 326Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/><path d="M212 330 L241 326 L252 374 Q238 379 225 375Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/><path d="M230 364l3 9 M239 362l3 9" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`,
      `<path d="M197 324 Q179 300 163 309 L169 340 Q184 343 197 330 Q210 343 231 340 L237 309 Q221 300 203 324Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/><circle cx="200" cy="327" r="8" fill="${outfit}" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M133 303 Q200 326 267 303 L270 325 L200 369 L130 325Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/><path d="M184 338l16 10 16-10" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`,
      `<path d="M134 303 Q200 325 266 303 L270 322 Q200 347 130 322Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/><circle cx="200" cy="331" r="10" fill="#ebc975" stroke="${ink}" stroke-width="3"/><path d="M196 332h8" stroke="${ink}" stroke-width="2"/>`
    ];
    const extras = [
      "",
      `<g fill="${accessory}" stroke="${ink}" stroke-width="3"><circle cx="274" cy="117" r="10"/><circle cx="290" cy="117" r="10"/><circle cx="282" cy="104" r="10"/><circle cx="282" cy="130" r="10"/><circle cx="282" cy="117" r="7" fill="#f3d37e"/></g>`,
      `<path d="M280 96 L286 112 L303 113 L290 124 L294 141 L280 131 L266 141 L270 124 L257 113 L274 112Z" fill="${accessory}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`,
      `<path d="M278 115 Q264 95 252 101 L256 125 Q267 128 278 119 Q289 128 301 125 L305 101 Q292 95 282 115Z" fill="${accessory}" stroke="${ink}" stroke-width="3"/><circle cx="280" cy="117" r="6" fill="${accessory}" stroke="${ink}" stroke-width="3"/>`,
      `<g fill="none" stroke="${accessory}" stroke-width="5"><circle cx="145" cy="207" r="34"/><circle cx="255" cy="207" r="34"/><path d="M179 206 Q200 195 221 206 M111 205 L82 194 M289 205 L318 194"/></g>`,
      `<path d="M290 98 A22 22 0 1 0 304 136 A19 19 0 0 1 290 98Z" fill="${accessory}" stroke="${ink}" stroke-width="3"/>`
    ];
    const hats = [
      "",
      `<path d="M134 107 Q133 56 200 55 Q267 56 266 107 L257 119 Q200 106 143 119Z" fill="${hat}" stroke="${ink}" stroke-width="4"/><path d="M137 103 Q200 87 263 103 L261 120 Q200 106 139 120Z" fill="${hat}" stroke="${ink}" stroke-width="4"/><circle cx="200" cy="52" r="13" fill="${hat}" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M151 109 L145 72 L169 84 L184 60 L200 80 L216 60 L231 84 L255 72 L249 109 Q200 101 151 109Z" fill="${hat}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><circle cx="200" cy="95" r="5" fill="#fff4d8"/>`,
      `<path d="M130 112 Q200 94 270 112 Q278 116 267 122 Q200 108 133 122 Q122 117 130 112Z M152 106 L199 34 Q204 29 207 38 L245 106Z" fill="${hat}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M171 92 Q200 84 229 92" fill="none" stroke="#f6dfb4" stroke-width="6"/>`
    ];
    const pawShape = `<path d="M91 320 Q63 315 62 291 Q62 278 72 278 Q69 266 80 263 Q89 261 93 271 Q93 257 104 258 Q115 259 115 272 Q121 263 130 269 Q140 278 130 291 Q131 313 111 320Z" fill="${fur}" stroke="${ink}" stroke-width="4"/><ellipse cx="96" cy="298" rx="13" ry="9" fill="${paw}"/><circle cx="78" cy="285" r="4" fill="${paw}"/><circle cx="91" cy="279" r="4" fill="${paw}"/><circle cx="105" cy="280" r="4" fill="${paw}"/><circle cx="117" cy="286" r="4" fill="${paw}"/>`;
    const paws = ["", pawShape, `${pawShape}<g transform="translate(400 0) scale(-1 1)">${pawShape}</g>`];
    const wings = [
      "",
      `<g fill="${wing}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"><path d="M112 270 Q65 226 26 249 Q51 257 32 270 Q54 270 42 285 Q64 283 57 299 Q80 297 103 317Z"/><path d="M288 270 Q335 226 374 249 Q349 257 368 270 Q346 270 358 285 Q336 283 343 299 Q320 297 297 317Z"/></g>`,
      `<g fill="${wing}" stroke="${ink}" stroke-width="4"><path d="M110 276 Q70 223 42 255 Q31 270 51 281 Q34 296 52 307 Q69 320 105 316Z"/><path d="M290 276 Q330 223 358 255 Q369 270 349 281 Q366 296 348 307 Q331 320 295 316Z"/></g>`,
      `<g fill="${wing}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"><path d="M110 276 L35 244 Q48 260 36 283 Q58 274 64 297 Q84 286 105 319Z"/><path d="M290 276 L365 244 Q352 260 364 283 Q342 274 336 297 Q316 286 295 319Z"/></g>`
    ];
    const backgrounds = [
      "",
      `<circle cx="200" cy="184" r="160" fill="#fff" opacity=".27"/><g stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"><path d="M200 12v20 M200 337v20 M30 180h20 M350 180h20 M79 60l14 14 M307 286l14 14 M321 60l-14 14 M93 286l-14 14"/></g>`,
      `<g fill="#fff" opacity=".6"><circle cx="48" cy="81" r="6"/><circle cx="345" cy="69" r="7"/><circle cx="45" cy="240" r="5"/><circle cx="354" cy="233" r="6"/><path d="M92 45l4 10 10 4-10 4-4 10-4-10-10-4 10-4z M333 159l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/></g>`,
      `<circle cx="200" cy="187" r="158" fill="#fff" opacity=".25"/><circle cx="200" cy="187" r="143" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>`,
      `<g fill="#fff" opacity=".5"><path d="M49 102 C31 91 29 78 39 75 Q47 71 52 81 Q58 71 66 75 Q76 81 58 99 L52 105Z M338 90 C320 79 318 66 328 63 Q336 59 341 69 Q347 59 355 63 Q365 69 347 87 L341 93Z M345 293 C327 282 325 269 335 266 Q343 262 348 272 Q354 262 362 266 Q372 272 354 290 L348 296Z"/></g>`
    ];
    const mirror = (content) => `${content}<g transform="translate(400 0) scale(-1 1)">${content}</g>`;
    const ear = (outer, inner) => mirror(`<path d="${outer}" fill="${fur}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="${inner}" fill="${innerEar}" opacity=".8"/>`);
    ears.push(
      ear("M91 159 Q70 114 83 36 Q86 24 96 43 L151 111Z", "M91 128 Q87 90 94 58 L129 114Z"),
      ear("M90 160 Q54 133 31 77 Q28 66 43 70 Q104 78 151 111Z", "M87 128 Q66 110 52 86 Q92 94 127 114Z"),
      ear("M90 160 Q43 151 38 114 Q36 92 64 101 Q93 109 151 111Z", "M88 137 Q63 132 55 116 Q79 120 126 116Z"),
      ear("M89 159 Q63 130 78 99 Q83 87 96 94 L151 111Z", "M91 135 Q82 121 88 108 L126 116Z"),
      ear("M91 159 Q64 118 92 59 Q99 42 109 54 Q98 78 151 111Z", "M92 130 Q88 103 103 76 Q108 96 129 114Z"),
      ear("M89 159 Q59 113 69 54 L77 67 L82 39 L89 58 L98 44 L101 72 L151 111Z", "M91 130 Q83 105 88 79 L129 114Z"),
      ear("M89 159 Q63 123 75 76 Q79 62 91 70 Q108 81 151 111Z", "M91 131 Q84 108 88 85 Q106 97 128 115Z")
    );
    patterns.push(
      `<g fill="${markings}" opacity=".8"><circle cx="111" cy="248" r="4"/><circle cx="125" cy="255" r="4"/><circle cx="138" cy="249" r="4"/><circle cx="262" cy="249" r="4"/><circle cx="275" cy="255" r="4"/><circle cx="289" cy="248" r="4"/></g>`,
      `<path d="M200 119 C184 102 161 122 173 140 L200 164 L227 140 C239 122 216 102 200 119Z" fill="${markings}" opacity=".8"/>`,
      `<path d="M76 177 Q86 143 122 144 Q158 142 184 169 L184 221 Q148 235 116 218 Q91 214 76 202Z M324 177 Q314 143 278 144 Q242 142 216 169 L216 221 Q252 235 284 218 Q309 214 324 202Z" fill="${markings}" opacity=".55"/>`,
      `<path d="M206 111 A24 24 0 1 0 219 153 A20 20 0 0 1 206 111Z" fill="${markings}"/>`,
      `<path d="M200 109l7 16 17 2-13 11 4 17-15-9-15 9 4-17-13-11 17-2z" fill="${markings}"/>`,
      `<path d="M112 260 Q140 238 160 251 Q200 269 240 251 Q260 238 288 260 Q271 303 200 317 Q129 303 112 260Z" fill="${markings}" opacity=".55"/>`,
      `<g fill="none" stroke="${markings}" stroke-width="10" stroke-linecap="round"><path d="M93 177l26 15 M86 202l27 10 M307 177l-26 15 M314 202l-27 10 M181 111l7 20 M219 111l-7 20"/></g>`,
      `<g fill="${markings}" opacity=".75"><ellipse cx="109" cy="174" rx="18" ry="12"/><ellipse cx="129" cy="144" rx="10" ry="7"/><ellipse cx="283" cy="171" rx="22" ry="14"/><ellipse cx="270" cy="148" rx="10" ry="7"/><circle cx="200" cy="128" r="13"/></g>`,
      `<path d="M200 106 L221 135 L200 164 L179 135Z" fill="${markings}" opacity=".8"/>`
    );
    hairstyles.push(
      `<path d="M102 142 Q108 100 154 94 Q183 89 200 119 Q217 89 246 94 Q292 100 298 142 Q270 132 250 140 Q222 143 200 121 Q178 143 150 140 Q130 132 102 142Z" fill="${hair}" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M105 150 L119 107 L136 115 L145 83 L164 104 L183 78 L199 102 L221 78 L236 104 L257 87 L268 116 L283 106 L296 150 Q255 132 225 145 Q200 131 175 145 Q143 132 105 150Z" fill="${hair}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`,
      `<path d="M104 146 Q112 94 200 93 Q288 94 296 146 Q278 160 261 144 Q244 128 227 144 Q211 160 194 144 Q177 128 160 144 Q143 160 126 144 Q115 137 104 146Z" fill="${hair}" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M160 114 Q151 88 174 72 Q173 90 194 91 Q205 76 219 74 Q213 92 234 109 Q214 107 203 124 Q188 110 160 114Z" fill="${hair}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`,
      `<path d="M104 139 Q114 97 200 93 Q286 97 296 139 Q279 157 262 139 L252 158 L239 137 L225 157 L211 136 L197 158 L183 136 L169 157 L155 137 L142 157 L130 138 Q115 151 104 139Z" fill="${hair}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`,
      `<g fill="${hair}" stroke="${ink}" stroke-width="4"><circle cx="105" cy="161" r="31"/><circle cx="295" cy="161" r="31"/><path d="M109 138 Q115 93 200 93 Q285 93 291 138 Q251 128 220 145 Q200 128 180 145 Q149 128 109 138Z"/></g>`
    );
    const eyeGlyph = (glyph) => `${openEyes(36, 209)}<g fill="#fff6d8" stroke="${ink}" stroke-width="1.5">${mirror(`<g transform="translate(148 209)">${glyph}</g>`)}</g>`;
    eyes.push(
      eyeGlyph('<path d="M0-15l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z"/>'),
      eyeGlyph('<path d="M0-9 C-13-23-23-5 0 13 C23-5 13-23 0-9Z"/>'),
      `<g fill="none" stroke="${eye}" stroke-width="5" stroke-linecap="round">${mirror('<path d="M145 192 Q127 192 127 207 Q127 223 145 223 Q158 223 158 211 Q158 201 147 201 Q139 201 139 209 Q139 215 147 215"/>')}</g>`,
      `<g fill="none" stroke="${eye}" stroke-width="7" stroke-linecap="round">${mirror('<path d="M117 204 Q145 214 173 204 M119 218 Q145 225 171 218"/>')}</g>`,
      `${openEyes(32, 209)}<g fill="#fff">${mirror('<path d="M145 180l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>')}</g>`,
      `<g fill="${eye}" stroke="${ink}" stroke-width="4">${mirror('<circle cx="145" cy="209" r="25"/>')}</g><g fill="#fff">${mirror('<circle cx="138" cy="200" r="7"/>')}</g>`,
      `${openEyes(29, 212)}<g fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round">${mirror('<path d="M116 191 Q145 180 174 191"/>')}</g>`,
      `<g fill="none" stroke="${eye}" stroke-width="7" stroke-linecap="round">${mirror('<path d="M119 190l48 35 M119 225l48-35"/>')}</g>`,
      `<g fill="#fffdf7" stroke="${ink}" stroke-width="4">${mirror('<ellipse cx="145" cy="207" rx="22" ry="36"/>')}</g><g fill="${eye}">${mirror('<ellipse cx="145" cy="210" rx="10" ry="20"/>')}</g><g fill="#fff">${mirror('<circle cx="141" cy="201" r="5"/>')}</g>`,
      `${openEyes(40, 211)}<g fill="#fff">${mirror('<path d="M124 187l3 7 7 3-7 3-3 7-3-7-7-3 7-3z M169 223l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>')}</g>`,
      `<g fill="none" stroke="${eye}" stroke-width="7" stroke-linecap="round">${mirror('<path d="M127 190l36 36 M163 190l-36 36"/>')}</g>`
    );
    mouths.push(
      `<path d="M179 252 Q200 281 221 252 Q200 262 179 252Z" fill="${mouth}"/><path d="M187 257 Q200 265 213 257" stroke="#fff" stroke-width="3"/>`,
      `<path d="M180 252 Q200 273 220 252 L216 266 L209 260 L200 270 L191 260 L184 266Z" fill="${mouth}"/><path d="M188 258l3 7 4-5 M205 260l4 5 3-7" fill="#fff" stroke="none"/>`,
      `<path d="M190 258 Q200 248 210 258 Q200 264 190 258Z" fill="${mouth}"/>`,
      `<path d="M183 253 Q200 267 217 253 M193 261 Q193 279 200 279 Q207 279 207 261" fill="#e9979d"/>`,
      `<path d="M184 253 Q200 274 216 253 M190 267 Q200 274 210 267" />`,
      `<path d="M180 258 Q187 251 194 258 T208 258 T222 258"/>`,
      `<path d="M177 253 Q188 270 200 254 Q212 270 223 253"/>`,
      `<path d="M178 250 Q200 288 222 250 Q200 261 178 250Z" fill="${mouth}"/><path d="M190 271 Q200 263 210 271" fill="#e9979d" stroke="none"/>`,
      `<path d="M184 255 Q200 267 218 250"/>`,
      `<path d="M187 253 Q200 265 213 253 M196 260 Q193 271 203 273 Q210 273 208 263" fill="#e9979d"/>`,
      `<ellipse cx="200" cy="258" rx="11" ry="6" fill="${mouth}" stroke="none"/>`
    );
    const earDetail = s.earDetail.color, brow = s.brows.color, cheek = s.cheeks.color, facewear = s.facewear.color;
    const horn = s.horns.color, aura = s.aura.color, held = s.held.color, tail = s.tail.color, companion = s.companion.color;
    const earDetails = [
      "",
      mirror(`<circle cx="84" cy="136" r="10" fill="none" stroke="${earDetail}" stroke-width="5"/>`),
      mirror(`<g fill="${earDetail}"><circle cx="85" cy="116" r="5"/><circle cx="91" cy="130" r="5"/></g>`),
      mirror(`<path d="M92 137l8-21 6 13 9-17 5 26Z" fill="${earDetail}" opacity=".8"/>`),
      mirror(`<path d="M74 66 Q75 53 87 62 L112 78 L80 97Z" fill="${earDetail}" opacity=".8"/>`),
      mirror(`<path d="M86 100l4 9 10 1-8 6 2 10-8-5-8 5 2-10-8-6 10-1z" fill="${earDetail}"/>`),
      mirror(`<g fill="${earDetail}"><circle cx="82" cy="119" r="6"/><circle cx="94" cy="119" r="6"/><circle cx="88" cy="113" r="6"/><circle cx="88" cy="125" r="6"/><circle cx="88" cy="119" r="3" fill="#fff3cf"/></g>`),
      mirror(`<path d="M88 122 Q74 105 70 115 L75 132 L88 126 L101 132 L106 115 Q102 105 88 122Z" fill="${earDetail}" stroke="${ink}" stroke-width="3"/><circle cx="88" cy="124" r="4" fill="${earDetail}" stroke="${ink}" stroke-width="2"/>`),
      mirror(`<g fill="none" stroke="${earDetail}" stroke-width="5" stroke-linecap="round"><path d="M77 98l15 7 M76 111l17 7 M78 124l16 7"/></g>`),
      mirror(`<path d="M86 129v15" stroke="${earDetail}" stroke-width="3"/><path d="M86 143l5 8-5 8-5-8z" fill="${earDetail}"/>`)
    ];
    const brows = [
      "",
      mirror(`<path d="M119 165 Q145 153 171 165"/>`),
      mirror(`<path d="M120 159 Q145 144 171 164"/>`),
      mirror(`<path d="M120 164 Q142 148 171 157"/>`),
      mirror(`<path d="M120 158 L171 169"/>`),
      mirror(`<path d="M119 153 Q145 136 171 153"/>`),
      mirror(`<path d="M120 166 Q145 160 171 166"/>`),
      mirror(`<path d="M120 166 L171 154"/>`),
      mirror(`<path d="M121 164 Q133 147 145 161 Q157 147 169 164"/>`)
    ].map((item) => `<g fill="none" stroke="${brow}" stroke-width="5" stroke-linecap="round">${item}</g>`);
    const cheeks = [
      "",
      mirror(`<g fill="${cheek}"><circle cx="105" cy="251" r="3"/><circle cx="115" cy="257" r="3"/><circle cx="126" cy="252" r="3"/></g>`),
      mirror(`<ellipse cx="119" cy="251" rx="21" ry="10" fill="${cheek}" opacity=".55"/>`),
      mirror(`<path d="M165 235 Q177 253 165 258 Q153 253 165 235Z" fill="${cheek}" opacity=".8"/>`),
      mirror(`<path d="M111 238l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="${cheek}"/>`),
      mirror(`<path d="M113 245 C102 234 95 248 113 261 C131 248 124 234 113 245Z" fill="${cheek}"/>`),
      mirror(`<path d="M112 248l7-9 M121 251l7-9 M130 254l7-9" stroke="${cheek}" stroke-width="4" stroke-linecap="round"/>`),
      `<path d="M292 162 Q306 183 292 189 Q278 183 292 162Z" fill="${cheek}" opacity=".8"/>`,
      mirror(`<circle cx="118" cy="251" r="13" fill="${cheek}" opacity=".5"/>`),
      mirror(`<path d="M105 243l5 14 M114 241l5 14 M123 240l5 14" stroke="${cheek}" stroke-width="4" stroke-linecap="round"/>`),
      `<path d="M185 259l5 9 5-9 M205 259l5 9 5-9" fill="#fffaf0" stroke="${cheek}" stroke-width="3" stroke-linejoin="round"/>`,
      `<g transform="rotate(-16 120 252)"><rect x="101" y="243" width="38" height="18" rx="5" fill="${cheek}"/><path d="M112 244v16 M128 244v16" stroke="#fff" stroke-opacity=".7" stroke-width="2"/></g>`
    ];
    const facewears = [
      "",
      `<g fill="none" stroke="${facewear}" stroke-width="6"><circle cx="145" cy="207" r="35"/><circle cx="255" cy="207" r="35"/><path d="M180 207 Q200 195 220 207 M110 205L78 196 M290 205l32-9"/></g>`,
      `<g fill="none" stroke="${facewear}" stroke-width="6"><rect x="110" y="177" width="70" height="60" rx="10"/><rect x="220" y="177" width="70" height="60" rx="10"/><path d="M180 204h40"/></g>`,
      mirror(`<path d="M145 168l9 23 25 1-19 16 6 24-21-13-21 13 6-24-19-16 25-1z" fill="none" stroke="${facewear}" stroke-width="5" stroke-linejoin="round"/>`),
      mirror(`<path d="M145 190 C120 163 99 192 145 230 C191 192 170 163 145 190Z" fill="none" stroke="${facewear}" stroke-width="5"/>`),
      `<g fill="${facewear}" stroke="${ink}" stroke-width="4"><rect x="110" y="180" width="70" height="52" rx="16"/><rect x="220" y="180" width="70" height="52" rx="16"/><path d="M180 200h40" fill="none"/></g>`,
      `<circle cx="255" cy="207" r="35" fill="none" stroke="${facewear}" stroke-width="5"/><path d="M278 234 Q303 252 295 274" fill="none" stroke="${facewear}" stroke-width="3"/>`,
      `<g transform="rotate(-14 111 247)"><rect x="91" y="238" width="40" height="18" rx="5" fill="${facewear}" stroke="${ink}" stroke-width="2"/><path d="M104 239v16 M117 239v16" stroke="#fff" stroke-opacity=".7" stroke-width="2"/></g>`,
      `<path d="M153 239 Q200 229 247 239 L243 276 Q200 291 157 276Z" fill="${facewear}" stroke="${ink}" stroke-width="4"/><path d="M157 245L119 225 M243 245l38-20" stroke="${facewear}" stroke-width="4"/>`,
      `<path d="M108 183 Q200 163 292 183 L285 221 Q200 235 115 221Z" fill="${facewear}" opacity=".7" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M221 186 Q255 170 285 187 L282 224 Q253 236 225 220Z" fill="${facewear}" stroke="${ink}" stroke-width="4"/><path d="M285 189l35-22 M223 189l-22-12" stroke="${ink}" stroke-width="4"/>`,
      `<g fill="none" stroke="${facewear}" stroke-width="4"><circle cx="145" cy="210" r="22"/><circle cx="255" cy="210" r="22"/><path d="M167 208h66"/></g>`
    ];
    const horns = [
      "",
      mirror(`<path d="M128 121 Q115 97 128 70 Q132 95 151 105Z" fill="${horn}" stroke="${ink}" stroke-width="4"/>`),
      mirror(`<path d="M133 120 Q103 108 112 83 Q116 73 127 79 Q119 91 135 94 L150 107Z" fill="${horn}" stroke="${ink}" stroke-width="4"/>`),
      mirror(`<path d="M135 111 L119 80 L106 69 M120 84 L105 85 M126 94 L111 96 M119 80 L126 65" fill="none" stroke="${horn}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`),
      `<path d="M184 99 L200 30 L216 99Z" fill="${horn}" stroke="${ink}" stroke-width="4"/><path d="M190 78l18-6 M188 88l23-7" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`,
      mirror(`<ellipse cx="135" cy="105" rx="14" ry="10" fill="${horn}" stroke="${ink}" stroke-width="4"/>`),
      mirror(`<path d="M133 117 Q117 102 126 86 Q134 73 125 64 Q149 67 146 84 Q142 97 155 108Z" fill="${horn}" stroke="${ink}" stroke-width="4"/>`),
      mirror(`<path d="M127 114 L115 83 L127 64 L143 81 L151 106Z" fill="${horn}" stroke="${ink}" stroke-width="4"/><path d="M127 64v28l-12-9 M127 92l16-11" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`),
      mirror(`<path d="M135 116 Q106 99 116 75 Q142 78 149 108Z" fill="${horn}" stroke="${ink}" stroke-width="4"/><path d="M120 83l20 24" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`)
    ];
    neckwear.push(
      `<path d="M133 304 Q200 328 267 304 L277 320 L262 324 L261 337 L245 333 L235 346 L221 337 L200 349 L179 337 L165 346 L155 333 L139 337 L138 324 L123 320Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M133 304 Q200 326 267 304 L270 319 Q200 342 130 319Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/><path d="M191 326 L209 326 L216 370 L200 382 L184 370Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M133 304 Q200 327 267 304 L270 322 Q200 344 130 322Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/><path d="M200 323l5 8 9 2-7 7 2 9-9-5-9 5 2-9-7-7 9-2z" fill="#f3d37e" stroke="${ink}" stroke-width="2"/>`,
      `<path d="M132 303 Q200 328 268 303 L270 321 L223 332 L190 367 L184 330 L130 321Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M120 331 Q127 297 151 294 Q200 315 249 294 Q273 297 280 331 Q263 319 251 324 Q200 338 149 324 Q137 319 120 331Z" fill="${outfit}" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M197 325 Q176 303 157 313 L160 337 Q180 340 197 330 Q213 340 240 337 L243 313 Q224 303 203 325 M190 332l-12 33 19-13 3-19 M210 332l12 33-19-13-3-19" fill="${outfit}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><circle cx="200" cy="327" r="7" fill="${outfit}" stroke="${ink}" stroke-width="3"/>`
    );
    extras.push(
      `<path d="M280 111 C266 96 254 112 280 132 C306 112 294 96 280 111Z" fill="${accessory}" stroke="${ink}" stroke-width="3"/>`,
      `<path d="M261 127 Q260 99 300 102 Q300 128 261 127Z" fill="${accessory}" stroke="${ink}" stroke-width="3"/><path d="M265 124l27-17" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`,
      `<path d="M280 115 Q266 92 254 103 Q250 115 270 119 Q250 130 261 138 Q273 140 280 123 Q287 140 299 138 Q310 130 290 119 Q310 115 306 103 Q294 92 280 115Z" fill="${accessory}" stroke="${ink}" stroke-width="3"/><path d="M280 111v16" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M272 114 Q272 99 285 99 Q296 99 297 108" fill="none" stroke="#6b8a69" stroke-width="3"/><circle cx="267" cy="119" r="10" fill="${accessory}" stroke="${ink}" stroke-width="3"/><circle cx="288" cy="119" r="10" fill="${accessory}" stroke="${ink}" stroke-width="3"/>`,
      `<path d="M279 98l4 14 14 4-14 4-4 14-4-14-14-4 14-4z M296 126l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="${accessory}" stroke="${ink}" stroke-width="2"/>`,
      `<path d="M258 125 Q251 111 266 107 Q271 94 283 102 Q294 96 299 109 Q310 112 305 125Z" fill="${accessory}" stroke="${ink}" stroke-width="3"/>`,
      `<circle cx="280" cy="117" r="17" fill="${accessory}" stroke="${ink}" stroke-width="3"/><ellipse cx="280" cy="117" rx="28" ry="7" fill="none" stroke="${ink}" stroke-width="3" transform="rotate(-20 280 117)"/>`,
      `<path d="M282 95 L267 120 L279 120 L274 139 L298 111 L284 111 L291 95Z" fill="${accessory}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`,
      `<path d="M261 117 Q265 94 280 94 Q295 94 299 117Z" fill="${accessory}" stroke="${ink}" stroke-width="3"/><path d="M273 117 L272 134 Q280 138 288 134 L287 117Z" fill="#fff3dc" stroke="${ink}" stroke-width="3"/><g fill="#fff"><circle cx="272" cy="107" r="4"/><circle cx="287" cy="105" r="4"/></g>`,
      `<g fill="${accessory}" stroke="${ink}" stroke-width="2"><circle cx="280" cy="101" r="7"/><circle cx="294" cy="109" r="7"/><circle cx="294" cy="124" r="7"/><circle cx="280" cy="132" r="7"/><circle cx="266" cy="124" r="7"/><circle cx="266" cy="109" r="7"/><circle cx="280" cy="116" r="7" fill="#f3d37e"/></g>`,
      `<g fill="${accessory}" stroke="${ink}" stroke-width="2"><path d="M280 117 C259 99 252 118 272 120 C253 128 269 142 280 123 C291 142 307 128 288 120 C308 118 301 99 280 117Z"/><path d="M280 120l3 19" fill="none"/></g>`,
      `<g fill="${accessory}" stroke="${ink}" stroke-width="3"><ellipse cx="280" cy="120" rx="22" ry="16"/><path d="M280 104q-2-10 5-12" fill="none"/><path d="M268 107q-8 13 0 27 M292 107q8 13 0 27" fill="none"/></g>`,
      `<path d="M119 150 Q124 67 200 67 Q276 67 281 150" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round"/><path d="M119 150 Q124 67 200 67 Q276 67 281 150" fill="none" stroke="${accessory}" stroke-width="8" stroke-linecap="round"/>`,
      `<path d="M119 150 Q124 67 200 67 Q276 67 281 150" fill="none" stroke="${accessory}" stroke-width="10" stroke-linecap="round"/><path d="M195 72 Q173 47 164 58 L171 82 Q184 86 197 77 Q210 86 223 82 L230 58 Q220 47 201 72Z" fill="${accessory}" stroke="${ink}" stroke-width="3"/><circle cx="199" cy="74" r="6" fill="#fff3dc" stroke="${ink}" stroke-width="2"/>`,
      `<path d="M118 146 Q115 58 200 58 Q285 58 282 146" fill="none" stroke="${accessory}" stroke-width="9"/><rect x="99" y="128" width="31" height="43" rx="15" fill="${accessory}" stroke="${ink}" stroke-width="4"/><rect x="270" y="128" width="31" height="43" rx="15" fill="${accessory}" stroke="${ink}" stroke-width="4"/><path d="M109 138v23 M280 138v23" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>`
    );
    hats.push(
      `<path d="M151 109 L198 30 L249 109Z" fill="${hat}" stroke="${ink}" stroke-width="4"/><path d="M154 100 Q200 91 246 100" fill="none" stroke="#fff" stroke-width="5"/><circle cx="198" cy="27" r="8" fill="#f3d37e"/>`,
      `<path d="M137 102 Q128 68 171 64 Q184 44 207 55 Q240 49 258 72 Q270 88 261 102 Q200 95 137 102Z" fill="${hat}" stroke="${ink}" stroke-width="4"/><path d="M137 102 Q200 88 261 102" fill="none" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M132 111 Q200 77 268 111" fill="none" stroke="#789d78" stroke-width="7"/>${[145,172,200,228,255].map((x,i)=>`<g fill="${hat}"><circle cx="${x}" cy="${i===2?90:99}" r="9"/><circle cx="${x-7}" cy="${i===2?90:99}" r="6"/><circle cx="${x+7}" cy="${i===2?90:99}" r="6"/><circle cx="${x}" cy="${i===2?90:99}" r="3" fill="#f3d37e"/></g>`).join("")}`,
      `<path d="M122 143 Q118 59 200 59 Q282 59 278 143" fill="none" stroke="${hat}" stroke-width="9"/><rect x="101" y="126" width="30" height="43" rx="14" fill="${hat}" stroke="${ink}" stroke-width="4"/><rect x="269" y="126" width="30" height="43" rx="14" fill="${hat}" stroke="${ink}" stroke-width="4"/>`,
      `<path d="M147 104 Q143 54 200 52 Q257 54 253 104 Q200 96 147 104Z" fill="${hat}" stroke="${ink}" stroke-width="4"/><path d="M200 52q-3-15 9-19" fill="none" stroke="#789d78" stroke-width="5"/><path d="M174 59q-12 20-8 41 M226 59q12 20 8 41" fill="none" stroke="${ink}" stroke-opacity=".5" stroke-width="3"/>`,
      `<path d="M153 104 L153 48 L247 48 L247 104 M133 104 Q200 91 267 104 L264 118 Q200 106 136 118Z" fill="${hat}" stroke="${ink}" stroke-width="4"/><path d="M154 87h92" stroke="#f3d37e" stroke-width="8"/>`,
      `<path d="M138 107 Q133 63 200 62 Q267 63 262 107 Q200 95 138 107Z" fill="${hat}" stroke="${ink}" stroke-width="4"/><circle cx="156" cy="68" r="13" fill="${hat}" stroke="${ink}" stroke-width="4"/><circle cx="244" cy="68" r="13" fill="${hat}" stroke="${ink}" stroke-width="4"/><circle cx="156" cy="68" r="4" fill="${ink}"/><circle cx="244" cy="68" r="4" fill="${ink}"/>`,
      `<ellipse cx="200" cy="61" rx="66" ry="16" fill="none" stroke="${hat}" stroke-width="8"/><ellipse cx="200" cy="61" rx="66" ry="16" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`,
      `<path d="M137 105 Q137 63 200 62 Q263 63 264 105 Q200 95 137 105Z M263 102 Q295 103 300 112 Q266 121 234 109Z" fill="${hat}" stroke="${ink}" stroke-width="4"/>`
    );
    paws.push(
      `<g transform="translate(400 0) scale(-1 1)">${pawShape}</g>`,
      `<g transform="translate(30 45) scale(.8)">${pawShape}</g><g transform="translate(370 45) scale(-.8 .8)">${pawShape}</g>`,
      `<g transform="translate(-10 -28) rotate(-18 100 290)">${pawShape}</g>`
    );
    const heldItems = [
      "",
      `<path d="M330 313 C313 295 296 315 330 339 C364 315 347 295 330 313Z" fill="${held}" stroke="${ink}" stroke-width="3"/>`,
      `<path d="M330 327v34 M330 343l-12-8" fill="none" stroke="#719878" stroke-width="4"/><g fill="${held}"><circle cx="330" cy="311" r="9"/><circle cx="320" cy="321" r="9"/><circle cx="340" cy="321" r="9"/><circle cx="330" cy="329" r="9"/><circle cx="330" cy="320" r="5" fill="#f3d37e"/></g>`,
      `<path d="M317 361l27-45" stroke="${held}" stroke-width="5"/><path d="M345 299l5 11 12 1-9 8 3 12-11-6-10 6 2-12-9-8 12-1z" fill="${held}" stroke="${ink}" stroke-width="3"/>`,
      `<circle cx="330" cy="322" r="22" fill="${held}" stroke="${ink}" stroke-width="3"/><g fill="${ink}"><circle cx="320" cy="313" r="3"/><circle cx="338" cy="316" r="4"/><circle cx="327" cy="331" r="3"/></g>`,
      `<path d="M330 330 Q320 345 327 366" fill="none" stroke="${ink}" stroke-width="2"/><ellipse cx="330" cy="305" rx="20" ry="25" fill="${held}" stroke="${ink}" stroke-width="3"/><path d="M326 330l4 4 4-4" fill="${held}"/>`,
      `<path d="M307 320 Q327 300 346 320 L358 307 L358 333 L346 320 Q327 341 307 320Z" fill="${held}" stroke="${ink}" stroke-width="3"/><circle cx="318" cy="317" r="3" fill="${ink}"/>`,
      `<path d="M309 333 Q306 301 348 305 Q352 337 309 333Z" fill="${held}" stroke="${ink}" stroke-width="3"/><path d="M314 329l26-18" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`,
      `<path d="M311 309h38l-4 35h-30Z" fill="${held}" stroke="${ink}" stroke-width="3"/><path d="M349 316q16-2 12 10-2 6-14 5 M306 309h48" fill="none" stroke="${ink}" stroke-width="3"/>`,
      `<rect x="310" y="310" width="40" height="37" rx="3" fill="${held}" stroke="${ink}" stroke-width="3"/><path d="M330 310v37 M310 322h40 M330 310q-18-20-20-4 0 7 20 4 M330 310q18-20 20-4 0 7-20 4" fill="none" stroke="#fff6e8" stroke-width="4"/>`,
      `<path d="M312 307h36l-4 40h-28Z" fill="${held}" stroke="${ink}" stroke-width="3"/><path d="M309 307h42 M332 304l7-21" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/><g fill="${ink}"><circle cx="322" cy="337" r="3"/><circle cx="332" cy="339" r="3"/><circle cx="339" cy="332" r="3"/><circle cx="323" cy="327" r="3"/></g>`,
      `<path d="M315 324l15 33 15-33Z" fill="#e7bc7a" stroke="${ink}" stroke-width="3"/><path d="M321 336l12 9 M338 335l-12 9" stroke="${ink}" stroke-opacity=".5" stroke-width="2"/><path d="M310 324 Q310 313 318 312 Q316 301 329 298 Q342 301 342 312 Q352 313 350 324Z" fill="${held}" stroke="${ink}" stroke-width="3"/><circle cx="330" cy="297" r="4" fill="#d97883"/>`,
      `<path d="M330 328v30" stroke="#cda77f" stroke-width="4"/><circle cx="330" cy="311" r="20" fill="${held}" stroke="${ink}" stroke-width="3"/><path d="M319 307 Q329 294 340 306 Q347 318 332 322 Q320 325 320 315 Q320 308 328 308 Q335 308 335 314" fill="none" stroke="#fff4e8" stroke-width="4" stroke-linecap="round"/>`,
      `<path d="M314 352l25-38" stroke="${ink}" stroke-width="8" stroke-linecap="round"/><path d="M314 352l25-38" stroke="#c99d69" stroke-width="5" stroke-linecap="round"/><path d="M338 315 Q335 303 348 296 Q349 306 344 316Z" fill="${held}" stroke="${ink}" stroke-width="3"/>`,
      `<path d="M315 315 Q308 293 316 290 Q324 288 326 307 M334 307 Q337 288 344 290 Q352 294 345 315" fill="${held}" stroke="${ink}" stroke-width="3"/><ellipse cx="330" cy="329" rx="21" ry="20" fill="${held}" stroke="${ink}" stroke-width="3"/><circle cx="323" cy="327" r="2.5" fill="${ink}"/><circle cx="337" cy="327" r="2.5" fill="${ink}"/><path d="M326 336q4 4 8 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`
    ];
    wings.push(
      mirror(`<path d="M108 285 Q71 227 38 242 Q23 258 49 278 Q19 287 38 306 Q60 319 102 316Z" fill="${wing}" stroke="${ink}" stroke-width="4"/><circle cx="54" cy="265" r="8" fill="#fff" opacity=".5"/><circle cx="56" cy="295" r="6" fill="#fff" opacity=".5"/>`),
      mirror(`<path d="M108 300 Q48 304 31 246 Q74 239 108 280Z" fill="${wing}" stroke="${ink}" stroke-width="4"/><path d="M103 298l-57-40 M70 273l2-20 M83 282l-20 5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`),
      mirror(`<path d="M108 300 Q67 229 40 242 Q31 254 62 282 Q20 271 32 300 Q45 321 104 318Z" fill="${wing}" fill-opacity=".7" stroke="${ink}" stroke-width="4"/>`),
      mirror(`<path d="M109 279 L28 235 L44 263 L31 282 L58 279 L60 307 L82 295 L104 319Z" fill="${wing}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`),
      mirror(`<path d="M110 290 Q72 257 57 279 Q47 295 66 302 Q82 308 105 316Z" fill="${wing}" stroke="${ink}" stroke-width="4"/>`),
      mirror(`<path d="M108 290 Q95 268 78 278 Q65 262 51 277 Q32 276 32 294 Q32 310 55 310 L104 316Z" fill="${wing}" stroke="${ink}" stroke-width="4"/>`)
    );
    const tails = [
      "",
      `<path d="M267 387 Q356 392 351 345 Q349 321 331 330 Q324 335 330 344 Q338 355 327 357 Q306 360 295 339" fill="none" stroke="${ink}" stroke-width="25" stroke-linecap="round"/><path d="M267 387 Q356 392 351 345 Q349 321 331 330 Q324 335 330 344 Q338 355 327 357 Q306 360 295 339" fill="none" stroke="${tail}" stroke-width="18" stroke-linecap="round"/>`,
      `<path d="M276 393 Q344 385 360 322" fill="none" stroke="${ink}" stroke-width="25" stroke-linecap="round"/><path d="M276 393 Q344 385 360 322" fill="none" stroke="${tail}" stroke-width="18" stroke-linecap="round"/>`,
      `<path d="M271 388 Q316 390 344 367 L333 360 L351 351 L340 342 L360 334 L350 326 L361 315 Q319 307 298 340Z" fill="${tail}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`,
      `<path d="M276 393 Q344 385 360 322" fill="none" stroke="${ink}" stroke-width="25" stroke-linecap="round"/><path d="M276 393 Q344 385 360 322" fill="none" stroke="${tail}" stroke-width="18" stroke-linecap="round"/><path d="M311 383l-8-16 M332 370l-12-14 M346 351l-14-10" stroke="#fff" stroke-opacity=".6" stroke-width="5"/>`,
      `<path d="M276 393 Q344 385 360 322" fill="none" stroke="${tail}" stroke-width="18" stroke-linecap="round"/><path d="M360 313 C348 300 338 315 360 331 C382 315 372 300 360 313Z" fill="${tail}" stroke="${ink}" stroke-width="3"/>`,
      `<path d="M276 393 Q344 385 360 322" fill="none" stroke="${tail}" stroke-width="18" stroke-linecap="round"/><path d="M350 348q-15-12-18 2l18 5 10 16 3-14q13 6 18-3-7-12-21-3z" fill="#fff0e8" stroke="${ink}" stroke-width="3"/>`
    ];
    const effects = [
      "",
      mirror(`<path d="M43 175l5 12 12 5-12 5-5 12-5-12-12-5 12-5z M72 320l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="${aura}"/>`),
      mirror(`<path d="M43 182 C29 168 19 184 43 202 C67 184 57 168 43 182Z" fill="${aura}"/>`),
      mirror(`<g fill="none" stroke="${aura}" stroke-width="4"><circle cx="43" cy="183" r="16"/><circle cx="66" cy="225" r="8"/><circle cx="34" cy="252" r="6"/></g>`),
      mirror(`<path d="M45 169l6 13 14 2-11 9 3 14-12-7-12 7 3-14-11-9 14-2z" fill="${aura}"/>`),
      mirror(`<path d="M42 197v-25l16-5v25 M42 197q-12-5-12 4 2 7 12 1 M58 192q-12-5-12 4 2 7 12 1" fill="none" stroke="${aura}" stroke-width="4" stroke-linecap="round"/>`),
      mirror(`<path d="M36 204 Q24 177 55 175 Q59 198 36 204Z M37 202l12-20" fill="${aura}" stroke="${aura}" stroke-width="3"/>`),
      mirror(`<path d="M49 172 A21 21 0 1 0 61 207 A18 18 0 0 1 49 172Z" fill="${aura}"/>`),
      mirror(`<g fill="${aura}"><circle cx="40" cy="177" r="5"/><rect x="55" y="199" width="9" height="9" transform="rotate(25 60 204)"/><path d="M26 220l12 4-7 10z"/></g>`),
      mirror(`<g fill="${aura}"><circle cx="43" cy="173" r="8"/><circle cx="33" cy="183" r="8"/><circle cx="53" cy="183" r="8"/><circle cx="43" cy="193" r="8"/><circle cx="43" cy="183" r="5" fill="#f3d37e"/></g>`)
    ];
    const companions = [
      "",
      `<path d="M313 90 Q308 73 326 69 Q332 52 348 62 Q362 57 367 74 Q382 77 376 91Z" fill="${companion}" stroke="${ink}" stroke-width="3"/><circle cx="335" cy="78" r="2" fill="${ink}"/><circle cx="353" cy="78" r="2" fill="${ink}"/><path d="M340 84q4 4 8 0" fill="none" stroke="${ink}" stroke-width="2"/>`,
      `<path d="M344 56l7 16 18 2-14 11 5 17-16-9-16 9 5-17-14-11 18-2z" fill="${companion}" stroke="${ink}" stroke-width="3"/><circle cx="338" cy="81" r="2" fill="${ink}"/><circle cx="350" cy="81" r="2" fill="${ink}"/>`,
      `<path d="M321 100 L321 77 Q321 53 344 53 Q367 53 367 77 L367 100 L357 94 L350 100 L343 94 L336 100 L329 94Z" fill="${companion}" stroke="${ink}" stroke-width="3"/><circle cx="337" cy="77" r="3" fill="${ink}"/><circle cx="352" cy="77" r="3" fill="${ink}"/>`,
      `<ellipse cx="344" cy="80" rx="22" ry="16" fill="${companion}" stroke="${ink}" stroke-width="3"/><path d="M337 65v30 M350 65v30" stroke="${ink}" stroke-width="4"/><ellipse cx="336" cy="62" rx="9" ry="7" fill="#fff" stroke="${ink}" stroke-width="2"/><ellipse cx="353" cy="62" rx="9" ry="7" fill="#fff" stroke="${ink}" stroke-width="2"/>`,
      `<path d="M346 53 A25 25 0 1 0 363 97 A22 22 0 0 1 346 53Z" fill="${companion}" stroke="${ink}" stroke-width="3"/><circle cx="339" cy="79" r="2" fill="${ink}"/>`,
      `<path d="M320 77 Q325 52 344 52 Q363 52 368 77Z" fill="${companion}" stroke="${ink}" stroke-width="3"/><path d="M335 77 L334 97 Q344 103 354 97 L353 77Z" fill="#fff3dc" stroke="${ink}" stroke-width="3"/><circle cx="337" cy="87" r="2" fill="${ink}"/><circle cx="350" cy="87" r="2" fill="${ink}"/>`,
      `<path d="M320 78 Q344 55 363 78 L375 65 L375 91 L363 78 Q344 101 320 78Z" fill="${companion}" stroke="${ink}" stroke-width="3"/><circle cx="332" cy="75" r="3" fill="${ink}"/>`
    ];
    backgrounds.push(
      `<g fill="#fff" opacity=".4">${[45,115,185,255,325].map(x=>[40,110,180,250,320,390].map(y=>`<circle cx="${x}" cy="${y}" r="5"/>`).join("")).join("")}</g>`,
      `<g stroke="#fff" stroke-width="18" opacity=".25"><path d="M-50 0l-100 400 M30 0l-100 400 M110 0L10 400 M190 0L90 400 M270 0L170 400 M350 0L250 400 M430 0L330 400"/></g>`,
      `<g fill="#fff" opacity=".5"><path d="M20 70q-4-16 14-18 6-15 19-5 12-7 18 6 14 3 10 17z M315 87q-4-16 14-18 6-15 19-5 12-7 18 6 14 3 10 17z"/></g>`,
      `<g fill="#fff" opacity=".7"><circle cx="46" cy="52" r="3"/><circle cx="350" cy="145" r="3"/><circle cx="67" cy="285" r="4"/><path d="M333 45a23 23 0 1 0 18 41 20 20 0 0 1-18-41z M81 96l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/></g>`,
      `<g fill="#fff" opacity=".5">${[40,95,305,360].map((x,i)=>`<g transform="translate(${x} ${i%2?70:320})"><circle cy="-9" r="8"/><circle cx="-9" r="8"/><circle cx="9" r="8"/><circle cy="9" r="8"/><circle r="4" fill="#f3d37e"/></g>`).join("")}</g>`,
      `<g fill="none" stroke="#fff" stroke-width="3" opacity=".45"><circle cx="42" cy="90" r="23"/><circle cx="349" cy="63" r="18"/><circle cx="364" cy="235" r="26"/><circle cx="40" cy="300" r="14"/></g>`,
      `<g fill="#fff" opacity=".22">${[0,1,2,3,4,5].map(y=>[0,1,2,3,4,5].filter(x=>(x+y)%2===0).map(x=>`<rect x="${x*70}" y="${y*70}" width="70" height="70"/>`).join("")).join("")}</g>`
    );
    const earContent = s.otherEar.option === 0 ? ears[s.ears.option] :
      `<svg x="0" y="0" width="200" height="400" viewBox="0 0 200 400">${ears[s.ears.option]}</svg><svg x="200" y="0" width="200" height="400" viewBox="200 0 200 400">${ears[s.otherEar.option - 1]}</svg>`;
    const eyeContent = s.otherEye.option === 0 ? eyes[s.eyes.option] :
      `<svg x="0" y="0" width="200" height="400" viewBox="0 0 200 400">${eyes[s.eyes.option]}</svg><svg x="200" y="0" width="200" height="400" viewBox="200 0 200 400">${eyes[s.otherEye.option - 1]}</svg>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="${bg}"/>${backgrounds[s.background.option]}
      ${wrap(s.aura, effects[s.aura.option])}
      ${wrap(s.wings, wings[s.wings.option], 200, 285)}
      ${wrap(s.tail, tails[s.tail.option], 300, 360)}
      <path d="M102 400 Q108 336 151 310 Q200 292 249 310 Q292 336 298 400Z" fill="${fur}" stroke="${ink}" stroke-width="4"/>
      ${wrap(s.ears, earContent, 200, 110)}
      <path d="${heads[s.fur.option]}" fill="${fur}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      ${wrap(s.earDetail, earDetails[s.earDetail.option], 200, 120)}
      ${wrap(s.markings, patterns[s.markings.option])}
      <ellipse cx="126" cy="252" rx="24" ry="11" fill="#e99d9e" opacity=".35"/><ellipse cx="274" cy="252" rx="24" ry="11" fill="#e99d9e" opacity=".35"/>
      <g fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"><path d="M100 244l-31-5 M102 254l-30 4 M300 244l31-5 M298 254l30 4"/></g>
      ${wrap(s.eyes, eyeContent, 200, 207)}
      ${wrap(s.brows, brows[s.brows.option], 200, 160)}
      <path d="M193 241 Q200 237 207 241 Q205 248 200 250 Q195 248 193 241Z" fill="${mouth}"/>
      ${wrap(s.mouth, `<g fill="none" stroke="${mouth}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${mouths[s.mouth.option]}</g>`, 200, 255)}
      ${wrap(s.cheeks, cheeks[s.cheeks.option], 200, 250)}
      ${wrap(s.hair, hairstyles[s.hair.option], 200, 125)}
      ${wrap(s.outfit, neckwear[s.outfit.option], 200, 325)}
      ${wrap(s.accessory, extras[s.accessory.option])}
      ${wrap(s.facewear, facewears[s.facewear.option])}
      ${wrap(s.horns, horns[s.horns.option], 200, 100)}
      ${wrap(s.hat, hats[s.hat.option], 200, 100)}
      ${wrap(s.paws, paws[s.paws.option], 200, 300)}
      ${wrap(s.held, heldItems[s.held.option], 330, 330)}
      ${wrap(s.companion, companions[s.companion.option], 344, 78)}
    </svg>`;
  }

  const api = { categories, palettes, transformDefaults, transformRanges, defaultState, validateState, migrateLegacyState, migratePreviousState, randomize, render };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Avatar = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
